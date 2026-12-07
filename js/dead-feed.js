/* The basement recorder must start on the witness feed, not its own echo. */
const DeadFeed = (() => {
  const letters = ["A", "B", "C", "D"];
  // Readings at rest, under the test stroke, and after release.
  const traces = [[1, 4, 4], [4, 4, 4], [1, 4, 1], [1, 5, 3]];
  const labels = ["At rest", "On test stroke", "After release"];
  const known = key => State.flag("dead-feed-" + key) === true;
  const pending = () => State.flag("fullSurvey") === true && State.flag("deadFeedRequired") === true
    && State.flag("basementUnlocked") && !State.flag("basementPower");
  const offset = () => Math.abs(Number(State.get().counts?.code) || 0) % letters.length;
  const trace = i => traces[(i + offset()) % letters.length];
  const tested = i => known("trace-" + letters[i]);
  const compact = () => State.flag("deadFeedCompact") === true && !DeadFeedTrap.enabled();
  const manual = "A real witness feed is quiet at rest. It climbs on the test stroke and holds that mark when the lever returns. An echo line is already at its held mark before the stroke, as if it remembers being tested. Connect the witness; cut the echo.";
  const gauge = "Notch I means quiet. Notch IV was scratched in as the hold mark. Notch V is past the hold mark.";

  function inspect(key) {
    if (!pending() || compact()) return false;
    const upstairs = key === "manual";
    if (State.get().room !== (upstairs ? "hallway" : "basement")) return false;
    if (!known(key)) {
      State.setFlag("dead-feed-" + key);
      AudioM.discover();
      Game.refreshHUD();
    }
    Puzzles.paperPopup(upstairs ? "INSIDE THE COAT POCKET" : "THE BOILER GAUGE", upstairs ?
      `<p>A stiff card wrapped in the surveyor's dry coat.</p><p>${manual}</p>
       ${DeadFeedTrap.enabled() ? "<p>A hinged brass clamp was folded inside. Its jaw must leave the slip’s cut corner exposed.</p>" : ""}
       <p class="dim">Mara's pencil: “It will show you the end before you touch it. That's how you know it isn't the room.”</p>` :
      `<p>A hair-thin pipe leads from the breaker to the gauge. Someone scraped the old temperature scale off the glass.</p><p>${gauge}</p>
       ${DeadFeedTrap.enabled() ? `<p>A smoked slip comes free under the rim. Its <strong data-feed-cut="${DeadFeedTrap.getCut()}">${DeadFeedTrap.getCut()} corner</strong> has been cut away.</p>` : ""}`);
    return true;
  }

  const objective = () => compact() ? "Trace the live line at the breaker" : !known("manual") ? "Look for the recorder service card in the Hallway coat"
    : !known("gauge") ? "Read the test gauge on the basement boiler" : DeadFeedTrap.latched() ? "Pull the echo out of the breaker with the smoked slip"
      : DeadFeedTrap.enabled() && !DeadFeedTrap.assembled() ? "Assemble Mara’s reader at the basement breaker"
        : "Test the unmarked lines at the basement breaker";
  const compactHints=[
    "The switch plate says the real line rises once and holds.",
    "The four etched traces read left to right. An echo starts high; a leak falls again.",
    "Select the line that rises from low, then stays at the same high mark. Throw the breaker.",
  ];
  const oldHints = [
    "The red lamp blinks even with the breaker down. Look behind the routine switch.",
    "Check the Hallway coat for the service card and the boiler for its gauge scale.",
    "Compare before, during and after the stroke. The witness rises from I to IV and stays; the echo starts at IV and never moves.",
  ];
  function canPower(keep, cut) {
    return pending() && State.get().room === "basement" && known("manual") && known("gauge")
      && tested(keep) && tested(cut) && trace(keep) === traces[0] && trace(cut) === traces[1];
  }
  function openCompact(power) {
    const body=document.createElement("div");
    body.className="breaker-traces";
    body.dataset.deadFeedCompact="";
    const phases=["Low","Rises one notch","Middle","High","Too high"];
    const word=n=>phases[n-1];
    const slope=n=>33-5*(n-1);
    const plot=points=>`<svg viewBox="0 0 92 43" aria-hidden="true" focusable="false">
      <path d="M7 18h78M7 33h78" fill="none" stroke="#7b7060" stroke-dasharray="2 4"/>
      <polyline points="${points.map((n,i)=>`${[12,46,80][i]},${slope(n)}`).join(" ")}"
        fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${points.map((n,i)=>`<circle cx="${[12,46,80][i]}" cy="${slope(n)}" r="2.3" fill="currentColor"/>`).join("")}
    </svg>`;
    body.innerHTML=`<p class="breaker-etch">“The live line rises once and holds.”</p>
      <div class="breaker-lines" role="group" aria-label="Choose one feed; the selector isolates the other three.">
        ${letters.map((letter,i)=>`<button type="button" data-feed-select="${i}" aria-pressed="false"
          aria-label="Line ${letter}: ${trace(i).map(word).join(", ")}">
          <span aria-hidden="true">${letter}</span>${plot(trace(i))}</button>`).join("")}
      </div>
      <button type="button" class="btn small breaker-throw" data-feed-power aria-label="Throw the breaker">
        <svg viewBox="0 0 52 32" aria-hidden="true"><rect x="3" y="3" width="46" height="26" rx="4"/>
          <path d="M14 21h24m-12 0 9-12"/><circle cx="26" cy="21" r="3"/></svg><span>Throw the breaker</span>
      </button><p class="work-response" role="status"></p>`;
    const status=body.querySelector("[role=status]"),select=body.querySelectorAll("[data-feed-select]");
    const title="THE BREAKER";
    const handle=Popups.open({title,bodyEl:body,className:"puzzle-panel",...Game.puzzleGuide({title,hints:compactHints})});
    let chosen=-1;
    body.addEventListener("click",event=>{
      const button=event.target.closest("button");
      if(!button||!pending()||State.get().room!=="basement"||Popups.top()!==handle)return;
      if("feedSelect" in button.dataset){
        chosen=Number(button.dataset.feedSelect);
        select.forEach((el,i)=>el.setAttribute("aria-pressed",String(i===chosen)));
        status.textContent="";AudioM.woodCatch();return;
      }
      if(!("feedPower" in button.dataset))return;
      if(chosen<0){status.textContent="Choose a line first.";return;}
      if(trace(chosen)!==traces[0]){
        status.textContent="The lever drops. Look for one rise, then a steady line.";
        AudioM.error();return;
      }
      State.setCheckpoint("The recorder woke on the live feed. The selector isolated the echo.");
      State.logEvent("survey","Dead Feed · witness feed restored");
      Popups.close(handle);power();
    });
    return true;
  }
  function open(power) {
    if (!pending() || State.get().room !== "basement") return false;
    if(compact())return openCompact(power);
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.dataset.deadFeed = "";
    const missing = !known("manual") || !known("gauge");
    const options = letters.map((letter, i) => `<option value="${i}">Line ${letter}</option>`).join("");
    body.innerHTML = `<p>A lead has been spliced behind the breaker. It pulses before I move the lever.</p>
      ${!known("manual") ? "<p>One side of the cover reads: <em>Service card in coat.</em></p>" : ""}
      ${!known("gauge") ? "<p>The back of the gauge has been scraped clean. Follow its small pipe to the boiler.</p>" : ""}
      ${missing ? "" : `<details class="work-records"><summary>Review the service notes</summary><p>${manual}</p><p>${gauge}</p></details>
        <section class="work-controls" data-feed-trap></section><form class="work-controls">
          <div class="work-inputs two feed-sample">
            <label>Line to sample <select name="sample">${options}</select></label>
            <button type="button" class="btn small" data-test-feed>Stroke the test lever</button>
          </div>
          <div class="work-illustration" data-gauge-art aria-hidden="true"></div>
          <div data-feed-traces></div>
          <div class="work-inputs two">
            <label>Connect to recorder<select name="keep"><option value="">Choose a line</option>${options}</select></label>
            <label>Disconnect<select name="cut"><option value="">Choose a line</option>${options}</select></label>
          </div><button type="submit" class="btn small primary">Throw the breaker</button>
        </form><p class="work-response" role="status"></p>`}`;
    const title = "DEAD FEED";
    const handle = Popups.open({ title, bodyEl: body, className: "work-panel", ...Game.puzzleGuide({ title, hints:oldHints }) });
    if (missing) return true;
    const form = body.querySelector("form");
    const status = body.querySelector("[role=status]");
    const results = body.querySelector("[data-feed-traces]");
    const lockedOut = () => DeadFeedTrap.enabled() && (!DeadFeedTrap.assembled() || DeadFeedTrap.latched());
    function refresh() {
      for (const control of form.elements) control.disabled = lockedOut();
      form.hidden = lockedOut();
      if (lockedOut()) status.textContent = "";
      Game.refreshHUD();
    }
    const drawTrap = DeadFeedTrap.setup(body.querySelector("[data-feed-trap]"), refresh);
    const notches = ["", "I", "II", "III", "IV", "V"];
    function draw() {
      const rows = letters.map((letter, i) => tested(i)
        ? `<tr data-feed-line="${i}"><th scope="row">${letter}</th>${trace(i).map(notch => `<td>${notches[notch]}</td>`).join("")}</tr>` : "").join("");
      results.innerHTML = rows ? `<table class="feed-traces" aria-label="Sampled test traces">
        <thead><tr>${["Line","At rest","Stroke","Release"].map(label => `<th scope="col">${label}</th>`).join("")}</tr></thead>
        <tbody>${rows}</tbody></table>` : "";
    }
    function drawGauge(i) {
      const needles = trace(i).map((reading, j) => {
        const rotation = -60 + 30 * (reading - 1);
        return `<g transform="translate(${120 + j * 210},0)">
          <path d="M-67 113A72 72 0 0 1 67 113v24H-67Z" fill="#35372e" stroke="#796248" stroke-width="4"/>
          ${notches.slice(1).map((_, k) => `<path d="M0 62v9" transform="rotate(${-60 + 30 * k} 0 117)" stroke="#c3ad7b" stroke-width="2"/>`).join("")}
          <path d="M0 117V75" transform="rotate(${rotation} 0 117)" stroke="#d9a86a" stroke-width="3"/>
          <circle cy="117" r="5" fill="#af9059"/>
          <text y="166" fill="#c3ad7b" font-size="22">${labels[j]}</text></g>`;
      }).join("");
      body.querySelector("[data-gauge-art]").innerHTML = `<svg viewBox="0 0 660 192">
        <rect x="4" y="4" width="652" height="184" rx="12" fill="#22231d" stroke="#584a38" stroke-width="5"/>
        <g text-anchor="middle" font-family="Georgia">
          <text x="330" y="37" fill="#dac698" font-size="24">Test trace · line ${letters[i]}</text>${needles}
        </g></svg>`;
    }
    form.querySelector("[data-test-feed]").addEventListener("click", () => {
      if (!pending() || State.get().room !== "basement" || lockedOut()) return;
      const i = Number(form.elements.sample.value);
      State.setFlag("dead-feed-trace-" + letters[i]);
      AudioM.woodCatch();
      draw();
      drawGauge(i);
      status.textContent = `Line ${letters[i]} sampled: ${trace(i).map(n => notches[n]).join(", ")}.`;
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (lockedOut()) return;
      const { keep, cut } = form.elements;
      const a = Number(keep.value), b = Number(cut.value);
      if (!keep.value || !cut.value || a === b || !tested(a) || !tested(b)) {
        status.textContent = "Test and choose two different lines before connecting them.";
        return;
      }
      if (!canPower(a, b)) {
        DeadFeedTrap.recordWrong();
        drawTrap?.(); refresh();
        if (!lockedOut()) status.textContent = "The breaker falls back. Check the resting mark and the mark after release.";
        AudioM.error();
        return;
      }
      DeadFeedTrap.finish();
      State.setCheckpoint("The recorder woke on the witness feed. The echo line is disconnected.");
      State.logEvent("survey", "Dead Feed · witness feed restored");
      Popups.close(handle);
      power();
    });
    draw(); refresh();
    return true;
  }
  return { pending, compact, inspect, objective, get hints(){return compact()?compactHints:oldHints;}, open };
})();
