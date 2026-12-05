/* The sealed door dates the stop, but its keypad is read through a brass translator. */
const DoorBackplate = (() => {
  // Each plate translates a clock digit to the key stamped directly below it.
  const faces = ["4206938157", "6048591372", "7960352841"];
  const hints = [
    "The scratched question still points to a clock stopped at the failed inspection.",
    "Check the Hallway clock and the service note in the Study desk drawer. The plate has two faces.",
    "Turn the plate until the screw-ring scars face you. Find each clock digit in order and use the key number directly beneath it.",
  ];
  const pending = () => State.flag("fullSurvey") === true && State.flag("doorBackplateRequired") === true
    && !State.flag("keypadSolved") && !State.flag("finalOpen");
  const hasClock = () => State.flag("clue_gclock") === true;
  const hasRule = () => State.flag("backplate-service-note") === true;
  const objective = () => BrassReaderPuzzle.enabled()?BrassReaderPuzzle.objective(): !hasClock() ? "Check the stopped Hallway clock" : !hasRule()
    ? "Find the latch service note in the Study drawer" : "Decode the stopped time on the sealed door’s brass plate";
  const variant = () => (Number(State.get().counts?.code) || 0) % faces.length;
  const time = () => PUZZLE_CONFIG.keypad817.code;
  const serviceRule = "Seat the brass with both screw scars facing you. For each digit of the stopped time, find it on the Clock row. Press the digit directly beneath it on the Key row. Read the time in order; leave out the colon.";

  function readNote() {
    if (!pending() || !State.flag("act2") || State.get().room !== "study") return false;
    if (!hasRule()) {
      State.setFlag("backplate-service-note");
      AudioM.discover();
      Game.refreshHUD();
    }
    if (BrassReaderPuzzle.note())return true;
    Puzzles.paperPopup("LATCH SERVICE NOTE", `<p>${serviceRule}</p>
      <p class="dim">Beneath the torn corner, Mara wrote: “They polished the wrong face so you would think it was the right one.”</p>`);
    return true;
  }

  function open(onSolve) {
    if (!pending() || State.get().room !== "basement") return false;
    if (!Investigation.ready()) {
      Puzzles.paperPopup("THE SEALED DOOR", "<p>The brass plate is wedged behind the return catch. A plate beside it reads: COMPLETE THE ROOM RECORD FIRST.</p>");
      return true;
    }
    if(BrassReaderPuzzle.open(onSolve))return true;
    const i = variant();
    const original = faces[i];
    let flipped = false;
    const writtenTime = time().slice(0, 1) + ":" + time().slice(1);
    const code = [...time()].map(n => original[Number(n)]).join("");
    const mounted = document.createElement("section");
    mounted.dataset.doorBackplate = "";
    mounted.innerHTML = `<div class="backplate-surface" data-plate-face>
      <p class="backplate-wear"></p><div data-plate-stamps></div></div>
      <button type="button" class="btn small" data-turn-backplate>Turn the brass plate</button>
      <details class="backplate-notes"><summary>Collected clues</summary>
        <p>${hasClock() ? `The grandfather clock stopped at <b data-stopped-time>${writtenTime}</b>.` : "The stopped clock is in the Hallway."}</p>
        <p>${hasRule() ? serviceRule : "The service note is in the Study drawer."}</p>
      </details>`;
    const plate = mounted.querySelector("[data-plate-face]");
    const stampTable = mounted.querySelector("[data-plate-stamps]");
    const turn = mounted.querySelector("[data-turn-backplate]");
    function draw() {
      const digits = [...(flipped ? original : faces[(i + 1) % faces.length])];
      plate.dataset.surface = flipped ? "worn" : "polished";
      plate.querySelector(".backplate-wear").textContent = flipped ? "Two bare rings where the screws rubbed." : "Flat and polished. No wear around the holes.";
      stampTable.innerHTML = [0, 5].map(start => `<table aria-label="Stamp pairs ${start} to ${start + 4}">
        <tbody><tr><th scope="row">Clock</th>${digits.slice(start, start + 5).map((_, n) => `<td>${start + n}</td>`).join("")}</tr>
        <tr><th scope="row">Key</th>${digits.slice(start, start + 5).map((n, j) => `<td data-clock-digit="${start + j}">${n}</td>`).join("")}</tr></tbody></table>`).join("");
      turn.setAttribute("aria-pressed", String(flipped));
    }
    turn.addEventListener("click", () => { flipped = !flipped; AudioM.woodCatch(); draw(); });
    draw();
    Puzzles.keypad({
      title: "THE BRASS BACKPLATE",
      prompt: "Scratched into the steel: WHEN DID THE HOUSE STOP?",
      code, onSolve, hints, accessory: mounted,
      beforeSubmit() {
        if (!hasClock() || !hasRule()) return objective() + ".";
        if (!flipped) return "The polished face won't seat. Check the wear around the screws.";
        if (!pending() || !Investigation.ready() || State.get().room !== "basement") return "The plate won't seat here.";
      },
    });
    return true;
  }
  return { pending, readNote, objective, get hints(){return BrassReaderPuzzle.enabled()?BrassReaderPuzzle.hints:hints;}, open };
})();
