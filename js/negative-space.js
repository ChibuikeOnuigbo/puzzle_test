/* A wall can lose its drawing without losing the marks pressed into it. */
const NegativeSpace = (() => {
  const pending = () => !BorrowedWall.enabled() && State.flag("fullSurvey") && State.flag("negativeSpaceRequired")
    && State.flag("roomDeleted_child") && !State.flag("negative-space-filed");
  const archiveText = "A painted door can be filed anywhere. The blind impression keeps the holes left by the hinge pins and the break where the threshold split. Find those three gaps; ignore the painted edge.";
  const linenText = "On the test cuff the printed buttons are dots. On its blind pull, buttonholes show as uninked slits, not dots. The cloth was face up: the edge nearest the stairs is still the left edge.";
  const sources = [
    ["negative-space-archive", "Archive shelf · Dining Room", archiveText],
    ["negative-space-linen", "Stitched seam · Linen Room", linenText],
  ];

  function captureArchive() {
    if (!pending()) return false;
    State.setFlag("negative-space-archive");
    return true;
  }

  function captureLinen() {
    if (!pending()) return "";
    State.setFlag("negative-space-linen");
    return " Pinned to the cuff: " + linenText;
  }

  function plate(pressure) {
    const left = pressure ? [42,141,12] : [76,91,4];
    const right = pressure ? [76,91,4] : [42,141,12];
    const threshold = pressure ? [280,310] : [155,183];
    return `<svg viewBox="0 0 440 196" role="img" aria-label="${pressure
      ? "Blind impression. The left jamb has two long gaps, one high and one low. The right jamb has two short adjacent flecks. The threshold is broken near its right end."
      : "Ink face. The painted outline suggests hinges on the right and a break near the left end of the threshold."}">
      <rect x="1" y="1" width="438" height="194" rx="7" fill="#c4ac82" stroke="#755b3e"/>
      <rect x="78" y="20" width="284" height="160" fill="#9a8062" opacity=".25"/>
      <g stroke="#594b42" fill="none" stroke-width="6">
        <path d="M106 28H334M106 30V169M334 30V169M106 169H334"/>
      </g>
      <g stroke="#c9b083" stroke-width="${pressure ? 9 : 7}">
        <path d="M106 ${left[0]}v${left[2]}m0 ${left[1]-left[0]-left[2]}v${left[2]}M334 ${right[0]}v${right[2]}m0 ${right[1]-right[0]-right[2]}v${right[2]}M${threshold[0]} 169H${threshold[1]}"/>
      </g>
      <g font-size="11" font-family="monospace" fill="#493a29" text-anchor="middle">
        <text x="220" y="17">${pressure ? "BLIND IMPRESSION" : "INK FACE"}</text>
        <text x="53" y="102">LEFT</text><text x="388" y="102">RIGHT</text>
        <text x="220" y="190">THRESHOLD</text>
      </g>
    </svg>`;
  }

  function open(onReady) {
    if (!pending() || State.get().room !== "landing" || Investigation.trapped()) return false;
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.dataset.negativeSpace = "";
    const ready = sources.every(([flag]) => State.flag(flag));
    body.innerHTML = `<h3>The frame that left no ink</h3>
      <p class="work-prompt">The wallpaper prints a false door. Find the frame that was physically here before giving the return signal.</p>
      <details class="work-records" open><summary>Pinned evidence</summary><ul class="work-results">
      ${sources.map(([flag,label,text]) => `<li><b>${label}</b><p>${State.flag(flag) ? text : "Inspect this fixture to pin its evidence."}</p></li>`).join("")}</ul></details>
      ${ready ? `<div class="work-options">
        <button type="button" class="btn small" data-plate="ink" aria-pressed="true">Ink face</button>
        <button type="button" class="btn small" data-plate="blind" aria-pressed="false">Blind impression</button></div>
        <div class="work-illustration"></div>
        <div class="work-controls"><div class="work-inputs two">
          <label>Hinge pin gaps<select name="jamb"><option value="">Choose a jamb</option><option value="left">Left</option><option value="right">Right</option></select></label>
          <label>Threshold break<select name="break"><option value="">Choose a position</option><option value="left">Left end</option><option value="middle">Middle</option><option value="right">Right end</option></select></label>
        </div><button type="button" class="btn small primary" data-pin-jamb>Pin the missing frame</button></div>` : ""}
      <p class="work-response" role="status">${ready ? "" : "There is too little here to tell paint from pressure. Check the unpinned fixtures first."}</p>`;
    const handle = Popups.open({ title: "NEGATIVE SPACE", bodyEl: body, className: "work-panel" });
    if (!ready) return true;
    const art = body.querySelector(".work-illustration");
    const status = body.querySelector("[role=status]");
    const jamb = body.querySelector('[name="jamb"]');
    const gap = body.querySelector('[name="break"]');
    const mode = body.querySelectorAll("[data-plate]");
    let pressure = false;
    function draw() {
      art.innerHTML = plate(pressure);
      status.textContent = pressure
        ? "Two separated hinge gaps survive on one side. Follow the lower edge for the threshold break."
        : "The inked outline looks complete from a distance. The painted edge is not a physical record.";
      status.classList.remove("work-error");
      mode.forEach(button => button.setAttribute("aria-pressed", String((button.dataset.plate === "blind") === pressure)));
    }
    mode.forEach(button => button.addEventListener("click", () => {
      pressure = button.dataset.plate === "blind";
      draw();
    }));
    body.querySelector(".work-controls").addEventListener("change", draw);
    body.querySelector("[data-pin-jamb]").addEventListener("click", () => {
      if (!pending() || State.get().room !== "landing") return;
      const fail = !pressure ? "Check the blind impression before pinning; ink can mark a door that was never cut." :
        jamb.value !== "left" ? "Look for two gaps spaced far apart. The two close flecks are not from hinge pins." :
        gap.value !== "right" ? "Follow the lower edge of the blind impression to its long break." : "";
      if (fail) {
        status.textContent = fail;
        status.classList.add("work-error");
        return;
      }
      State.setFlag("negative-space-filed");
      State.setCheckpoint("The blind impression located the spare bedroom's frame. The return signal can reach it now.");
      State.logEvent("survey", "Negative Space · physical frame pinned");
      AudioM.discover();
      Game.refreshHUD();
      status.textContent = "The rubbing fits over the missing frame. Give the return signal against the two hinge marks.";
      const next = document.createElement("button");
      next.type = "button";
      next.className = "btn small primary";
      next.textContent = "Give the return signal";
      next.addEventListener("click", () => { Popups.close(handle); onReady(); });
      body.querySelector(".work-controls").replaceChildren(next);
      mode.forEach(button => { button.disabled = true; });
      next.focus();
    });
    draw();
    return true;
  }

  return { pending, captureArchive, captureLinen, open, archiveText };
})();
