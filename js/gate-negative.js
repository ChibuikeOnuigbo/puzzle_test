/* The dispatch is the record made outside the recorder's control. */
const GateNegative = (() => {
  const has = key => State.flag("gate-negative-" + key) === true;
  const set = (key, value = true) => State.setFlag("gate-negative-" + key, value);
  const expected = () => State.flag("fullSurvey") === true && State.flag("gateNegativeRequired") === true
    && !State.flag("finalOpen") && State.flag("basementPower") === true;
  const active = () => expected() && State.flag("cage-filed") === true;
  const pending = () => active() && !has("filed");
  const compare = () => State.flag("gateNegativeCompare") === true;
  const seed = () => (Number(State.get().counts?.code) || 0) % 4;
  const correct = () => (seed() + 1) % 4;
  const notch = () => seed() % 2 ? "right" : "left";
  const pins = () => seed() >= 2 ? [106, 220] : [67, 273];
  const wrong = () => Math.max(0, Math.min(3, Number(State.flag("gate-negative-strikes")) || 0));
  const inBasement = () => State.get().room === "basement";
  const hints = [
    "Mara's dispatch has the gate's original outline. The basement has a glass carrier on the shelf left of the monitors.",
    "Leave the chipped edge of the glass clear of the clamp. On the bench, compare the ochre marks to the actual hinge and drain; they don't move together in a mirror.",
    "The machine copied a take in which both fixed marks still line up, but the number is covered. File that exposure. If the deck jams, close the shutter before cranking through clear leader.",
  ];

  function evidenceReady() {
    if (!expected() || !inBasement() || has("filed") || State.flag("cage-filed")) return true;
    if (ServiceWing.pending()) {
      Puzzles.paperPopup("THE RECEIVER NEEDS MARA’S RECEIPT", ServiceWing.recorderMessage()); return false;
    }
    if (DispatchCage.pending()) {
      Puzzles.paperPopup("THE RECEIVER NEEDS THE OUTSIDE RECORD", DispatchCage.recorderMessage()); return false;
    }
    return true;
  }

  function shelfArt() {
    if (!pending() || compare()) return "";
    return `<g id="v_gate-carrier" transform="translate(261 375)">
      <path d="M-4 35h67l8 10H-7Z" fill="#55432e"/>
      <path d="M0 45v15m58-15v15" stroke="#463627" stroke-width="5"/>
      ${has("carrier") ? "" : '<path d="M4 28l8-17h41l10 17Z" fill="#7c795c" stroke="#ada181" stroke-width="2"/><path d="M17 16h31" stroke="#bdb396" opacity=".5"/>'}
    </g>`;
  }
  const shelfHotspot = hs => pending() && !compare() ? hs("gate-carrier",250,372,79,64,"Inspect the glass carrier shelf","v_gate-carrier") : "";
  function inspect() {
    if (!inBasement() || !pending() || compare()) return;
    if (!has("carrier")) {
      set("carrier"); AudioM.pickup(); Rooms.render(); Game.refreshHUD();
    }
    Puzzles.paperPopup("THE RECORDER GLASS", `<p>The glass has one chipped corner, on the <b data-gate-chip>${notch()}</b>. Under the shelf: <em>Keep the chipped edge outside the clamp. Lay the original paper under the glass, ink up.</em></p>`);
  }

  // Coordinates represent fixed features, not colored hints or an exposed answer.
  // The same geometry drives the drawing and its optional text description.
  function geometry(index) {
    const [hinge, drain] = pins();
    const error = (index - correct() + 4) % 4;
    const h = error === 1 ? 340 - hinge : error === 2 ? hinge + 34 : hinge;
    const d = error === 1 ? 340 - drain : drain;
    return { hinge, drain, h, d, plate: error === 3 };
  }
  function picture(index, overlay, frameOnly = false) {
    const { hinge, drain, h, d, plate } = geometry(index);
    const moving = index !== -1;
    const seenH = moving ? h : hinge, seenD = moving ? d : drain;
    const number = !moving || plate;
    const marks = (x, y, ink, line) => `<path data-gate-hinge="${x}" data-gate-drain="${y}" d="M${x-10} 54h20v15h-8v20h-12Z M${y-13} 154h26v12h-26Z" fill="${ink}" stroke="${line}" stroke-width="2"/>`;
    const region = x => x < 125 ? "left" : x > 205 ? "right" : "near the center";
    return `<svg viewBox="0 0 340 186" role="img" aria-label="${moving ? "Recorder exposure" : "Original dispatch"}" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="338" height="184" rx="5" fill="#1c201b" stroke="#766653" stroke-width="2"/>
      <path d="M19 150V24h302v126M21 150h298M28 174h286" fill="none" stroke="#665f4e" stroke-width="3"/>
      <path d="M45 142V33h252v109H45Z" fill="#303429" stroke="#8b866a" stroke-width="2"/>
      <path d="M58 38v98m47-98v98m47-98v98m47-98v98m47-98v98m39-98v98" stroke="#44493b" stroke-width="3"/>
      <rect x="153" y="96" width="34" height="27" rx="2" fill="${number ? "#b1a287" : "#151916"}" stroke="#646347" stroke-width="2"/>
      ${number ? '<text data-gate-number x="170" y="115" text-anchor="middle" fill="#28251f" font-size="15" font-family="monospace">17</text>' : ""}
      ${marks(seenH, seenD, "#9caa95", "#272b22")}
      ${overlay ? marks(hinge, drain, "none", "#dfae60") : ""}
    </svg>${frameOnly ? "" : `<details class="recorder-transcript"><summary>Exposure description</summary><p>
      ${overlay ? `With the dispatch outline laid on the glass: the hinge ${seenH === hinge ? "matches" : "does not match"}; the drain ${seenD === drain ? "matches" : "does not match"}.` : `Hinge ${region(seenH)}. Drain ${region(seenD)}.`}
      ${number ? "The plate reads 17." : "The number plate is blacked out."}</p></details>`}`;
  }

  function open() {
    if (!pending() || !inBasement()) return false;
    if (!has("started")) { set("started"); Game.refreshHUD(); }
    if (compare()) return openCompare();
    if (!has("carrier")) {
      Puzzles.paperPopup("THE UNCHECKED FEED", "<p>Mara's dispatch records the gate before the machine made a copy. The glass carrier is on the little shelf to the left of the screens.</p>");
      return true;
    }
    const panel = document.createElement("div");
    panel.className = "survey-workbench";
    panel.dataset.gateNegative = "";
    panel.innerHTML = '<div data-gate-view></div><p class="recorder-feedback" role="status"></p>';
    const view = panel.querySelector("[data-gate-view]");
    const status = panel.querySelector("[role=status]");
    let index = -1, overlay = false;
    const btn = (action, text) => `<button type="button" class="btn small${action === "file" || action === "fit" ? " primary" : ""}" data-gate-act="${action}">${text}</button>`;
    function draw() {
      if (!has("assembled")) {
        view.innerHTML = `<p>Slide Mara's dispatch under the glass, ink facing up. Which edge stays outside the clamp?</p>
          <label>Free edge <select name="gate-edge"><option value="">Select an edge</option><option value="left">Left</option><option value="right">Right</option></select></label>
          ${btn("fit","Clamp the dispatch and glass")}`;
      } else if (wrong() === 3) {
        const closed = has("shut");
        view.innerHTML = `<div class="work-illustration"><svg viewBox="0 0 340 114" aria-hidden="true">
          <rect width="340" height="114" fill="#242621"/><path d="M57 30h226v54H57Z" fill="#141713" stroke="#79705d" stroke-width="4"/>
          ${closed ? '<path d="M60 33h220v48H60Z" fill="#59564b"/><path d="M60 48h220m-220 16h220" stroke="#36342c" stroke-width="4"/>' :
          '<path d="M77 32h185l-42 14 26 9-40 9 22 16H85Z" fill="#847458"/><path d="M150 31v23m28-23v29m28-29v23" stroke="#9e593e" stroke-width="8"/>'}
          </svg></div><p>The roller has started chewing the wrong strip. The deck will not accept another capture.</p>
          ${has("shut") ? btn("clear","Crank through clear leader") : btn("shut","Close the safety shutter")}`;
      } else {
        view.innerHTML = `<div class="gate-negative-tabs" role="group" aria-label="Exposure reel">
          ${["Dispatch","A","B","C","D"].map((name,i)=>`<button type="button" class="btn small" data-gate-act="view-${i-1}" aria-pressed="${index === i-1}">${name}</button>`).join("")}
          </div><div class="work-illustration">${picture(index, index !== -1 && overlay)}</div>
          <p>${index === -1 ? "<i>Hinge and drain stay put. If only the number goes, they have copied the address out of the street.</i> · Mara" :
            "Find the exposure where the fixed metal stays put but the address disappears."}</p>
          <div class="gate-negative-tabs">${index < 0 ? btn("register", has("registered") ? "Register again" : "Register the dispatch") :
            `${btn("overlay",overlay ? "Lift the stencil" : "Lay the dispatch stencil")} ${btn("file","File this exposure")}`}</div>
          ${wrong() ? `<p data-gate-warning>Roller teeth: ${wrong()} of 3 caught.</p>` : ""}`;
      }
    }
    const title = "THE GATE NEGATIVE";
    panel.addEventListener("click", event => {
      const action = event.target.closest("[data-gate-act]")?.dataset.gateAct;
      if (!action || !pending() || !inBasement()) return;
      let focus = action;
      if (action === "fit" && !has("assembled")) {
        if (view.querySelector("select").value !== notch()) {
          status.textContent = "The jaw catches on the chip. The glass won't sit flush."; return;
        }
        set("assembled"); AudioM.woodCatch(); focus = "register";
        status.textContent = "Glass and dispatch seat flat in the carrier.";
      } else if (wrong() === 3) {
        if (action === "shut" && !has("shut")) {
          set("shut"); focus = "clear"; AudioM.woodCatch();
          status.textContent = "The shutter holds the copy away from the roller.";
        } else if (action === "clear" && has("shut")) {
          set("strikes",0); set("shut",false); overlay = false; index = -1; focus = "view--1";
          status.textContent = "The blank leader frees the roller. Mara's dispatch is still registered.";
        } else return;
      } else if (!has("assembled")) return;
      else if (action.startsWith("view-")) {
        index = Number(action.slice(5));
        if (!Number.isInteger(index) || index < -1 || index > 3) return;
        status.textContent = "";
      } else if (action === "register" && index === -1) {
        set("registered"); status.textContent = "Both fixed marks trace through. Move along the reel to compare.";
      } else if ((action === "overlay" || action === "file") && index >= 0) {
        if (!has("registered")) { status.textContent = "Register Mara's dispatch first; the carrier has no outline to compare."; return; }
        if (action === "overlay") {
          overlay = !overlay; status.textContent = "";
        } else {
          if (!overlay) { status.textContent = "Lay the registered dispatch over the exposure before filing."; return; }
          if (index === correct()) {
            finish(handle);
            return;
          }
          set("strikes",wrong()+1); AudioM.error();
          status.textContent = wrong() === 3 ? "The third tooth catches. Close the safety shutter to free the roller." : "It isn't the exposure Mara traced. The roller catches.";
          if (wrong() === 3) focus = "shut";
        }
      } else return;
      draw(); view.querySelector(`[data-gate-act="${focus}"]`)?.focus({preventScroll:true});
    });
    draw();
    const handle = Popups.open({title,bodyEl:panel,className:"work-panel",...Game.puzzleGuide({title,hints})});
    return true;
  }
  function finish(handle) {
    set("filed"); set("strikes",0); Popups.close(handle); Rooms.render(); Game.refreshHUD();
    State.setCheckpoint("The gate still stood. The recorder kept the hinge and drain but covered number 17.");
    AudioM.discover();
    Puzzles.paperPopup("THE STREET REMEMBERS", "<p>The gate wasn't removed. The scratches and drain are exactly where Mara traced them. The recorder blacked out number 17 and left the gate standing. There was never a vacant lot.</p><p>The accepted negative clears the receiver deck.</p>");
  }

  function openCompare() {
    const title = "THE GATE NEGATIVE";
    const panel = document.createElement("div");
    panel.className = "gate-compare";
    panel.dataset.gateCompare = "";
    panel.innerHTML = `<p>Keep the hinge and drain. Lose the number.</p>
      <figure data-gate-original>${picture(-1, false, true)}<figcaption>Mara’s original</figcaption></figure>
      <div class="gate-compare-prints" role="group" aria-label="Recorder exposures">
      ${["A","B","C","D"].map((label,index) => {
        const {hinge,drain,h,d,plate} = geometry(index);
        const description = `Hinge ${hinge === h ? "aligned" : "moved"}, drain ${drain === d ? "aligned" : "moved"}, number ${plate ? "visible" : "covered"}`;
        return `<button type="button" data-gate-print="${index}" aria-label="Exposure ${label}. ${description}." aria-pressed="false">${picture(index, false, true)}<span aria-hidden="true">${label}</span></button>`;
      }).join("")}</div>
      <button class="btn primary" type="button" data-gate-keep disabled>Keep this frame</button>
      <p class="recorder-feedback" role="status"></p>`;
    const keep = panel.querySelector("[data-gate-keep]");
    const status = panel.querySelector("[role=status]");
    let selected = -1;
    panel.addEventListener("click", event => {
      if (!pending() || !inBasement()) return;
      const picked = event.target.closest("[data-gate-print]");
      if (picked) {
        selected = Number(picked.dataset.gatePrint);
        panel.querySelectorAll("[data-gate-print]").forEach(button => button.setAttribute("aria-pressed", String(button === picked)));
        status.textContent = "";
        keep.disabled = false;
      } else if (event.target.closest("[data-gate-keep]") && selected >= 0) {
        if (selected === correct()) finish(handle);
        else { AudioM.error(); status.textContent = "That print doesn’t match. Look again."; }
      }
    });
    const handle = Popups.open({title,bodyEl:panel,className:"work-panel",
      ...Game.puzzleGuide({title,hints:["Use Mara’s original as the reference.","Compare the hinge at the top and the drain at the bottom. Pick the print with both in place and the address covered."]})});
    return true;
  }

  const objective = () => pending() && has("started") ? (compare() || has("carrier") ? "Verify Mara's gate record at the basement receiver" :
    "Find the recorder glass on the basement shelf") : null;
  return { pending, compare, evidenceReady, shelfArt, shelfHotspot, inspect, open, objective, hints };
})();
