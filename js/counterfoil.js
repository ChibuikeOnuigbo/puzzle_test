/* Mara's independent press proof. The five face marks match on both slips. */
const Counterfoil = (() => {
  const key = "counterfoil-press";
  const mounted = () => State.flag("counterfoilRequired") === true && Survey.enabled() && State.flag("demo-filed") === true;
  const filed = () => State.flag("counterfoil-filed") === true;
  const pending = () => Survey.enabled() && State.flag("counterfoilRequired") === true && !filed();
  const objective = () => mounted() && pending() ? "Compare Mara’s two slips at the Study press" : null;
  const ranks = ["kiss", "proof", "crush"];
  const films = ["blank", "left", "right"];
  const sheets = ["Calibration card", "Left slip", "Right slip"];
  const depth = pressure => pressure === "kiss" ? 1 : pressure === "proof" ? 2 : 3;

  function impressions() {
    const code = Number(State.get().counts.code) || 0;
    const spare = ((code % 5) + 5) % 5;
    const genuine = Array.from({ length: 5 }, (_, i) => i === spare ? 1 : 2);
    const training = genuine.map(mark => 3 - mark);
    return [[0, 1, 2, 1, 0], ...(code % 2 ? [training, genuine] : [genuine, training])];
  }

  const label = index => sheets[index];
  const proofText = "Mara kept a sheet with four deep inspection strikes. The training slip printed the same five marks but only punched its spare. The display copied ink, not pressure.";
  const get = () => State.flag(key) || { parts: 0, armed: false, pressure: "kiss", card: 0, tested: [null, null, null], strikes: 0, jaw: "open" };
  const save = s => State.setFlag(key, s);

  function roomArt() {
    if (!mounted()) return "";
    const s = get();
    return `<g id="v_counterfoil" transform="translate(123 518)" data-counterfoil-room="${filed() ? "filed" : s.jaw}">
      <ellipse cx="87" cy="87" rx="82" ry="9" fill="#0c0a08" opacity=".58"/>
      <path d="M14 76h145v12H14Z" fill="#39281c" stroke="#100e0b" stroke-width="3"/>
      <path d="m26 69 14-37h91l16 37Z" fill="#4c473b" stroke="#211b15" stroke-width="3"/>
      <path d="m31 66 13-30h33L60 66Z" fill="#807666" opacity=".55"/>
      <path d="M54 62V17q0-10 9-10h52q9 0 9 10v44h-14V27H68v35Z" fill="#544032" stroke="#1d1512" stroke-width="3"/>
      <path d="M62 58V18q1-4 8-4h42" fill="none" stroke="#a07c53" stroke-width="2"/>
      <path d="M84 49V17m0 4 49-15" stroke="#262322" stroke-width="7" stroke-linecap="round"/>
      <path d="m132 7 12-4" stroke="#8c4739" stroke-width="9" stroke-linecap="round"/>
      <path d="M58 61h64v10H58Z" fill="#797267" stroke="#211b15" stroke-width="2"/>
      ${filed() ? '<path d="M68 61h42l4 11H63Z" fill="#cbaf7e" stroke="#997652"/><path d="M71 66h33" stroke="#6c5038" stroke-dasharray="3 3"/>' : ""}
      <path d="M25 75h125v4H25Z" fill="#8c6c47"/>
    </g>`;
  }
  const hotspot = hs => mounted() ? hs("counterfoil", 129, 518, 152, 93, "Mara’s counterfoil press", "v_counterfoil") : "";

  // The face printing is decorative; only the removable feeler can expose the relief.
  function art(s, last) {
    const stuck = s.jaw !== "open";
    const y = s.jaw === "latched" ? 24 : s.jaw === "lifted" ? 3 : last ? 22 : 0;
    const grain = Array.from({ length: 27 }, (_, i) => {
      const x = 35 + (i * 31 % 291), y = 150 + i * 7 % 28;
      return `<path d="M${x} ${y}h${2 + i % 11}" stroke="#977650" opacity=".19"/>`;
    }).join("");
    return `<svg viewBox="0 0 360 192" aria-hidden="true" class="counterfoil-art">
      <defs><linearGradient id="cf-iron" x2="0%" y2="100%" gradientUnits="objectBoundingBox"><stop stop-color="#9a8d72"/><stop offset=".19" stop-color="#4c453b"/><stop offset=".51" stop-color="#312e2b"/><stop offset="1" stop-color="#1a1717"/></linearGradient>
      <linearGradient id="cf-brass"><stop stop-color="#725437"/><stop offset=".41" stop-color="#baa079"/><stop offset=".53" stop-color="#997751"/><stop offset="1" stop-color="#523b28"/></linearGradient></defs>
      <path d="M30 138h300l22 41-17 9H24L8 179Z" fill="#35251b"/>
      <path d="M30 135h300l22 43H8Z" fill="#4a3424"/>${grain}
      <path d="m60 156 21-33h198l22 33-9 13H72Z" fill="url(#cf-iron)" stroke="#131211" stroke-width="3"/>
      <path d="M82 140V39q0-23 22-25h157q18 0 18 24v103h-23V38H105v102Z" fill="url(#cf-brass)" stroke="#211c18" stroke-width="4"/>
      <path d="M91 120V40q0-16 16-17h147" fill="none" stroke="#d5b48b" opacity=".56" stroke-width="2"/>
      <path d="M71 150h220m-211 7h202" stroke="#aa9676" opacity=".53"/>
      <g data-press-head transform="translate(0 ${y})">
      <path d="M179 18v51" stroke="#211d1b" stroke-width="20"/>
      <path d="M174 24h11m-11 9h11m-11 9h11m-11 9h11" stroke="#c1a67e" stroke-width="2"/>
      <path d="M125 67h110v11H125Z" fill="url(#cf-iron)" stroke="#221b16" stroke-width="2"/>
      ${s.armed ? '<path d="M138 78h84v11h-84Z" fill="url(#cf-brass)" stroke="#332418" stroke-width="2"/>' : ""}
      ${s.parts & 2 ? '<path d="M167 61h25v9h-25Z" fill="#8a886d" stroke="#201c17" stroke-width="2"/>' : ""}
      </g>
      <g transform="rotate(${s.jaw === "latched" ? 28 : stuck ? -7 : last ? 16 : -12} 183 33)">
      <path d="M181 31h144" stroke="#211a16" stroke-width="13" stroke-linecap="round"/>
      <path d="M181 29h135" stroke="#a88962" stroke-width="3" stroke-linecap="round"/>
      <path d="M295 30h33" stroke="#814b3d" stroke-width="16" stroke-linecap="round"/>
      </g>
      ${(s.parts & 1) ? "" : '<path d="m28 154 32-5 9 9-34 7Z" fill="url(#cf-brass)" stroke="#251b14" stroke-width="2"/><path d="m39 157 14-3 3 3-15 4Z" fill="#392b23"/>'}
      ${(s.parts & 2) ? "" : '<path d="M305 151h19l10 8-23 4Z" fill="url(#cf-iron)" stroke="#1b1917" stroke-width="2"/>'}
      <g data-press-stock>
      <path d="m118 125 8-18 110 0 12 26-119 4Z" fill="${filed() ? "#debc80" : "#bdad8f"}" stroke="#674e34" stroke-width="2"/>
      ${Array.from({length: 5}, (_, i) => `<path d="M${140+19*i} 124l4-6 5 6-4 5Z" fill="${s.card || i === 2 ? "#665344" : "#a5997c"}" opacity=".76"/>`).join("")}
      </g>
      <path d="M61 161h31m178 0h31" stroke="#30241a" stroke-width="4"/>
    </svg>`;
  }

  const icons = {
    blank: "M4 3h12l4 4v14H4ZM10 13h4m-2-2v4",
    left: "M4 3h12l4 4v14H4Zm8 7-4 3 4 3m-4-3h8",
    right: "M4 3h12l4 4v14H4Zm8 7 4 3-4 3m4-3H8",
    kiss: "M5 19h14m-7-7v4",
    proof: "M5 19h14M9 9v7m6-7v7",
    crush: "M5 19h14M7 6v10m5-10v10m5-10v10",
    pull: "M4 6h5l10 7m-9-4v10m-3-3 3 3 3-3",
    lift: "M4 9h5l10-5m-9 8v8m-3-5 3-3 3 3",
    reset: "M4 8h16v9H4Zm6 2-3 2.5 3 2.5",
    file: "M3 10h6l2 3h10v7H3Zm3-3V4h11v6m-8-3h5",
    shoe: "M3 14h5l2-5h4l2 5h5v4H3Z",
    stop: "M7 16h10v4H7Zm3 0V5l2-2 2 2v11",
    join: "M3 14h5l2-5h4l2 5h5v4H3ZM12 2v5m-2-2 2 2 2-2",
  };
  const icon = name => `<svg class="puzzle-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const contacts = sequence => `<span class="counterfoil-marks" aria-hidden="true">${sequence.map(mark => `<i data-contact="${+mark}"></i>`).join("")}</span>`;

  function open() {
    if (!mounted() || State.get().room !== "study" || Investigation.trapped()) return false;
    const s = get();
    const body = document.createElement("div");
    body.className = "counterfoil";
    const button = (op, title, attrs = "", show = false) => `<button type="button" class="btn small ${show ? "" : "puzzle-glyph-control"}" data-cf="${op}" aria-label="${title}" title="${title}" ${attrs}>${show ? title : icon(op)}</button>`;
    const disabled = condition => condition ? "disabled" : "";
    body.innerHTML = `<p class="puzzle-glance"></p><div class="counterfoil-image"></div>
      <div class="counterfoil-reference" aria-label="Reference marks">
        <span role="img" aria-label="Calibration card: only the center mark"><b>Test</b>${contacts([0,0,1,0,0])}</span>
        <span role="img" aria-label="8:16 tape: four inspection strikes and a separate spare"><b>8:16</b>${contacts([1,1,1,1,0])}</span>
      </div>
      <div class="counterfoil-parts"></div>
      <div class="counterfoil-controls"></div>
      <div class="counterfoil-readings" aria-label="Last impressions"></div>
      <p class="counterfoil-status puzzle-voice" role="status" aria-atomic="true"></p>
      <details><summary>Help</summary><p>“Ink shows what the camera saw. Set the stop so only the middle ridge of the blank registers. Compare the strikes with my tape.” · Mara</p>
      <p>Fit the brass foot and the steel stop. Try the handle on the calibration card. Changing the stop clears old readings. The 8:16 tape has four inspection strikes and a spare. Readings list each position for screen readers.</p><p class="counterfoil-last" aria-hidden="true" hidden></p><div class="counterfoil-proof-note"></div></details>`;
    const image = body.querySelector(".counterfoil-image");
    const parts = body.querySelector(".counterfoil-parts");
    const controls = body.querySelector(".counterfoil-controls");
    const readings = body.querySelector(".counterfoil-readings");
    const status = body.querySelector("[role=status]");
    let last = false;
    function paint() {
      image.innerHTML = art(s, last);
      parts.innerHTML = filed() || s.armed ? "" : `<div>${button("shoe", s.parts & 1 ? "Brass feeler lifted" : "Lift brass feeler", disabled(s.parts & 1))}
        ${button("stop", s.parts & 2 ? "Depth stop lifted" : "Lift steel depth stop", disabled(s.parts & 2))}
        ${button("join", "Fit feeler and stop", disabled(s.parts !== 3))}</div>`;
      const jam = s.jaw !== "open";
      const glance = body.querySelector(".puzzle-glance");
      glance.hidden = filed();
      glance.textContent = jam ? "Free the handle before testing again." : !s.armed ? "The empty slots take two different parts." :
        !s.tested[0] ? "Test the stop on the spare card first." : "Compare pressure marks, not ink.";
      body.querySelector(".counterfoil-reference").hidden = filed();
      body.querySelector(".counterfoil-proof-note").textContent = filed() ? proofText : "";
      controls.innerHTML = filed() ? "" : `
        <div role="group" aria-label="Paper carriage">${films.map((name, i) => button(name, label(i), `aria-pressed="${i === s.card}" ${disabled(jam)}`)).join("")}</div>
        <div role="group" aria-label="Depth stop">${ranks.map((name, i) => button(name, ["Kiss", "Proof", "Crush"][i], `aria-pressed="${name === s.pressure}" ${disabled(jam || !s.armed)}`)).join("")}</div>
        <div>${jam ? (s.jaw === "latched" ? button("lift", "Lift the handle", "", true) : button("reset", "Slide the catch back", "", true))
          : button("pull", "Pull the handle", disabled(!s.armed), true) + button("file", "File this slip", disabled(!s.armed || !s.card || !s.tested.every(Boolean)), true)}
        ${s.strikes ? `<span class="counterfoil-strikes" role="img" aria-label="Catch: ${s.strikes} of 3"><span aria-hidden="true">${[0,1,2].map(i => `<i data-struck="${+(i < s.strikes)}"></i>`).join("")}</span></span>` : ""}</div>`;
      readings.innerHTML = filed() ? '<p class="counterfoil-receipt">8:16 · Original counterfoil filed</p>' : s.tested.map((marks, i) => marks ? `
        <p data-cf-reading="${films[i]}" role="img" aria-label="${label(i)}: ${marks.filter(Boolean).length} strikes, ${marks.map(mark => mark ? "strike" : "clear").join(", ")}">
        ${icon(films[i])}${contacts(marks)}<b class="puzzle-voice">${marks.filter(Boolean).length} of 5</b></p>` : "").join("");
    }
    body.addEventListener("click", event => {
      const target = event.target.closest("[data-cf]");
      if (!target || target.disabled || filed()) return;
      const op = target.dataset.cf;
      let line = "";
      if (op === "shoe" || op === "stop") {
        s.parts |= op === "shoe" ? 1 : 2;
        line = op === "shoe" ? "The brass foot rocks without a stop." : "The steel stop fits the feeler’s slot.";
      } else if (op === "join" && s.parts === 3) {
        s.armed = true;
        line = "The depth stop seats in the brass feeler.";
        AudioM.woodCatch();
      } else if (op === "lift" && s.jaw === "latched") {
        s.jaw = "lifted";
        line = "The catch is unloaded. Slide it clear.";
      } else if (op === "reset" && s.jaw === "lifted") {
        s.jaw = "open";
        s.strikes = 0;
        line = "The house lets the catch go. Both slips are intact.";
      } else if (s.jaw !== "open") return;
      else if (films.includes(op)) {
        s.card = films.indexOf(op);
        line = label(s.card) + " seated.";
      } else if (ranks.includes(op) && s.armed) {
        if (s.pressure !== op) s.tested = [null, null, null];
        s.pressure = op;
        line = "Stop set to " + op + ".";
      } else if (op === "pull" && s.armed) {
        s.tested[s.card] = impressions()[s.card].map(mark => mark === depth(s.pressure));
        line = label(s.card) + " · " + s.tested[s.card].filter(Boolean).length + " of 5 strikes.";
        AudioM.woodCatch();
      } else if (op === "file" && s.armed && s.card && s.tested.every(Boolean)) {
        const practice = s.tested[0];
        if (practice[2] && practice.filter(Boolean).length === 1 && s.tested[s.card].filter(Boolean).length === 4) {
          State.setFlag("counterfoil-filed");
          State.setCheckpoint("Mara’s original 8:16 counterfoil · the training copy only matched the ink.");
          State.logEvent("survey", "Original 8:16 counterfoil filed");
          AudioM.unlock();
          line = "Original counterfoil filed. The Study press holds the 8:16 proof.";
        } else {
          s.strikes++;
          s.jaw = s.strikes === 3 ? "latched" : "open";
          line = s.jaw === "latched" ? "Something pulled back. The catch has jammed. Lift the handle to unload it."
            : practice[2] && practice.filter(Boolean).length === 1 ? "That is the spare strike, not the four from Mara’s tape." : "The blank didn’t prove the depth. Recheck its middle ridge.";
          AudioM.error();
        }
      } else return;
      last = op === "pull";
      save(s);
      paint();
      const replacement = body.querySelector(`[data-cf="${op}"]:not([disabled])`)
        || body.querySelector("[data-cf]:not([disabled])") || body.querySelector("summary");
      replacement.focus({ preventScroll: true });
      status.textContent = line;
      const helpFeedback = body.querySelector(".counterfoil-last");
      const significant = op === "file" || op === "lift" || op === "reset";
      helpFeedback.hidden = !significant;
      helpFeedback.textContent = significant ? line : "";
      if (op === "file" || op === "reset") Rooms.render();
      if (filed()) Game.refreshHUD();
    });
    paint();
    Popups.open({ title: "Mara’s counterfoil press", bodyEl: body, className: "counterfoil-panel quiet-puzzle" });
    return true;
  }

  function journal() {
    return filed() ? `<section class="investigation-journal"><h3>The 8:16 counterfoil</h3><p>${proofText}</p></section>` : "";
  }

  return { mounted, filed, pending, objective, roomArt, hotspot, open, journal };
})();
