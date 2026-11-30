/* Transmitted-light inspection and measured shutter timings. */
const SurveyFilm = (() => {
  function loupe({ art, controls, respond, finish }) {
    let mounted = null, light = false, shift = -2;
    controls.innerHTML = `<fieldset><legend>Mount a negative</legend><div class="work-options">
      ${Annex.negatives.map(negative => `<button class="btn small" type="button" data-negative="${negative.id}" aria-pressed="false">${negative.title}</button>`).join("")}</div></fieldset>
      <div class="work-options"><button class="btn small" type="button" data-lamp aria-pressed="false">Switch on the transmitted light</button>
      <button class="btn small" type="button" data-slide-negative="-1">Slide left</button>
      <button class="btn small" type="button" data-slide-negative="1">Slide right</button></div>
      <button class="btn small primary" type="button" data-check-negative>Read the numbered frame</button>`;
    const lamp = controls.querySelector("[data-lamp]");
    function draw() {
      const whole = mounted?.left && mounted.holes === 4;
      const readable = whole && light && shift === 0;
      lamp.setAttribute("aria-pressed", String(light));
      lamp.textContent = light ? "Switch off the transmitted light" : "Switch on the transmitted light";
      controls.querySelectorAll("[data-negative]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.negative === mounted?.id)));
      art.innerHTML = `<svg viewBox="0 0 660 218" role="img" aria-label="Loupe on the negative bench. ${mounted
        ? `${mounted.title}. ${light ? `${mounted.holes} perforations. Left edge ${mounted.left ? "intact" : "clipped"}. Slide offset ${shift}.` : "The light is off."}` : "No negative is mounted."}${readable ? " Property 17, vacant." : ""}">
        <defs><radialGradient id="bench-lamp"><stop stop-color="#ffe1a6"/><stop offset=".65" stop-color="#c79059"/><stop offset="1" stop-color="#57382d"/></radialGradient></defs>
        <rect width="660" height="218" fill="#372826"/><path d="M0 197h660M0 51h660" stroke="#5b3a2c"/>
        <path d="M57 43h544l17 139H42Z" fill="#614639" stroke="#211b17" stroke-width="5"/>
        <path d="M102 58h456l15 109H86Z" fill="${light ? "url(#bench-lamp)" : "#262522"}" stroke="#8a6f4f" stroke-width="2"/>
        <path d="M175 64v86m310-86v86" stroke="#e4c199" stroke-dasharray="4 4" opacity=".43"/>
        ${mounted ? `<g transform="translate(${184 + shift * 23} 65) scale(2 .98)" opacity="${light ? 1 : .59}">${Annex.filmArt(mounted)}</g>` : ""}
        <path d="M185 157v-11m-5 0h10m295 11v-11m-5 0h10" fill="none" stroke="#e0b587" stroke-width="2"/>
        <text x="330" y="196" text-anchor="middle" font-size="16" font-family="Georgia" fill="#ead1ab">${readable ? "PROPERTY 17 · VACANT" : "Align the left edge with the register pin"}</text>
        <circle cx="578" cy="148" r="8" fill="${light ? "#f2bc71" : "#64513d"}" stroke="#3a2d25" stroke-width="2"/>
      </svg>`;
    }
    controls.querySelectorAll("[data-negative]").forEach(button => button.addEventListener("click", () => {
      mounted = Annex.negatives.find(negative => negative.id === button.dataset.negative);
      shift = -2;
      AudioM.open();
      draw();
    }));
    controls.querySelectorAll("[data-slide-negative]").forEach(button => button.addEventListener("click", () => {
      if (!mounted) return respond("Mount a strip before moving the carriage.");
      shift = Math.max(-3, Math.min(3, shift + Number(button.dataset.slideNegative)));
      AudioM.woodCatch();
      draw();
    }));
    lamp.addEventListener("click", () => { light = !light; AudioM.click(); draw(); });
    controls.querySelector("[data-check-negative]").addEventListener("click", () => {
      if (!light || !mounted) return respond("Lay a strip on the glass and switch on the lamp beneath it.", true);
      if (!mounted.left || mounted.holes !== 4) return respond("This print fails one of the two physical checks. Look for four holes and a whole edge.", true);
      if (shift !== 0) return respond("Move the print until its edge touches the left register pin.", true);
      Annex.recoverContact();
      finish();
    });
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

  return { loupe, console: context => (context.index === 1 ? shutter : relay)(context), transportArt };
})();
