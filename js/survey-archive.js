/* The archive's clearance jig, reverses and foldout service route. */
const SurveyArchive = (() => {
  function clearance({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two">
      <label>Set height of the bare gauge <output name="rail">26 cm</output><input name="rail" type="range" min="24" max="54" value="26"></label>
      <label>Set equipment height <output name="equipment">26 cm</output><input name="equipment" type="range" min="24" max="54" value="26"></label>
      </div><button type="button" class="btn small primary" data-check-clearance>Slide both gauges under the brace</button>`;
    const rail = controls.querySelector('input[name="rail"]'), equipment = controls.querySelector('input[name="equipment"]');
    const ground = 173, y = cm => ground - cm * 1.92;
    function draw() {
      const a = Number(rail.value), b = Number(equipment.value);
      controls.querySelector('output[name="rail"]').textContent = a + " cm";
      controls.querySelector('output[name="equipment"]').textContent = b + " cm";
      art.innerHTML = `<svg viewBox="0 0 660 217" role="img" aria-label="Bed section. The gauges measure ${a} and ${b} centimetres. The equipment gauge includes an extra five-centimetre hatched margin.">
        <defs><pattern id="gauge-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(43)"><path d="M0 0v6" stroke="#b17d4c" stroke-width="2"/></pattern></defs>
        <rect width="660" height="217" fill="#cbb793"/><path d="M25 29h610m-608 167h606" stroke="#977952" opacity=".6"/>
        <text x="330" y="35" text-anchor="middle" fill="#513c2a" font-family="Georgia" font-size="17">Spare Bedroom · section under the footboard</text>
        <path d="M88 56v117m441-103v103" stroke="#5b4537" stroke-width="12"/>
        <path d="M94 ${y(54) - 12} 523 ${y(50) - 12}v12L94 ${y(54)}Z" fill="#846b50" stroke="#5c4d3b"/>
        <path d="M238 ${y(52)}h207v${y(38) - y(52)}H238Z" fill="#826951" stroke="#514539" stroke-width="2"/>
        <path d="M60 ${ground}h541" stroke="#63523f" stroke-width="2"/>
        <text x="129" y="193" fill="#604a33" font-size="13">Far rail</text><text x="496" y="193" fill="#604a33" font-size="13">Near seam</text>
        <path d="M260 ${y(a)}h45V${ground}h-45Z" fill="#667967" opacity=".8" stroke="#3b5148" stroke-width="2"/>
        <text x="282" y="159" text-anchor="middle" fill="#f2e1b5" font-family="monospace" font-size="14">${a}</text>
        <path d="M363 ${y(b)}h50V${ground}h-50Z" fill="#937858" stroke="#574737" stroke-width="2"/>
        <path d="M363 ${y(b + 5)}h50V${y(b)}h-50Z" fill="url(#gauge-hatch)" stroke="#a37243"/>
        <text x="388" y="159" text-anchor="middle" fill="#fff0c7" font-family="monospace" font-size="14">${b}</text>
      </svg>`;
    }
    controls.addEventListener("input", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (Number(rail.value) !== 38) return respond("The bare gauge must just meet the bottom of the brace. Measure from the lower end of the rail.", true);
      if (Number(equipment.value) !== 33) return respond("The equipment needs five centimetres of air between its top and the bottom of the brace.", true);
      finish();
    });
    draw();
  }

  function sort({ art, controls, respond, finish }) {
    const stock = [
      { id: "sea", title: "Sea", gross: 152, frame: 0, tone: "#657b78" },
      { id: "trace", title: "Rain", gross: 265, frame: 80, tone: "#6d665e" },
      { id: "dawn", title: "Dawn", gross: 210, frame: 80, tone: "#9c7861" },
      { id: "rain", title: "Rain", gross: 265, frame: 80, tone: "#6d665e" },
    ];
    const shift = (Number(State.get().counts?.code) || 0) % stock.length;
    const leaves = stock.slice(shift).concat(stock.slice(0, shift));
    const assigned = { copy: "", light: "", heavy: "" };
    let chosen = leaves[0], reverse = false, stripped = false;
    controls.innerHTML = `<div class="work-options" aria-label="Tracings on the desk">${leaves.map((leaf, i) =>
      `<button type="button" class="btn small" data-leaf="${leaf.id}" aria-pressed="false">Leaf ${"ABCD"[i]} · ${leaf.title}</button>`).join("")}</div>
      <div class="work-options"><button type="button" class="btn small" data-reverse-leaf>Turn this leaf over</button>
      <button type="button" class="btn small" data-unframe>Lift the frame</button></div>
      <div class="work-options">${[["light", "Lightest"], ["heavy", "Heaviest"], ["copy", "Quarantine duplicate"]].map(([key, label]) =>
      `<button type="button" class="btn small" data-sorting-slot="${key}">${label}</button>`).join("")}</div>
      <p class="work-reading" data-sorting-log></p><button type="button" class="btn small primary" data-commit-sort>Seal the two originals</button>`;
    const name = id => "ABCD"[leaves.findIndex(leaf => leaf.id === id)] || "—";
    const frame = controls.querySelector("[data-unframe]");
    const flip = controls.querySelector("[data-reverse-leaf]");
    function draw() {
      const ink = chosen.id === "trace";
      const hasFrame = chosen.frame && !stripped;
      const reading = chosen.gross - (stripped ? chosen.frame : 0);
      controls.querySelectorAll("[data-leaf]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.leaf === chosen.id)));
      frame.disabled = !chosen.frame;
      frame.textContent = stripped ? "Fit the frame" : "Lift the frame";
      flip.textContent = reverse ? "Show the face" : "Turn this leaf over";
      controls.querySelector("[data-sorting-log]").textContent = `Lightest ${name(assigned.light)} · Heaviest ${name(assigned.heavy)} · Quarantine ${name(assigned.copy)}`;
      art.innerHTML = `<svg viewBox="0 0 660 219" role="img" aria-label="Leaf ${name(chosen.id)}, ${chosen.title}. Scale reading ${reading} grams. ${reverse
        ? ink ? "The marks on the back are smooth ink circles." : "The back has two pressed ridges."
        : "Viewing the face of the tracing."}">
        <defs><linearGradient id="archive-leaf" x2=".6" y2="1"><stop stop-color="#ddc59e"/><stop offset="1" stop-color="#a78964"/></linearGradient></defs>
        <rect width="660" height="219" fill="#483629"/><path d="M5 54h651m-650 130h650" stroke="#654b35"/>
        <path d="M90 35h360l13 155H68Z" fill="#2a211b" opacity=".7"/>
        ${hasFrame ? `<path d="M79 30h379l8 155H66Z" fill="#594834" stroke="#89744e" stroke-width="3"/>` : ""}
        <path d="M98 44h346l8 125H89Z" fill="url(#archive-leaf)" stroke="#9b8059"/>
        ${reverse ? `<text x="265" y="79" text-anchor="middle" font-family="Georgia" fill="#634b36" font-size="18">${ink ? "Ink on the reverse" : "Pressure rises through the reverse"}</text>
          ${[230, 292].map(x => `<circle cx="${x}" cy="119" r="14" fill="${ink ? "#665342" : "#9b7956"}" stroke="${ink ? "#604c39" : "#e9cea0"}" stroke-width="3"/>
          ${ink ? "" : `<circle cx="${x - 2}" cy="116" r="8" fill="#ddbe8d" stroke="#b6976d"/>`}`).join("")}`
          : `<path d="M104 52h333v83H103Z" fill="${chosen.tone}" opacity=".69"/>
          <path d="M106 125 161 104l21 11 72-35 38 24 52-10 50 27 41-14M111 115l44-4 22 6 22-15" stroke="#e2ccb1" stroke-width="2" fill="none" opacity=".8"/>
          <text x="264" y="155" text-anchor="middle" font-family="Georgia" fill="#574032" font-size="16">${chosen.title} · Archive leaf ${name(chosen.id)}</text>`}
        <path d="M488 71h132l9 79H483Z" fill="#363b32" stroke="#222720" stroke-width="3"/>
        <rect x="494" y="90" width="121" height="36" rx="4" fill="#b7ab7d" stroke="#797358"/>
        <text x="554" y="113" text-anchor="middle" font-family="monospace" fill="#3d3927" font-size="22">${reading} g</text>
        <path d="M484 150h146" stroke="#6d6d53" stroke-width="3"/>
      </svg>`;
    }
    controls.querySelectorAll("[data-leaf]").forEach(button => button.addEventListener("click", () => {
      chosen = leaves.find(leaf => leaf.id === button.dataset.leaf);
      reverse = false;
      stripped = false;
      AudioM.open();
      draw();
    }));
    flip.addEventListener("click", () => { reverse = !reverse; AudioM.open(); draw(); });
    frame.addEventListener("click", () => { stripped = !stripped; AudioM.woodCatch(); draw(); });
    controls.querySelectorAll("[data-sorting-slot]").forEach(button => button.addEventListener("click", () => {
      const slot = button.dataset.sortingSlot;
      if (slot === "copy" && !reverse) return respond("Check the reverse of this leaf before marking it as a copy.");
      if (slot !== "copy" && chosen.frame && !stripped) return respond("Lift the frame to weigh the tracing on its own.");
      for (const key of Object.keys(assigned)) if (assigned[key] === chosen.id) assigned[key] = "";
      assigned[slot] = chosen.id;
      AudioM.woodCatch();
      draw();
    }));
    controls.querySelector("[data-commit-sort]").addEventListener("click", () => {
      if (!SkyArchive.filed()) return respond("Match the three skies in the routing tray before sealing the archive leaves.", true);
      if (assigned.copy !== "trace") return respond("Two rain leaves carry the same weight. Quarantine the one with ink circles on its reverse.", true);
      if (assigned.light !== "dawn" || assigned.heavy !== "rain") return respond("Compare genuine paper outside its frame. The rain duplicate has the same weight as the original.", true);
      finish();
    });
    draw();
  }

  function route({ art, controls, respond, finish }) {
    const labels = ["Service Passage", "Linen Room", "Back Landing"];
    const placed = [];
    controls.innerHTML = `<div class="work-options">
      ${[2, 0, 1].map(i => `<button type="button" class="btn small" data-route-tag="${i}">${labels[i]}</button>`).join("")}
      <button type="button" class="btn small" data-reset-route>Clear route</button></div>
      <button class="btn small primary" type="button" data-approve-route>Stamp the return route</button>`;
    function draw() {
      controls.querySelectorAll("[data-route-tag]").forEach(button => button.disabled = placed.includes(Number(button.dataset.routeTag)));
      art.innerHTML = `<svg viewBox="0 0 660 190" role="img" aria-label="Route from the Staff Door through ${placed.map(i => labels[i]).join(", ") || "unplaced stages"} to the upstairs corridor.">
        <path d="M10 8h640v169l-29 7H18Z" fill="#cab48b" stroke="#8e734e"/>
        <text x="330" y="38" text-anchor="middle" fill="#51432f" font-family="Georgia" font-size="22">Return together · stairs and hatches</text>
        <path d="M59 104h545" fill="none" stroke="#685b42" stroke-width="2" stroke-dasharray="4 4"/>
        ${[0, 1, 2].map((_, i) => `<g transform="translate(${129 + 136 * i},78)">
          <path d="M0 0h126v55H0Z" fill="${placed[i] === undefined ? "#b6a279" : "#d9c49c"}" stroke="#7f6849"/>
          <text x="63" y="32" text-anchor="middle" font-family="Georgia" fill="#4d3f30" font-size="14">${labels[placed[i]] || "—"}</text>
        </g>`).join("")}
        <text x="66" y="87" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Staff</text>
        <text x="66" y="123" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Door</text>
        <text x="596" y="87" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Upstairs</text>
        <text x="596" y="123" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Corridor</text>
        <path d="M542 132q-26 39-54 23" fill="none" stroke="#86513d" stroke-width="2"/><text x="453" y="158" fill="#86513d" font-family="Georgia" font-size="15">M.</text>
      </svg>`;
    }
    controls.querySelectorAll("[data-route-tag]").forEach(button => button.addEventListener("click", () => {
      placed.push(Number(button.dataset.routeTag)); AudioM.woodCatch(); draw();
    }));
    controls.querySelector("[data-reset-route]").addEventListener("click", () => { placed.length = 0; draw(); });
    controls.querySelector("[data-approve-route]").addEventListener("click", () => {
      if (placed.join() !== "0,1,2") return respond("Read the serving board. Start with the Staff Door and follow the stair up to the hatch.", true);
      finish();
    });
    draw();
  }

  return context => [clearance, sort, route][context.index](context);
})();
