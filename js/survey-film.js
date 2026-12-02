/* Transmitted-light inspection and measured shutter timings. */
const SurveyFilm = (() => {
  const home = -2;
  const housing = { x: 500, y: 523 };
  const keys = [
    { id: "load", x: 18, width: 82, text: "MOUNT" },
    { id: "lamp", x: 109, width: 78, text: "LAMP" },
    { id: "left", x: 196, width: 72, text: "◀ FEED" },
    { id: "right", x: 277, width: 72, text: "FEED ▶" },
    { id: "read", x: 358, width: 124, text: "READ FRAME" },
  ];

  function loupeState() {
    const saved = State.flag("vaultLoupe");
    return {
      mounted: Annex.negatives.find(strip => strip.id === saved?.stock) || null,
      light: saved?.light === true,
      shift: Number.isInteger(saved?.shift) && Math.abs(saved.shift) <= 3 ? saved.shift : home,
    };
  }

  function changeLoupe(changes) {
    const state = { ...loupeState(), ...changes };
    State.setFlag("vaultLoupe", { stock: state.mounted?.id ?? null, light: state.light, shift: state.shift });
    Rooms.render();
  }

  function mount(id) {
    const mounted = Annex.negatives.find(strip => strip.id === id) || null;
    changeLoupe({ mounted, shift: home });
    AudioM.open();
  }

  function loadNext() {
    const strips = [null, ...Annex.negatives.map(strip => strip.id)];
    const index = strips.indexOf(loupeState().mounted?.id ?? null);
    mount(strips[(index + 1) % strips.length]);
  }

  function switchLight() {
    changeLoupe({ light: !loupeState().light });
    AudioM.click();
  }

  function feed(step, respond) {
    const { mounted, shift } = loupeState();
    if (!mounted) return respond("Mount a strip before moving the carriage.");
    changeLoupe({ shift: Math.max(-3, Math.min(3, shift + step)) });
    AudioM.woodCatch();
  }

  function reading({ mounted, shift, light }) {
    if (!mounted) return "empty";
    if (!light) return "unlit";
    if (!mounted.left) return "clipped";
    if (mounted.holes !== 4) return "perforations";
    if (shift !== 0) return "offset";
    return State.flag("survey-case-cut-0") ? "filed" : "ready";
  }

  const readProblems = {
    empty: "Lay a strip on the glass.",
    unlit: "Switch on the lamp beneath the strip.",
    clipped: "The left edge is clipped. The caption is gone.",
    perforations: "Only three perforations. This exposure was a test.",
    offset: "Move the print until its edge touches the left register pin.",
  };
  const display = {
    empty: "NO STRIP", unlit: "LAMP OFF", clipped: "EDGE CLIPPED", perforations: "THREE HOLES",
    offset: "ALIGN LEFT EDGE", ready: "CAPTION IN REGISTER", filed: "CONTACT FILED",
  };

  function verify(respond, confirm) {
    const problem = readProblems[reading(loupeState())];
    if (problem) return respond(problem, true);
    confirm();
  }

  function keepProof() {
    const existing = State.flag("annexProof");
    Annex.recoverContact();
    if (existing) Rooms.render();
  }

  function readScene() {
    verify((message, error) => {
      if (error) AudioM.error();
      Dialogue.say(message);
    }, () => {
      const receipt = Survey.completeStation("loupe", 0);
      if (receipt?.missing?.length) {
        Dialogue.say(`The caption is clear. I still need to file ${receipt.missing.join(" and ")} before taking the strip.`);
      } else if (receipt?.result) {
        keepProof();
        Dialogue.say("Property 17 · Vacant. The left edge has kept the address. I took the uncropped contact strip.");
      }
    });
  }

  function loupeLabel(state) {
    const { mounted, shift, light } = state;
    const status = reading(state);
    if (!mounted) return "Transmitted-light bench, empty carriage.";
    if (!light) return `Transmitted-light bench, ${mounted.title} mounted. The lamp is off.`;
    const edge = mounted.left ? "intact" : "clipped";
    const caption = ["ready", "filed"].includes(status) ? " Property 17, vacant." : "";
    return `Transmitted-light bench, ${mounted.title}. ${mounted.holes} perforations, left edge ${edge}. Offset ${shift}.${caption}`;
  }

  function lightBench(state, scene = false) {
    const { mounted, light, shift } = state;
    const status = reading(state);
    const caption = status === "ready" || status === "filed";
    const sceneId = id => scene ? `id="v_loupe-${id}"` : "";
    return `<path d="M21 0H479L500 72V119H0V72Z" fill="#554132" stroke="#28211c" stroke-width="5"/>
      <path d="M29 8H472L484 69H16Z" fill="#6f5844" stroke="#352a23" stroke-width="2"/>
      <path d="M126 13H377L387 65H116Z" fill="${light ? "#fed79b" : "#2c2a25"}" stroke="#b0986d" stroke-width="2"/>
      ${light ? '<path d="M131 16H372L378 58H125Z" fill="#ffe7b3" opacity=".44"/><path d="M120 65h264l11 7H108Z" fill="#e7bd8b" opacity=".22"/>' : ""}
      <path d="M125 20H377M121 60H383" stroke="${light ? "#954e31" : "#6f5a46"}" stroke-width="2"/>
      ${mounted ? `<g transform="translate(${150 + shift * 8} 15) scale(1.35 .60)" opacity="${light ? 1 : .59}">${Annex.filmArt(mounted)}</g>` : ""}
      ${caption ? '<rect x="170" y="26" width="168" height="25" rx="2" fill="#202621"/><text x="254" y="42" fill="#ffe1a0" text-anchor="middle" font-size="13" font-family="Georgia">PROPERTY 17 · VACANT</text>' : ""}
      <path d="M150 13v13m-4-8h8M150 53v12m-4-6h8" stroke="${light ? "#704022" : "#a99166"}" stroke-width="2"/>
      <g ${sceneId("glass")}>
        <ellipse cx="66" cy="26" rx="26" ry="12" fill="#52635a" stroke="#231f1a" stroke-width="4"/>
        <path d="M43 29q18-12 42-6" stroke="#d5bd91" stroke-width="2" fill="none"/>
        <path d="M88 30l14 9" stroke="#302821" stroke-width="7" stroke-linecap="round"/>
        <text x="65" y="54" fill="#dfc8a2" text-anchor="middle" font-size="12" font-family="monospace">LOUPE</text>
      </g>
      <rect x="396" y="16" width="74" height="18" rx="2" fill="#312922" stroke="#977854"/>
      <text x="433" y="29" fill="#e8cba0" text-anchor="middle" font-size="10" font-family="monospace">OFFSET ${shift}</text>
      <text x="433" y="51" fill="${caption ? "#d7e2a9" : "#ecd2a8"}" text-anchor="middle" font-size="8" font-family="monospace">${display[status]}</text>
      ${keys.map(({ id, x, width, text }) => `<g ${sceneId(id)}><rect x="${x}" y="81" width="${width}" height="27" rx="3"
        fill="${id === "lamp" && light ? "#875b34" : id === "read" && caption ? "#4a5f42" : "#383732"}" stroke="#ae916b" stroke-width="1.2"/>
        <text x="${x + width / 2}" y="99" text-anchor="middle" fill="#f1d6a9" font-size="11" font-family="monospace">${text}</text></g>`).join("")}`;
  }

  function loupeArt() {
    const state = loupeState();
    const { mounted, light, shift } = state;
    return `<g id="v_loupe" transform="translate(${housing.x} ${housing.y})" role="img" aria-label="${loupeLabel(state)}"
      data-negative="${mounted?.id ?? ""}" data-lit="${light}" data-offset="${shift}" data-reading="${reading(state)}">${lightBench(state, true)}</g>`;
  }

  function loupeSpots() {
    const { mounted, light, shift } = loupeState();
    const labels = {
      load: `Turn the mount selector. ${mounted?.title || "Empty carriage"}`,
      lamp: `Switch ${light ? "off" : "on"} the transmitted light`,
      left: `Feed the negative left. Offset ${shift}`,
      right: `Feed the negative right. Offset ${shift}`,
      read: "Read and file the frame at the register pin",
    };
    return [["loupe", housing.x + 18, housing.y + 3, 91, 65, "View the light bench under the loupe"],
      ...keys.map(({ id, x, width }) => [`loupe-${id}`, housing.x + x, housing.y + 75, width, 45, labels[id]])];
  }

  function loupe({ art, controls, respond, finish }) {
    controls.innerHTML = `<fieldset><legend>Mount a negative</legend><div class="work-options">
      ${Annex.negatives.map(negative => `<button class="btn small" type="button" data-negative="${negative.id}" aria-pressed="false">${negative.title}</button>`).join("")}</div></fieldset>
      <div class="work-options"><button class="btn small" type="button" data-lamp aria-pressed="false">Switch on the transmitted light</button>
      <button class="btn small" type="button" data-slide-negative="-1">Slide left</button>
      <button class="btn small" type="button" data-slide-negative="1">Slide right</button></div>
      <button class="btn small primary" type="button" data-check-negative>Read the numbered frame</button>`;
    const lamp = controls.querySelector("[data-lamp]");
    function draw() {
      const state = loupeState();
      const { mounted, light } = state;
      lamp.setAttribute("aria-pressed", String(light));
      lamp.textContent = light ? "Switch off the transmitted light" : "Switch on the transmitted light";
      controls.querySelectorAll("[data-negative]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.negative === mounted?.id)));
      art.innerHTML = `<svg viewBox="-7 -7 514 134" role="img" aria-label="${loupeLabel(state)}">${lightBench(state)}</svg>`;
    }
    controls.querySelectorAll("[data-negative]").forEach(button => button.addEventListener("click", () => {
      mount(button.dataset.negative);
      draw();
    }));
    controls.querySelectorAll("[data-slide-negative]").forEach(button => button.addEventListener("click", () => {
      feed(Number(button.dataset.slideNegative), respond);
      draw();
    }));
    lamp.addEventListener("click", () => { switchLight(); draw(); });
    controls.querySelector("[data-check-negative]").addEventListener("click", () => verify(respond, () => {
      finish();
      keepProof();
      draw();
    }));
    draw();
  }

  function transportArt(art, bands, total, cursor, caption, label) {
    const x = frame => 49 + 562 * frame / total;
    let start = 0;
    art.innerHTML = `<svg viewBox="0 0 660 211" role="img" aria-label="${label}">
      <defs><linearGradient id="transport-chassis" x2=".2" y2="1"><stop stop-color="#666956"/><stop offset=".6" stop-color="#3d493c"/><stop offset="1" stop-color="#33382e"/></linearGradient></defs>
      <rect x="8" y="9" width="644" height="194" rx="11" fill="url(#transport-chassis)" stroke="#72664d" stroke-width="2"/>
      <path d="M19 43h624v122H19Z" fill="#292d25"/>
      <text x="330" y="31" text-anchor="middle" fill="#e2cfaa" font-family="Georgia" font-size="16">${caption}</text>
      <path d="M49 64H611v77H49Z" fill="#514e3d" stroke="#9d8967"/>
      ${Array.from({ length: 22 }, (_, i) => `<rect x="${53 + i * 25.5}" y="68" width="10" height="5" rx="1" fill="#ccac80" opacity=".72"/>
        <rect x="${53 + i * 25.5}" y="132" width="10" height="5" rx="1" fill="#ccac80" opacity=".72"/>`).join("")}
      ${bands.map(({ length, name, tone }) => {
        const from = x(start);
        const to = x(Math.min(total, start + length));
        start += length;
        return `<path d="M${from} 79h${to - from}v47H${from}Z" fill="${tone}" stroke="#3c382e"/>
          ${to - from > 37 ? `<text x="${(from + to) / 2}" y="107" fill="#eddcb8" text-anchor="middle" font-size="14" font-family="Georgia">${name}</text>` : ""}`;
      }).join("")}
      <path d="M49 154H611" stroke="#ab956b" stroke-width="1.5"/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M${x(i * total / 9)} 151v8" stroke="#c0a774"/>`).join("")}
      <path d="M${x(Math.min(cursor, total))} 49v107" stroke="#f0c88a" stroke-width="2"/>
      <path d="M${x(Math.min(cursor, total)) - 6} 49h12l-6 10Z" fill="#f0c88a"/>
      <text x="330" y="185" text-anchor="middle" font-family="monospace" fill="#e4ceaa" font-size="15">FRAME ${cursor} / ${total}</text>
    </svg>`;
  }

  function shutter({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two">
      <label>Door segment <output>20 frames</output><input name="segment" type="range" min="12" max="46" value="20"></label>
      <label>Shutter hold at 12 fps<select name="seconds"><option value="">Choose a hold</option><option value="2">2 seconds</option><option value="2.5">2.5 seconds</option><option value="3">3 seconds</option><option value="3.6">3.6 seconds</option></select></label>
      </div><button class="btn small primary" type="button" data-run-shutter>Run the shutter</button>`;
    const slider = controls.querySelector("input");
    function draw() {
      const duration = Number(slider.value);
      controls.querySelector("output").textContent = duration + " frames";
      transportArt(art, [{ length: 24, name: "Place", tone: "#777d5b" }, { length: 36, name: "Name", tone: "#626d63" },
        { length: duration, name: "Door", tone: "#966d50" }], 90, 60 + duration, "Shutter transport · 12 fps",
      `Place occupies 24 frames and Name 36. Door extends the strip to frame ${60 + duration} of 90.`);
    }
    slider.addEventListener("input", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (Number(slider.value) !== 30) return respond("Set Door to fill the rest of the ninety-frame reel after Place and Name.", true);
      if (controls.querySelector("select").value !== "2.5") return respond("Each second advances twelve frames. Set the hold to match the Door segment.", true);
      AudioM.tapeStart();
      finish();
    });
    draw();
  }

  function relay({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two">
      <label>Relay B contact <output name="relay">18 frames</output><input type="range" name="relay" min="0" max="48" step="2" value="18"></label>
      <label>Gate contact <output name="gate">30 frames</output><input type="range" name="gate" min="0" max="48" step="2" value="30"></label>
      </div><button type="button" class="btn small primary" data-pulse-timing>Send the test pulse</button>`;
    const relay = controls.querySelector('input[name="relay"]');
    const gate = controls.querySelector('input[name="gate"]');
    const x = f => 77 + f * 10.5;
    function draw() {
      const b = Number(relay.value), c = Number(gate.value);
      controls.querySelector('output[name="relay"]').textContent = b + " frames";
      controls.querySelector('output[name="gate"]').textContent = c + " frames";
      art.innerHTML = `<svg viewBox="0 0 660 198" role="img" aria-label="Relay A is fixed at frame zero. Relay B contact at frame ${b}. The gate contact is at frame ${c}.">
        <path d="M8 11h644v174H8Z" fill="#404639" stroke="#8d8061" stroke-width="2"/>
        <path d="M24 50h612v96H24Z" fill="#2d372b" stroke="#141d16" stroke-width="3"/>
        <path d="M78 118h505" stroke="#a08c5c" stroke-width="4"/>
        ${[0, 12, 24, 36, 48].map(at => `<path d="M${x(at)} 116v24" stroke="#a5976b"/><text x="${x(at)}" y="158" text-anchor="middle" font-family="monospace" fill="#ceba8b" font-size="13">${at}</text>`).join("")}
        ${[[0, "A", 63, "#a5ba83"], [b, "B", 81, "#c0985d"], [c, "Gate", 63, "#cdb884"]].map(([at, title, y, color]) =>
          `<circle cx="${x(at)}" cy="118" r="10" fill="${color}" stroke="#242d22" stroke-width="2"/>
           <path d="M${x(at)} 107V${y + 17}" stroke="${color}" stroke-width="2" stroke-dasharray="3 3"/>
           <text x="${x(at)}" y="${y + 13}" text-anchor="middle" font-family="monospace" fill="#f0dcb1" font-size="14">${title}</text>`).join("")}
        <text x="330" y="36" text-anchor="middle" font-family="Georgia" fill="#ead0a4" font-size="19">Registration contacts · frames from A</text>
      </svg>`;
    }
    controls.addEventListener("input", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (Number(relay.value) !== 24 || Number(gate.value) !== 36) return respond("A starts at zero. B follows two seconds later, and the gate tests the state after another second.", true);
      AudioM.signalPulse();
      finish();
    });
    draw();
  }

  return { loupe, loupeArt, loupeSpots, mount, loadNext, switchLight, feed, readScene,
    mountedId: () => loupeState().mounted?.id,
    console: context => (context.index === 1 ? shutter : relay)(context), transportArt };
})();
