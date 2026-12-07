/* Two optical feeds: trace the light, not the return circuit's switch parity. */
const DarkroomBypass = (() => {
  const WRITE = "darkroomBypassDraft";
  const FILED = "darkroomBypassFiled";
  const pending = () => Survey.enabled() && State.flag("darkroomBypassRequired") === true &&
    !State.flag(FILED) && !State.flag("annexProof") && !State.flag("finalOpen");
  const optics = [
    { name: "A · White feed", modes: ["Closed", "Toward C", "Straight to return"] },
    { name: "B · Amber feed", modes: ["Closed", "Toward C", "Straight to safelight"] },
    { name: "C · Exposure fork", modes: ["Covered", "Mirror to witness", "Split to witness and return"] },
  ];
  const practice = ["Covered", "Mirror to screen", "Split to screen and spill"];
  const initial = [1, 1, 2];
  const valid = n => Number.isInteger(n) && n >= 0 && n < 3;
  function load() {
    const draft = State.flag(WRITE);
    return {
      trained: draft?.trained === true,
      practice: valid(draft?.practice) ? draft.practice : 0,
      positions: initial.map((home, i) => valid(draft?.positions?.[i]) ? draft.positions[i] : home),
    };
  }
  const signal = n => ["Dark", "White", "Amber", "White + amber"][n];
  const beam = n => ["#4d4a43", "#eadcc2", "#d89246", "#c6928c"][n];
  function trace([a, b, c]) {
    const fromA = a === 1 ? 1 : 0, fromB = b === 1 ? 2 : 0;
    const directReturn = a === 2 ? 1 : 0;
    const fork = fromA | fromB;
    const safe = b === 2 ? 2 : 0;
    const witness = c ? fork : 0;
    const splitReturn = c === 2 ? fork : 0;
    const returned = directReturn | splitReturn;
    return { fromA, fromB, directReturn, safe, witness, splitReturn, returned,
      ready: safe === 2 && witness === 1 && returned === 0 };
  }

  const edge = (path, n) => `<path d="${path}" fill="none" stroke="${beam(n)}" stroke-width="${n ? 4 : 2}" ${n ? "" : 'stroke-dasharray="5 6"'} stroke-linecap="round" stroke-linejoin="round"/>`;
  const port = (label, x, y, n, circle) => `<g>
    ${circle ? `<circle cx="${x}" cy="${y}" r="8" fill="${beam(n)}"/>` : `<rect x="${x-8}" y="${y-8}" width="16" height="16" fill="${beam(n)}"/>`}
    <text x="${x}" y="${y - 18}" text-anchor="middle" fill="#eee0c7" font-size="16">${label}</text>
  </g>`;
  const plate = (letter, x, y) => `<g><circle cx="${x}" cy="${y}" r="20" fill="#242920" stroke="#a0906a" stroke-width="2"/>
    <text x="${x}" y="${y+6}" text-anchor="middle" fill="#eddbc0" font-size="17">${letter}</text></g>`;
  function panel(content, label) {
    return `<svg viewBox="0 0 600 242" role="img" aria-label="${label}" font-family="monospace">
      <rect x="4" y="4" width="592" height="234" rx="11" fill="#171e19" stroke="#716245" stroke-width="2"/>
      <path d="M18 16H582V226H18Z" fill="none" stroke="#393d31"/>
      ${content}</svg>`;
  }
  function practiceArt(mode) {
    const screen = Number(mode > 0), spill = Number(mode === 2);
    return panel(`${edge("M66 119H276", 1)}${edge("M300 119H371V67H530", screen)}
      ${edge("M300 119H371V180H530", spill)}
      ${port("TEST", 66, 119, 1)}${plate("C", 286, 119)}
      ${port("SCREEN", 530, 67, screen)}${port("SPILL", 530, 180, spill, true)}`,
      `Training board. Screen ${screen ? "lit" : "dark"}. Spill card ${spill ? "lit" : "dark"}.`);
  }
  function liveArt(out) {
    return panel(`
      ${edge("M67 64H157", 1)}${edge("M67 176H157", 2)}
      ${edge("M157 64H230V121H302", out.fromA)}
      ${edge("M157 176H230V134H302", out.fromB)}
      ${edge("M157 64V40H384V193", out.directReturn)}
      ${edge("M157 176V215H430V103H528", out.safe)}
      ${edge("M302 121H467V147H528", out.witness)}
      ${edge("M302 134H353V193H384", out.splitReturn)}
      ${edge("M384 193H528", out.returned)}
      ${port("WHITE", 67, 64, 1)}${port("AMBER", 67, 176, 2, true)}
      ${plate("A", 157, 64)}${plate("B", 157, 176)}${plate("C", 302, 127)}
      ${port("SAFE", 528, 103, out.safe, true)}${port("WITNESS", 528, 147, out.witness)}
      ${port("RETURN", 528, 193, out.returned, true)}`,
      `Darkroom board. Safelight ${signal(out.safe)}. Witness ${signal(out.witness)}. Training return ${signal(out.returned)}.`);
  }

  function open() {
    if (!pending() || State.get().room !== "vault" || Investigation.trapped()) return false;
    const draft = load();
    const body = document.createElement("div");
    body.className = "survey-workbench darkroom-bypass";
    body.innerHTML = `<h3 data-darkroom-phase tabindex="-1"></h3><p class="work-prompt" data-darkroom-instruction></p>
      <div class="work-illustration" data-darkroom-art></div>
      <p class="darkroom-reading" data-darkroom-reading aria-live="polite"></p>
      <div class="work-options" data-darkroom-controls></div>
      <button class="btn primary small" type="button" data-darkroom-check></button>
      <p class="work-response" role="status"></p>`;
    const title = "THE DARKROOM BYPASS";
    const handle = Popups.open({ title, bodyEl: body, className: "work-panel",
      ...Game.puzzleGuide({ title, hints: [
        "Start on the training card. A mirror sends light to one output; a splitter lights both.",
        "On the live plate, amber belongs at the safelight. It does not need to enter C.",
        "Keep white on the path through C. Use the mirror toward the witness without feeding the return.",
      ] }) });
    const find = selector => body.querySelector(selector);
    const phase = find("[data-darkroom-phase]");
    const reading = find("[data-darkroom-reading]");
    const check = find("[data-darkroom-check]");
    const status = find("[role=status]");
    const controls = find("[data-darkroom-controls]");
    let complete = false;
    const save = () => State.setFlag(WRITE, { ...draft, positions: draft.positions.slice() });
    function respond(text, error = false) {
      status.textContent = text;
      status.classList.toggle("work-error", error);
      if (error) AudioM.error();
    }
    function draw() {
      if (!draft.trained) {
        find("[data-darkroom-art]").innerHTML = practiceArt(draft.practice);
        reading.textContent = `Screen: ${draft.practice > 0 ? "lit" : "dark"}. Spill card: ${draft.practice === 2 ? "lit" : "dark"}.`;
        find("[data-darkroom-turn]").textContent = `C · Test optic: ${practice[draft.practice]}`;
        return;
      }
      const out = trace(draft.positions);
      find("[data-darkroom-art]").innerHTML = liveArt(out);
      reading.textContent = `Safelight: ${signal(out.safe)}. Witness: ${signal(out.witness)}. Training return: ${signal(out.returned)}.`;
      const proof = find("[data-darkroom-proof]");
      const impressions = find("[data-darkroom-impressions]");
      impressions.hidden = !out.returned && out.witness !== 1;
      impressions.innerHTML = impressions.hidden ? "" : `<span></span><span></span><span></span><span></span>${out.returned ? '<span class="test-mark"></span>' : ""}`;
      proof.textContent = out.returned ? "Contact-frame preview: four vacancy stamps and the outer fifth test impression."
        : out.witness === 1 ? "Contact-frame preview: four vacancy stamps; no test impression."
          : "Contact-frame preview: no clean witness exposure.";
      controls.querySelectorAll("[data-darkroom-turn]").forEach((button, i) => {
        button.textContent = `${optics[i].name}: ${optics[i].modes[draft.positions[i]]}`;
      });
    }
    function show() {
      phase.textContent = draft.trained ? "Live plate · Two feeds" : "Practice · One lamp, two cards";
      find("[data-darkroom-instruction]").textContent = draft.trained
        ? "Send amber to the safelight and white to the witness, with no light reaching the training return. Turn each optic to follow its engraved route."
        : "The empty training cards cannot damage the original. Turn the test optic until both the screen and the spill card are lit.";
      controls.innerHTML = `${(draft.trained ? optics : [null]).map((_, i) =>
        `<button type="button" class="btn small" data-darkroom-turn="${i}"></button>`).join("")}
        ${draft.trained ? '<div class="darkroom-proof"><div class="darkroom-impressions" data-darkroom-impressions aria-hidden="true"></div><p data-darkroom-proof></p></div>' : ""}`;
      check.textContent = draft.trained ? "File this optical route" : "Check the training cards";
      draw();
    }
    controls.addEventListener("click", event => {
      const button = event.target.closest("[data-darkroom-turn]");
      if (!button || complete) return;
      if (draft.trained) {
        const i = Number(button.dataset.darkroomTurn);
        draft.positions[i] = (draft.positions[i] + 1) % 3;
      } else draft.practice = (draft.practice + 1) % 3;
      AudioM.click();
      save();
      respond("");
      draw();
    });
    check.addEventListener("click", () => {
      if (complete) { Popups.close(handle); return; }
      if (!draft.trained) {
        if (draft.practice !== 2) return respond("Both training cards must light together. A mirror sends light to only one card.", true);
        draft.trained = true;
        save();
        show();
        phase.focus();
        respond("The splitter feeds both paths. On the live plate, only the witness path should carry white light.");
        return;
      }
      const out = trace(draft.positions);
      if (out.returned) return respond("Light is reaching the training return. It adds the outer fifth imprint. Trace where the extra branch begins.", true);
      if (out.safe !== 2) return respond("The safelight is dark. Keep the amber feed on its own path.", true);
      if (out.witness !== 1) return respond("The witness needs white light alone. Trace white through C without mixing it with amber.", true);
      if (!out.ready) return;
      complete = true;
      State.setFlag(FILED);
      State.setCheckpoint("Isolated the training return. The safelight and witness exposure can keep the whole contact frame.");
      State.logEvent("survey", "Filed the Darkroom Bypass");
      AudioM.discover();
      Game.refreshHUD();
      Rooms.render();
      controls.querySelectorAll("button").forEach(button => { button.disabled = true; });
      check.textContent = "Back to the light bench";
      respond("The fifth impression is gone. The whole left edge stays readable. Now check the original at the light bench.");
    });
    show();
    return true;
  }

  return { pending, open, trace };
})();
