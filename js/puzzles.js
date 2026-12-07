/* HOUSE 17 — puzzles + room actions. All puzzle state is real state (flags), never just animation. */
"use strict";

/* ---------------- close-up puzzle popups ---------------- */
const Puzzles = (() => {
  const enteredStatus = '<p class="puzzle-feedback" role="status"></p>';
  const timeLabel = minute => "8:" + String(minute).padStart(2, "0");
  const tapeTime = timeLabel(Number(PUZZLE_CONFIG.keypad817.code.slice(1)));
  const pattern = PUZZLE_CONFIG.knock.pattern;
  const playBeat = beat => beat === "short" ? AudioM.knockShort() : AudioM.knockLong();
  const beatMark = beat => beat === "short" ? "●" : "━";

  function writeClue(id) {
    if (!State.flag("clue_" + id)) State.setFlag("clue_" + id);
  }

  function countClue(id) {
    if (!State.flag("falseKitchen")) writeClue(id);
  }

  function studyKeyAvailable() {
    return State.flag("lockboxOpen") && !State.hasItem("studyKey") && !State.flag("studyUnlocked") && !State.flag("tookStudyKey");
  }

  function journal() {
    const groups = [];
    if (State.flag("clue_porch")) {
      groups.push('<h4>Porch note</h4><p>“The key is where the light doesn’t reach.”</p>');
    }
    const order = PUZZLE_CONFIG.lockbox.order;
    const list = State.flag("sawList");
    const counts = order.filter(id => State.flag("clue_" + id));
    if (list || counts.length) {
      const labels = { milk: "Milk bottles", bread: "Loaves", apples: "Apples", batteries: "Batteries" };
      groups.push(`<h4>Kitchen inventory</h4>
        ${list ? `<p>Shopping list order · ${order.map(id => labels[id]).join(" → ")}</p>` : ""}
        <ul class="notebook-list">${counts.map(id => `<li><strong>${labels[id]}</strong> ${State.get().counts[id]}</li>`).join("")}</ul>`);
    }
    const photos = PUZZLE_CONFIG.notebook.photos.filter(photo => State.flag("clue_" + photo.id));
    const strip=studyStripOrder();
    if (strip&&State.flag("clue_study_contact")) {
      groups.push(`<h4>Study contact strip</h4><p>${strip.map(photo=>photo.subject).join(" → ")}</p>`);
    }
    if (photos.length) {
      groups.push(`<h4>Study photographs · ${photos.length}/3</h4><ul class="notebook-list">${photos.map(photo =>
        `<li>${photo.subject} · ${strip ? "" : `<strong>${timeLabel(photo.minute)}</strong> · `}${photo.symbol}${State.flag("studyCalibrationRequired") ? " · Clock " + instrument(photo) : ""}</li>`).join("")}</ul>`);
      if (State.flag("studyCalibrationRead")) groups.push(`<h4>Study mounting slip</h4><p>${calibrationText()}</p>`);
    }
    if (State.flag("tapePlayed")) {
      groups.push(`<h4>Study tape</h4><p>Tape 04 is marked <strong>${tapeTime}</strong>. Return signal · <strong>${pattern.join(", ")}</strong>.</p>`);
    } else if (State.flag("clue_gclock")) {
      groups.push(`<h4>Hallway clock</h4><p>The hands are stopped at <strong>${tapeTime}</strong>.</p>`);
    }
    return groups.length ? `<section class="investigation-journal"><h3>Clues collected</h3>${groups.join("")}</section>` : "";
  }

  function keypad({ title, prompt, code, onSolve, hints, beforeSubmit, accessory, stockWheels = false }) {
    let entry = "", timer;
    let accepted = false;
    let rejected = false;
    const length = code.length;
    const el = document.createElement("div");
    el.className = "keypad-lock";
    el.innerHTML = `
      <p class="puzzle-prompt">${prompt}</p>
      <div class="kdisplay" id="kd" aria-live="polite" aria-label="Entered digits">&nbsp;</div>
      <div class="keypad">
        ${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" class="kbtn" data-k="${n}">${n}</button>`).join("")}
        <button type="button" class="kbtn" data-k="C" aria-label="Clear digits">C</button>
        <button type="button" class="kbtn" data-k="0">0</button>
        <button type="button" class="kbtn kbtn-accept" data-k="OK" aria-label="Submit code"><svg class="ui-control-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12 4.5 4.5L19 7"/></svg></button>
      </div>${enteredStatus}`;
    if (accessory) {
      el.classList.add("with-backplate");
      el.querySelector(".puzzle-prompt").after(accessory);
    }
    const display = el.querySelector("#kd");
    const status = el.querySelector("[role=status]");
    let showWheels;
    if (stockWheels) {
      el.querySelector(".puzzle-prompt").insertAdjacentHTML("afterend", StockWheels.markup(length));
      const alternate = el.querySelector(".stock-type");
      alternate.append(display, el.querySelector(".keypad"));
      showWheels = StockWheels.bind(el, (index, value) => {
        if (accepted || Popups.top() !== handle) return;
        const values=entry.padEnd(length,"0").split("");
        values[index]=String(value);entry=values.join("");
        rejected=false;status.textContent="";AudioM.click();paint();
      });
    }
    const paint = () => {
      showWheels?.(entry);
      display.textContent = entry || "\u00A0";
      display.classList.remove("err", "ok");
    };

    function press(key) {
      if (accepted || Popups.top() !== handle) return;
      AudioM.click();
      if (key === "OK") {
        const missing = beforeSubmit?.();
        if (missing) {
          status.textContent = missing;
          return;
        }
        if (entry.length !== length) {
          status.textContent = `Enter all ${length} digits to try the lock.`;
          return;
        }
        if (entry !== code) {
          rejected = true;
          display.classList.add("err");
          status.textContent = "The code did not fit. Check the clues and try again.";
          AudioM.error();
          return;
        }
        accepted = true;
        rejected = false;
        display.classList.remove("err");
        display.classList.add("ok");
        status.textContent = "Code accepted.";
        AudioM.unlock();
        timer = setTimeout(() => {
          if (Popups.top() !== handle) {
            accepted = false;
            status.textContent = "Submit the code when you’re ready.";
            paint();
            return;
          }
          Popups.close(handle);
          onSolve();
        }, 450);
        return;
      }
      if (key === "C") entry = "";
      else if (key === "Backspace") entry = entry.slice(0, -1);
      else {
        if (rejected) entry = "";
        if (entry.length === length) {
          status.textContent = "The display is full. Submit or clear the digits.";
          return;
        }
        entry += key;
      }
      rejected = false;
      status.textContent = "";
      paint();
    }

    el.addEventListener("click", event => {
      const key = event.target.closest("[data-k]")?.dataset.k;
      if (key) press(key);
    });
    const handle = Popups.open({
      title, bodyEl: el, className: "puzzle-panel",
      ...Game.puzzleGuide({ title, hints }),
      onClose() { clearTimeout(timer); },
    });
    handle.panel.addEventListener("keydown", event => {
      if (Popups.top() !== handle || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const key = event.key;
      if (key === "Enter" && event.target === handle.panel) {
        event.preventDefault();
        press("OK");
      } else if (/^\d$/.test(key) || key === "Backspace" || key === "Delete") {
        event.preventDefault();
        handle.panel.focus({ preventScroll: true });
        press(key === "Delete" ? "C" : key);
      }
    });
  }

  /* The notebook opens when the photographs are placed in time order. */
  const symbols = ["sun", "star", "moon"];

  const instruments = { photoA: "A", photoB: "B", photoC: "C" };
  const adjustments = [{ id: "photoA", correction: 8 }, { id: "photoB", correction: 12 }, { id: "photoC", correction: -16 }];
  const instrument = photo => instruments[photo.id];
  const calibration = () => adjustments[(Number(State.get().counts?.code) || 0) % adjustments.length];
  function calibrationText() {
    const { id, correction } = calibration();
    const {office,sample}=StudyPhotoArt.comparisonReading(correction);
    const reading=minute=>Math.floor(minute/60)+":"+String(minute%60).padStart(2,"0");
    return `Same moment: office clock <strong data-study-office-time>${reading(office)}</strong>. Clock <strong data-study-compare-label>${instruments[id]}</strong> <strong data-study-compared-time>${reading(sample)}</strong>. The other two matched the office clock.`;
  }

  function studyStripOrder() {
    if (!State.flag("studyContactStrip") || State.flag("studyCalibrationRequired")) return null;
    const photos=PUZZLE_CONFIG.notebook.photos;
    const orders=[[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    const n=Math.abs(Math.trunc(Number(State.get().counts?.code)))||0;
    return orders[n%orders.length].map(i=>photos[i]);
  }

  function inspectStudyStrip() {
    const order=studyStripOrder();
    if(!order)return;
    writeClue("study_contact");
    const body=document.createElement("div");
    body.className="study-contact";
    body.innerHTML=`<svg viewBox="0 0 330 76" role="img" aria-label="Contact strip, left to right: ${order.map(photo=>photo.subject).join(", ")}">
      ${StudyPhotoArt.contactStrip(order.map(photo=>photo.id))}
    </svg>`;
    Popups.open({title:"THE CONTACT STRIP",bodyEl:body});
  }

  function inspectPhoto(id) {
    const photo = PUZZLE_CONFIG.notebook.photos.find(candidate => candidate.id === id);
    writeClue(id);
    const required = State.flag("studyCalibrationRequired") === true;
    const showSlip = required && id === "photoC";
    if(showSlip)State.setFlag("studyCalibrationRead");
    const body = document.createElement("div");
    const {id:bench,correction}=calibration();
    const mark=instrument(photo);
    body.className="study-print-card";
    if(studyStripOrder()){
      body.innerHTML=`<figure class="study-photo" aria-label="${photo.subject}, stamped with a ${photo.symbol}">
        ${StudyPhotoArt.markedPrint(id,photo.symbol)}</figure>`;
      Popups.open({title:"PHOTOGRAPH · "+photo.subject.toUpperCase(),bodyEl:body});
      return;
    }
    body.innerHTML = `<figure class="study-photo" aria-label="${photo.subject}">${StudyPhotoArt.print(id,photo.minute,photo.symbol,Settings.get("quality"),mark)}</figure>
      ${showSlip ? `<figure class="study-mount-note" aria-label="Two reference clocks at the same moment">${StudyPhotoArt.comparison(instruments[bench],correction)}</figure>` : ""}
      <details class="study-reading"><summary>Read the print</summary>
        <p>${required ? `Clock <strong>${mark}</strong> reads` : "The clock reads"} <strong>${timeLabel(photo.minute)}</strong>. The stamp is a <strong>${photo.symbol}</strong>.</p>
        ${showSlip ? `<p data-study-calibration>${calibrationText()}</p>` : ""}
      </details>`;
    Popups.open({ title: "PHOTOGRAPH · " + photo.subject.toUpperCase(), bodyEl: body });
  }

  function notebookDial() {
    const idx = [0, 0, 0];
    const required = State.flag("studyCalibrationRequired") === true;
    const offset = required ? calibration() : null;
    const actualMinute = photo => photo.minute + (offset?.id === photo.id ? offset.correction : 0);
    const contact=studyStripOrder();
    const expected = (contact||[...PUZZLE_CONFIG.notebook.photos].sort((a, b) => actualMinute(a) - actualMinute(b))).map(photo => photo.symbol);
    const el = document.createElement("div");
    el.innerHTML = `
      <p class="puzzle-prompt">${contact ? "<em>Follow the film strip.</em>" : `Three brass dials. Beneath them, engraved in tiny letters:<br><em>“as the evening passed${required ? " by the office clock" : ""}”</em>`}</p>
      <div class="dials">
        ${idx.map((_, i) => `<div class="dial">
          <button type="button" data-d="${i}" data-dir="-1" aria-label="Previous symbol on dial ${i + 1}">${StudyPhotoArt.chevron(true)}</button>
          <div class="face" id="face${i}" aria-live="polite"></div>
          <button type="button" data-d="${i}" data-dir="1" aria-label="Next symbol on dial ${i + 1}">${StudyPhotoArt.chevron(false)}</button>
        </div>`).join("")}
      </div>
      <button type="button" class="btn small primary puzzle-submit" id="tryOpen">Try the clasp</button>
      ${enteredStatus}`;
    const status = el.querySelector("[role=status]");
    function show(i) {
      const symbol = symbols[idx[i]];
      el.querySelector("#face" + i).innerHTML = `${StudyPhotoArt.stamp(symbol)}<small>${symbol}</small>`;
    }
    idx.forEach((_, i) => show(i));
    el.addEventListener("click", event => {
      if (Popups.top() !== handle) return;
      const control = event.target.closest("[data-d]");
      if (control) {
        const i = Number(control.dataset.d);
        idx[i] = (idx[i] + Number(control.dataset.dir) + symbols.length) % symbols.length;
        status.textContent = "";
        show(i);
        AudioM.click();
      }
      if (event.target.id === "tryOpen") {
        if (required && PUZZLE_CONFIG.notebook.photos.some(photo => !State.flag("clue_" + photo.id))) {
          status.textContent = "The clasp has three stamp beds. Check all three photographs before filing an order.";
          return;
        }
        if (required && !State.flag("studyCalibrationRead")) {
          status.textContent = "These are local clock readings. The staircase print still has its mounting slip.";
          return;
        }
        if (idx.every((index, i) => symbols[index] === expected[i])) {
          AudioM.unlock();
          Popups.close(handle);
          Game.notebookOpened();
        } else {
          AudioM.error();
          status.textContent = contact ? "The clasp holds. Match each frame to its stamp." : required ? "The clasp holds. Compare the corrected times, not the three clock faces alone."
            : "The clasp holds. Order the stamps by the time on each photograph.";
        }
      }
    });
    const title = "THE RED NOTEBOOK";
    const handle = Popups.open({
      title, bodyEl: el, className: "puzzle-panel", ...Game.puzzleGuide({ title, hints: contact ? [
        "The contact strip is mounted below the three photographs.",
        "Find the wall photograph that matches each frame on the strip.",
        "Set the dials to the matching stamps, reading the strip left to right.",
      ] : required ? [
        "Each photograph has a clock label and stamp. One clock disagrees with the office minute hand.",
        "On the staircase photograph, inspect the strip tucked against the mount.",
        "Add to a slow clock or subtract from a fast one. Put the stamps in order of the corrected times.",
      ] : HINTS.open_notebook }),
    });
  }

  function knocks({ title, prompt, onSolve }) {
    const seq = [];
    let timer;
    const el = document.createElement("div");
    el.innerHTML = `
      <p class="puzzle-prompt">${prompt}</p>
      <div class="knock-seq" aria-hidden="true"></div>
      <div class="knock-row">
        <button type="button" class="knock-btn" data-t="short">Short knock</button>
        <button type="button" class="knock-btn" data-t="long">Long knock</button>
      </div>
      <button type="button" class="btn small puzzle-submit" data-reset-knocks disabled>Clear knocks</button>
      ${enteredStatus}`;
    const status = el.querySelector("[role=status]");
    const drawing = el.querySelector(".knock-seq");
    const clear = el.querySelector("[data-reset-knocks]");
    function paint(text) {
      drawing.innerHTML = pattern.map((_, index) => `<span>${seq[index] ? beatMark(seq[index]) : "·"}</span>`).join("");
      status.textContent = text;
      clear.disabled = !seq.length;
    }
    paint("Three knocks make an attempt.");
    el.addEventListener("click", event => {
      if (Popups.top() !== handle) return;
      const button = event.target.closest("button");
      if (!button) return;
      if (button === clear) {
        clearTimeout(timer);
        seq.length = 0;
        paint("Three knocks make an attempt.");
        el.querySelector("[data-t=short]").focus();
        return;
      }
      const beat = button.dataset.t;
      if (!beat || seq.length === pattern.length) return;
      seq.push(beat);
      playBeat(beat);
      paint(seq.join(", "));
      if (seq.length < pattern.length) return;
      timer = setTimeout(() => {
        if (Popups.top() === handle && pattern.every((step, i) => step === seq[i])) {
          AudioM.unlock();
          Popups.close(handle);
          onSolve();
          return;
        }
        const message = Popups.top() === handle
          ? "That rhythm did not fit. Check the return signal on the Study tape."
          : "Enter the rhythm again when you’re ready.";
        if (Popups.top() === handle) AudioM.error();
        seq.length = 0;
        paint(message);
      }, 350);
    });
    const handle = Popups.open({
      title, bodyEl: el, className: "puzzle-panel", ...Game.puzzleGuide({ title, hints: HINTS.final_door }),
      onClose() { clearTimeout(timer); },
    });
  }

  function knockDoor() {
    knocks({
      title: "THE SEALED DOOR",
      prompt: "A brass knocker on a steel door. Scratched beside it: <em>“use the return signal.”</em>",
      onSolve: Game.finalDoorOpened,
    });
  }

  function tape() {
    State.setFlag("tapePlayed");
    const el = document.createElement("div");
    el.innerHTML = `
      <p>The reels turn. Static, then the survey report:</p>
      <p><em>“Four checks complete. Property vacant. Keep the test stamp clear of the address.”</em></p>
      <p>The return signal plays on the door.</p>
      <div class="knock-seq" aria-hidden="true">${pattern.map(step => `<span>${beatMark(step)}</span>`).join("")}</div>
      <p class="puzzle-prompt" data-tape-knocks>${pattern.join(", ")}</p>
      <p>The reel label reads <strong>TAPE 04 · ${tapeTime}</strong>.</p>
      <button type="button" class="btn small puzzle-submit">Replay return signal</button>`;
    let timers = [];
    function replay() {
      timers.forEach(clearTimeout);
      AudioM.tapeStart();
      timers = pattern.map((beat, i) => setTimeout(() => {
        if (Popups.top() === handle) playBeat(beat);
      }, 700 + i * 480));
    }
    const handle = Popups.open({
      title: "THE TAPE RECORDER", bodyEl: el, className: "puzzle-panel", onClose() { timers.forEach(clearTimeout); },
    });
    el.querySelector("button").addEventListener("click", replay);
    replay();
  }

  function paperPopup(title, html) {
    return Popups.open({ title, bodyHTML: html });
  }

  return { keypad, notebookDial, knockDoor, knocks, tape, inspectPhoto, studyStripOrder, inspectStudyStrip, writeClue, countClue, studyKeyAvailable, journal, paperPopup };
})();

/* =====================================================================
   HOUSE TRICKS: the house acts on rooms as the player enters them.
   Small tamperings escalate in count (one, three, four... seventeen),
   a false copy of the kitchen can appear, and one room can be deleted
   from the architecture and knocked back into existence.
   All randomness is disabled when window.__QA__ is set.
===================================================================== */
const HouseTricks = (() => {
  let falseTimer = null;
  const QA = () => (typeof window !== "undefined" && !!window.__QA__);

  function trickLine(what, tc) {
    const countLine =
      tc === 1 ? "That is the first time this house has done something while I watched. I am counting now."
      : tc === 17 ? "Seventeen. Seventeen times it has moved something the moment I walked in. It was counting too. Of course it was counting."
      : tc < 5 ? `That is ${numword(tc)} times now. I am keeping count.`
      : tc < 10 ? `${capword(tc)} times. It is not hiding anymore.`
      : `${capword(tc)}. The number is climbing toward something.`;
    Dialogue.say([what, countLine]);
  }

  function tamper(room) {
    const tc = (State.flag("trickCount") || 0) + 1;
    if (room === "kitchen" && !State.flag("tapOn")) {
      State.setFlag("tapOn", true); State.setFlag("tapHouseOff", false);
      State.setFlag("tapOverflow", false); State.setFlag("wetFloor", false);
      State.setFlag("tapFloodFast", false); State.setFlag("tapDrained", false);
      State.setFlag("tapMoist", false); State.setFlag("tapCatchup", false);
      armTapTimers(); AudioM.tapSqueak(); Rooms.render();
      State.setFlag("trickCount", tc); State.addAware(2);
      trickLine("The tap is running. It was off when I left this room. I have not touched it.", tc);
      return true;
    }
    if (room === "kitchen" && !State.flag("fridgeOpen")) {
      State.setFlag("fridgeOpen", true); RoomArt.trigger("fridge"); AudioM.open(); Rooms.render();
      State.setFlag("trickCount", tc); State.addAware(2);
      trickLine("The fridge is standing open. The light is on and the cold is pouring out like it was waiting for me.", tc);
      return true;
    }
    if (room === "landing" && !State.flag("closetOpen")) {
      State.setFlag("closetOpen", true); RoomArt.trigger("landing-closet"); AudioM.creakDoor(); Rooms.render();
      State.setFlag("trickCount", tc); State.addAware(2);
      trickLine("The linen closet is open. I closed that door. I remember the click.", tc);
      return true;
    }
    if (room === "hallway" && State.flag("hallLampOn") === true) {
      State.setFlag("hallLampOn", false); AudioM.flicker(); Rooms.render();
      State.setFlag("trickCount", tc); State.addAware(2);
      trickLine("The lamp went out the second I stepped in. Not a flicker. A choice.", tc);
      return true;
    }
    if (room === "diningroom" && !State.flag("roomDeleted_child") && !State.flag("smallChairMoved")) {
      State.setFlag("smallChairMoved", true); AudioM.creakDoor(); Rooms.render();
      State.setFlag("trickCount", tc); State.addAware(2);
      trickLine("The small chair is at the head of the table now. It was at the side beside the tin stand. The other settings have stayed put.", tc);
      return true;
    }
    if (room === "childroom") {
      AudioM.whisperTone();
      State.setFlag("trickCount", tc); State.addAware(2);
      trickLine("The music box turned, once. A single note, then it thought better of it.", tc);
      return true;
    }
    return false;
  }

  function startFalseKitchen() {
    State.setFlag("falseKitchen", true);
    State.setFlag("lastFalseK", Date.now());
    State.addAware(2);
    Rooms.render();
    AudioM.riser(11);
    Dialogue.say([
      "Something is wrong in here. The moon has gone from the window, and the clock has changed its mind about the time.",
      "There is a third chair at the table. This is not my kitchen. It is a copy, and not a careful one.",
    ]);
    clearTimeout(falseTimer);
    falseTimer = setTimeout(() => {
      if (!State.flag("falseKitchen")) return;
      State.setFlag("falseKitchen", false);
      State.addAware(5);
      AudioM.dread();
      Rooms.goto("hallway", [
        "The room came apart at the corners, quietly, like a set being struck.",
        "I am in the hallway. My heart is somewhere back in that copy of a kitchen.",
        "I have to look before I trust a room now. The clock. The window. The chairs.",
      ]);
    }, 12000);
  }

  function onEnter(room) {
    if (ReturnDelivery.active()) return;
    /* the satchel is the house's pocket: paper stored in it gets eaten */
    if (State.bagList().includes("notePage") && !State.flag("pageEaten")) {
      const n = (State.flag("bagRooms") || 0) + 1;
      State.setFlag("bagRooms", n);
      if (n >= 2) {
        State.removeItem("notePage");
        State.setFlag("pageEaten", true);
        State.setFlag("prevObj", State.get().objective);
        State.setObjective("page_gone");
        AudioM.whisperTone();
        State.addAware(3);
        Dialogue.say([
          "The satchel just got lighter. By exactly one page.",
          "I did not open it. Nothing fell out. The weight simply left, between one room and the next.",
          "Never let it hold the paper. The page told me that, and I posted it straight into the house's own pocket.",
          "I read it. I still have the words. I need a pen, and something blank to put them on.",
        ]);
        return;
      }
    }
    /* leaving a false kitchen early is the correct move */
    if (room !== "kitchen" && State.flag("falseKitchen")) {
      clearTimeout(falseTimer);
      State.setFlag("falseKitchen", false);
    }
    /* the house shut the tap off while the player was elsewhere */
    if (room === "kitchen" && State.flag("tapCatchup")) {
      State.setFlag("tapCatchup", false);
      State.addAware(3);
      Dialogue.say("The tap is off. I left it running — the house turned it, gently, while I was gone.");
      return;
    }
    /* the house put the stove out while the player was elsewhere */
    if (room === "kitchen" && State.flag("stoveCatchup")) {
      State.setFlag("stoveCatchup", false);
      State.addAware(2);
      Dialogue.say([
        "The stove is cold. I left it burning. The knob is back at off, and the kitchen holds no warmth.",
        "The house turned it off the moment I was not looking. It does not like fires left unattended.",
      ]);
      return;
    }
    /* the house shut the closet while the player was elsewhere */
    if (room === "landing" && State.flag("closetAutoClosed")) {
      State.setFlag("closetAutoClosed", false);
      State.addAware(2);
      Dialogue.say([
        "The linen closet is shut. I left it open. The house closed it while I was gone, like a host straightening a room I should not have been in.",
      ]);
      return;
    }
    /* a false kitchen may be waiting */
    if (room === "kitchen" && State.flag("act2") && !State.flag("falseKitchen") && !QA()) {
      const last = State.flag("lastFalseK") || 0;
      if (Date.now() - last > 180000 && Math.random() < 0.18) {
        startFalseKitchen();
        return;
      }
    }
    /* small tamperings, more often as the house grows aware */
    if (State.flag("act2") && !QA()) {
      const p = Math.min(0.35, 0.08 + State.aware() / 150);
      if (Math.random() < p) tamper(room);
    }
  }

  function resetTimers() {
    clearTimeout(falseTimer);
    MirrorReturn.stop();
    clearTapTimers();
    disarmStoveTimer();
    disarmClosetTimer();
  }
  function resumeTimers() {
    resetTimers();
    if (State.flag("mirrorShattered")) MirrorReturn.start();
    if (State.flag("tapOn")) armTapTimers();
    else if (State.flag("wetFloor") || State.flag("tapMoist")) armEvapTimers();
    if (State.flag("stoveOn")) armStoveTimer();
    if (State.flag("closetOpen")) armClosetTimer();
  }
  return { onEnter, resetTimers, resumeTimers };
})();

/* ---------------- room hotspot actions ---------------- */
/* ---------- shared horror helpers ---------- */
let tapT0 = null, tapT1 = null, tapT2 = null, tapT2b = null, tapT3 = null, tapT3b = null, tapT4 = null, tapT5 = null;
let stoveT = null, closetT = null;

const NUMWORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
function numword(n) { return NUMWORDS[n] || String(n); }
function capword(n) { const w = numword(n); return w.charAt(0).toUpperCase() + w.slice(1); }

function clearTapTimers() {
  clearTimeout(tapT0); clearTimeout(tapT1); clearTimeout(tapT2); clearTimeout(tapT2b);
  clearTimeout(tapT3); clearTimeout(tapT3b); clearTimeout(tapT4); clearTimeout(tapT5);
}
function disarmTapTimers() { clearTapTimers(); }

/* The flood, on the house's clock. Dialogue budget for the whole scene:
   max 3 lines across the flowing + house-off beats, plus one small line
   when the sink drains. Everything after that is visual only.
   ~26s   the sink backs up and drips over the edge (slow drips) — 1 short line
   ~52s   the house turns the tap off; water reaches the floor, spreads SLOW — 2 lines
   ~62s   the spread turns FAST (slow, then fast)
   ~72s   the spread settles to a slow crawl
   ~84s   the sink starts to drain; the water level holds, then sinks — 1 small line
   ~90s   the dripping stops, the floor keeps its water (silent)
   ~150s  the water evaporates, leaving a light stain (silent)
   ~165s  the stain is gone */
function armTapTimers() {
  clearTapTimers();
  const inKitchen = () => State.get().room === "kitchen";
  tapT0 = setTimeout(() => {
    if (!State.flag("tapOn")) return;
    State.setFlag("tapOverflow");
    if (inKitchen()) {
      Rooms.render();
      Dialogue.say(Dialogue.pick("tapLeak", [
        "It's not draining. It's coming over the edge.",
        "The sink's full — and it's spilling over.",
      ]));
    }
  }, 26000);
  tapT1 = setTimeout(() => {
    if (!State.flag("tapOn")) return;
    State.setFlag("tapHouseOff");
    State.setFlag("tapOn", false);
    State.setFlag("wetFloor");
    State.setFlag("tapFloodFast", false); // slow first; the fast surge comes next
    State.addAware(5);
    if (inKitchen()) {
      AudioM.tapSqueak();
      AudioM.dread();
      Rooms.render();
      Dialogue.say([
        "The handle just turned itself. The house shut the water off.",
        "But the sink's still full — and it's spreading across the floor.",
      ]);
    } else {
      State.setFlag("tapCatchup", true);
    }
  }, 52000);
  tapT2 = setTimeout(() => {
    if (!State.flag("wetFloor")) return;
    State.setFlag("tapFloodFast", true); // slow, then fast
    if (inKitchen()) Rooms.render();
  }, 62000);
  tapT2b = setTimeout(() => {
    if (!State.flag("wetFloor")) return;
    State.setFlag("tapFloodFast", false); // the surge settles to a slow crawl
    if (inKitchen()) Rooms.render();
  }, 72000);
  tapT3 = setTimeout(() => {
    if (!State.flag("wetFloor")) return;
    // keep tapOverflow true: the sink visibly holds, then sinks, before the
    // drips stop at tapT3b. tapDrained + tapOverflow together means "draining".
    State.setFlag("tapDrained");
    if (inKitchen()) {
      Rooms.render();
      Dialogue.say(Dialogue.pick("tapDrained", [
        "Sink's emptying. The floor keeps its water.",
        "There it goes — down the drain. The floor isn't going anywhere.",
      ]));
    }
  }, 84000);
  tapT3b = setTimeout(() => {
    if (!State.flag("tapDrained")) return;
    State.setFlag("tapOverflow", false); // drips stop; the floor keeps its water
    if (inKitchen()) Rooms.render();
  }, 90000);
  tapT4 = setTimeout(() => {
    if (!State.flag("wetFloor")) return;
    State.setFlag("wetFloor", false);
    State.setFlag("tapMoist");
    if (inKitchen()) Rooms.render(); // silent: the pale boards are the line
  }, 150000);
  tapT5 = setTimeout(() => {
    if (!State.flag("tapMoist")) return;
    State.setFlag("tapMoist", false);
    if (inKitchen()) Rooms.render();
  }, 165000);
}

/* if the player shuts the tap early but water is already on the floor, it still dries */
function armEvapTimers() {
  clearTimeout(tapT4); clearTimeout(tapT5);
  tapT4 = setTimeout(() => {
    if (!State.flag("wetFloor")) return;
    State.setFlag("wetFloor", false);
    State.setFlag("tapMoist");
    if (State.get().room === "kitchen") {
      Rooms.render();
      Dialogue.say("The floor's dry. Just pale boards where the water lay.");
    }
  }, 110000);
  tapT5 = setTimeout(() => {
    if (!State.flag("tapMoist")) return;
    State.setFlag("tapMoist", false);
    if (State.get().room === "kitchen") Rooms.render();
  }, 125000);
}

/* the house does not like the stove left burning */
function armStoveTimer() {
  clearTimeout(stoveT);
  stoveT = setTimeout(() => {
    if (!State.flag("stoveOn")) return;
    State.setFlag("stoveOn", false);
    State.setFlag("stoveHouseOff");
    State.addAware(2);
    if (State.get().room === "kitchen") {
      AudioM.close();
      Rooms.render();
      Dialogue.say([
        "The burner just went out. The knob turned itself back to off, one soft click, and the little flames dropped away.",
        "The house does not leave things burning. I should not take that personally.",
      ]);
    } else {
      State.setFlag("stoveCatchup", true);
    }
  }, 40000);
}
function disarmStoveTimer() { clearTimeout(stoveT); }

/* the house is live: leave the linen closet open and it will quietly shut it */
function armClosetTimer() {
  clearTimeout(closetT);
  closetT = setTimeout(() => {
    if (!State.flag("closetOpen")) return;
    State.setFlag("closetOpen", false);
    State.setFlag("closetAutoClosed", true);
    State.addAware(2);
    if (State.get().room === "landing") {
      State.setFlag("closetAutoClosed", false);
      RoomArt.trigger("landing-closet");
      AudioM.woodCatch(Settings.get("reducedMotion") ? 0 : .35);
      Rooms.render();
      Dialogue.say([
        "The closet door just closed by itself. Gently. With a click I felt in my teeth.",
        "I left it open. The house does not like its cupboards left ajar. Noted. Deeply noted.",
      ]);
    }
  }, 45000);
}
function disarmClosetTimer() { clearTimeout(closetT); }

/* the house notices the player noticing seventeen */
function seventeenSense() {
  const n = State.bumpClick("seventeen");
  if (n === 7) { AudioM.whisperTone(); Dialogue.say(['From somewhere below, in no voice at all: "You keep looking for seventeen."']); State.addAware(6); }
  else if (n === 12) { AudioM.whisperTone(); Dialogue.say(['"You taught me to count."']); State.addAware(6); }
}

/* The spare room repeats a recorded inspection. */
function maybeFakeRealization() {
  if (State.flag("fakeReal")) return;
  if (State.flag("sawCBed") && State.flag("sawCBooks") && State.flag("sawCDrawings")) {
    State.setFlag("fakeReal");
    State.addAware(8);
    AudioM.dread();
    Dialogue.say([
      "Fresh bed, blank manuals, and plans with no scale changes. Each detail was checked on paper.",
      "The room is a duplicate of an inspection, down to what was left on the shelf.",
      "The form said vacant. The copy has no reason to add an occupant.",
    ]);
  }
}

const RoomActions = {

  /* ============ PORCH ============ */
  porch: {
    "court-porch"() { UnderpaintRoom.fromPorch(); },
    "sluice-porch"() { SluiceEscape.enter("porch"); },
    "lantern-out": LanternCut.enter,
    "rain-bench-side": RainBench.enter,
    "signal-entry": WaitingRoom.actions["signal-entry"],
    note() {
      Puzzles.writeClue("porch");
      Puzzles.paperPopup("PROPERTY OFFICE · FIELD REQUEST", `
        <p>Recover the red notebook from the Study.</p>
        <p class="small-note">A note copied from the old route card reads, “The key is where the light doesn't reach.”</p>
        ${SurveyDelivery.retainerPending() ? '<p class="small-note">Check the route card under the doormat before you lift the pot. Its carbon receipt identifies the release for the key.</p>' : ""}`);
    },
    door() {
      if (State.flag("entered")) {
        Rooms.goto("hallway");
        return;
      }
      if (SurveyDelivery.retainerPending()) {
        if (Survey.guard("delivery")) Dialogue.say("The route card is filed. The front-door key is still held under the pot beyond the lamp.");
        return;
      }
      if (State.hasItem("houseKey")) {
        if (State.flag("surveyGate") === "delivery") State.setFlag("surveyGate",false);
        State.setFlag("entered");
        State.removeItem("houseKey");
        AudioM.creakDoor();
        State.setObjective("find_study");
        Rooms.goto("hallway", [
          "The door opens before I finish turning the key. As if it was pulled.",
          "Eleven years empty. Then why is there no dust in the air?",
        ], "Inside House 17. The house has begun its evening.");
      } else {
        Dialogue.say(Dialogue.pick("porch_door", [
          "Locked. The note said the key is “where the light doesn't reach.”",
          "Still locked. The porch light only reaches so far…",
          "I could force it. I won't. Something about this house rewards politeness.",
          "Locked. The light falls on two of the flowerpots. Not the third.",
        ]));
      }
    },
    pot0() {
      Dialogue.say(Dialogue.pick("pot0", [
        "The soil is warm from the lamp. Nothing underneath.",
        "Just a pot in the light. The note said the key hides from light.",
        "Nothing. This pot has been sitting in the lamplight all night.",
      ]));
    },
    pot1() {
      const touched=State.flag("porch-pot1-turned")===true;
      State.setFlag("porch-pot1-turned",!touched);
      Rooms.render();
      Dialogue.say(touched?"I straighten the stem. It dries to the shape I leave it in."
        :"The flowers feel like paper. I brush the stem; it stays bent. Warm soil, no key.");
    },
    pot2() {
      if (State.hasItem("houseKey") || State.flag("entered")) {
        Dialogue.say("Just the pot, tipped where I left it.");
        return;
      }
      if (SurveyDelivery.retainerPending()) {
        if (Survey.guard("delivery")) SurveyDelivery.openRetainer();
        return;
      }
      State.addItem("houseKey");
      AudioM.pickup();
      State.setCheckpoint("The house key. Cold. The door has one use in mind.");
      Dialogue.say([
        "This pot sits in the dark, out of the lamp's reach. And underneath…",
        "A house key. Cold. Colder than the night is.",
      ]);
      Rooms.render();
    },
    mat() {
      if (ReturnDelivery.active()) { ReturnDelivery.openCard(); return; }
      const first = State.foundSecret("drawing");
      if (first) AudioM.discover();
      if (Survey.enabled() && (State.flag("entered") || State.flag("porchRetainerRequired")) && Survey.work("route")) return;
      if (Survey.enabled() && !State.flag("entered") && !State.flag("porchRetainerRequired")) {
        Puzzles.paperPopup("UNDER THE DOORMAT", '<p>A note, folded round a dry patch of braid: <em>I left the key where the lamp doesn’t reach.</em></p>');
        return;
      }
      if (first) {
        Puzzles.paperPopup("UNDER THE DOORMAT", `
          <p>A carbon slip folded under the braid. The street plan jumps from <b>16</b> to <b>18</b>, but somebody drew the outline of a house in the gap.</p>
          <p class="dim">Four inspection stamps, and a blank box labelled <em>test impression</em>.</p>`);
      } else {
        Dialogue.say("A square of clean tile where the survey slip was.");
      }
    },
    "post-send"() { Undelivered.act("send"); },
    returngate16() { ReturnDelivery.inspectGate(16); },
    returngate18() { ReturnDelivery.inspectGate(18); },
    "carrier-scale"() { StreetCarrier.cycle(); },
    "carrier-west"() { StreetCarrier.west(); },
    "carrier-east"() { StreetCarrier.east(); },
    "carrier-pin"() { StreetCarrier.pin(); },
    plight() {
      Dialogue.say(Dialogue.pick("plight", [
        "The porch light hums. It draws a neat circle of light, and leaves the rest alone.",
        "Moths should be circling it. There are no moths.",
        "It flickers, but never fully dies. Like it's making a point.",
      ]));
    },
    plate() {
      Dialogue.say(Dialogue.pick("plate", [
        "Seventeen. The brass is polished. Someone still cares about this one detail.",
        "The brass 17 sits between gates 16 and 18. I can see exactly where the office plan skipped this house.",
      ]));
    },
    win() {
      Dialogue.say(Dialogue.pick("porchwin", [
        "A faint light upstairs. It could be a reflection. It could be.",
        "The upstairs window glows, very slightly. The house is supposed to be empty.",
        "The light in that window just moved. Or I blinked. One of the two.",
      ]));
    },
  },

  /* ============ HALLWAY ============ */
  hallway: {
    "post-turn"() { Undelivered.act("turn"); },
    "post-tray"() { Undelivered.act("tray"); },
    "post-receive"() { Undelivered.act("receive"); },
    "cage-shortcut"() { DispatchCage.enter(); },
    "intake-tag"() { ReferenceReplay.inspect("hallway"); },
    gokitchen() { Rooms.goto("kitchen", State.flag("visitedKitchen") ? null : ["The kitchen. Someone was interrupted here. Years ago, or minutes ago."]); State.setFlag("visitedKitchen"); },
    photo() {
      if (Investigation.inspect("hallway", "photo")) return;
      Puzzles.paperPopup("THE INSPECTION PLATE", State.flag("act2") ? `
        <p>Four stamps sit squarely in the mat. A fifth touches the edge.</p>
        <p class="dim">It has the same date. The ink bleeds under the glass instead of into the paper.</p>` : `
        <p>A survey plate, numbered 17. The four inspection stamps are dry and square to the line underneath them.</p>
        <p class="dim">There is a fifth box, half hidden under the mat. It is empty.</p>`);
    },
    "brass-shoe"() { BrassReaderPuzzle.take("shoe"); },
    gclock() {
      Puzzles.writeClue("gclock");
      BrassReaderPuzzle.clockSeen();
      if (DoorBackplate.pending() && Investigation.ready()) Game.refreshHUD();
      seventeenSense();
      const n = State.bumpClick("gclock");
      if (n >= 2 && State.foundSecret("gclock")) {
        AudioM.discover();
        Puzzles.paperPopup("THE GRANDFATHER CLOCK", `
          <p>Stopped at <b>8:17</b>. But the pendulum is still swinging, patient as breathing.</p>
          <p>The hands do not move. The pendulum does. One of them is lying.</p>
          <p>Inside the case, an engraving in the wood:</p>
          <p style="font-style:italic;text-align:center;margin-top:6px">“for the evenings we keep”</p>`);
      } else {
        Dialogue.say(Dialogue.pick("gclock_d", [
          "Stopped at 8:17. Not broken, stopped. There's a difference, and this clock knows it.",
          "The pendulum swings. The hands don't move. What exactly is it keeping time for?",
          "8:17. I have a feeling I'll be seeing that time again.",
          "Tick. Tick. The sound is right. The time never changes. The mechanism is a heartbeat, not a clock.",
        ]));
      }
    },
    mirror() {
      if (typeof Mirror !== "undefined" && Mirror.tap) { Mirror.tap(); return; }
      Dialogue.say("The mirror is dark. It keeps whatever it reflects.");
    },
    udoor() {
      if (State.flag("basementUnlocked")) { Rooms.goto("basement"); return; }
      if (State.hasItem("ironKey")) {
        State.setFlag("basementUnlocked");
        State.removeItem("ironKey");
        AudioM.creakDoor();
        State.setObjective("basement");
        Rooms.goto("basement", "The iron key releases the hatch. The breaker is dark at the bottom of the stairs.");
        return;
      }
      Dialogue.say(State.flag("act2") ? "The hatch has a keyhole now. It definitely didn't have one before." :
        Dialogue.pick("udoor1", [
          "A rectangle in the floorboards near the stairs. Hinges on one side, a ring on the other. No keyhole.",
          "A hatch, lying flat in the floor. I pull the ring. It holds like it's nailed from underneath.",
          "The boards around it are worn pale. People stepped around this hatch for years. Never on it.",
        ]));
    },
    goup() {
      const first = !State.flag("visitedUp");
      State.setFlag("visitedUp");
      Rooms.goto("landing", first ? [
        "The stairs complain in order, like keys on an instrument.",
        "An upstairs corridor. More house than the outside of the house has room for.",
      ] : null);
    },
    rack() {
      if (DeadFeed.inspect("manual")) return;
      Dialogue.say(Dialogue.pick("rack", [
        "One survey coat. The cuff still has red chalk on it.",
        "The coat is dry. It rained this evening. Fine. It's been inside for eleven years. Obviously.",
        "There are four hooks and one coat. The other three hooks are worn shiny.",
      ]));
    },
    leave() {
      if (State.flag("fullSurvey") === true && State.flag("entered") && !State.flag("act2") && !ReturnDelivery.active()) {
        // The enclosed porch is still part of the early investigation.
        AudioM.creakDoor();
        Rooms.goto("porch");
        return;
      }
      if (ReturnDelivery.active()) {
        AudioM.creakDoor();
        Rooms.goto("porch", "The rain is thinner. By the original route card, a new envelope has landed with the wrong number on it.");
        return;
      }
      if (State.flag("act2")) {
        Dialogue.say(Dialogue.pick("leave2", [
          "I could leave right now. But I'd be leaving with the wrong half of the story.",
          "The front door is right there. The rest of me is already down those basement stairs.",
          "Not yet. It has started copying this visit. Better to finish this.",
        ]));
      } else {
        Dialogue.say(Dialogue.pick("leave1", [
          "One notebook. Then I never see this street again. That was the deal I made with myself.",
          "Leave without the notebook? The office sent an advance. The printed address was left blank.",
          "Not without the notebook.",
        ]));
      }
    },
    hlamp() {
      const on = State.flag("hallLampOn") === true;
      State.setFlag("hallLampOn", !on);
      if (on) AudioM.close(); else AudioM.open();
      Rooms.render();
    },
  },

  /* ============ KITCHEN ============ */
  kitchen: {
    "stock-entry": WashReceipt.enter,
    "intake-tag"() { ReferenceReplay.inspect("kitchen"); },
    scale() { Survey.work("scale"); },
    goback() {
      const wasFalse = State.flag("falseKitchen");
      Rooms.goto("hallway", wasFalse ? [
        "Out. The real hallway. When I glanced back, the kitchen light was already the wrong color.",
        "I am not going back in there until it is mine again.",
      ] : null);
    },
    godining() {
      const archive = State.flag("roomDeleted_child");
      let msg = null;
      if (archive && !State.flag("sawArchive")) {
        State.setFlag("sawArchive");
        msg = [
          "The dining room is gone.",
          "The room is still here. The dining room is not. The table, the chairs, the cake, all of it, replaced by shelves of labeled boxes.",
          "The house did not delete that other room upstairs. It filed it. In here.",
        ];
      } else if (!State.flag("visitedDining")) {
        msg = [
          "A long table set for dinner. The floor is dusty, but the plates are clean.",
          "Four china settings and a low tin stand at the fifth place.",
        ];
      }
      State.setFlag("visitedDining");
      Rooms.goto("diningroom", msg);
    },
    list() {
      if (!State.flag("falseKitchen") || !State.flag("lockboxEvidenceRequired")) State.setFlag("sawList");
      Puzzles.paperPopup("THE SHOPPING LIST", `
        <ol class="shopping-list">${PUZZLE_CONFIG.lockbox.order.map(item => `<li>${item}</li>`).join("")}</ol>
        ${WashReceipt.required() ? "" : '<p class="dim">Count them in this order.</p>'}`);
    },
    fridge() {
      RoomArt.trigger("fridge");
      if (!State.flag("fridgeOpen")) {
        State.setFlag("fridgeOpen");
        AudioM.woodCatch();
        if ((State.flag("lockboxEvidenceRequired") || WashReceipt.enabled())
          && !State.flag("falseKitchen") && !State.flag("lockboxOpen") && !State.flag("clue_milk")) {
          Puzzles.countClue("milk");
          const count = State.get().counts?.milk ?? 3;
          Dialogue.say(`The fridge light comes on. ${capword(count)} bottles of milk stand in one row on the shelf.`);
        } else {
          Dialogue.say(Dialogue.pick("fridgeO", [
            "The door swings open. The light comes on. Cold air, and food that should be eleven years gone.",
            "Open. The fridge light works. Everything in this house works. That is the problem.",
          ]));
        }
      } else {
        State.setFlag("fridgeOpen", false);
        AudioM.woodCatch(Settings.get("reducedMotion") ? 0 : .35);
        Dialogue.say(Dialogue.pick("fridgeC", [
          "I push the door shut. The hum settles.",
          "Closed. The kitchen feels a degree warmer already.",
        ]));
      }
      Rooms.render();
    },
    milk() {
      const C = State.get().counts || { milk: 3 };
      if (State.flag("act2") && State.flag("lockboxOpen")) {
        const left = C.milk - 1;
        Dialogue.say(Dialogue.pick("milk2", [
          `${capword(left)} bottles. There were ${numword(C.milk)}. The gap between them is exactly bottle shaped.`,
          `I counted ${numword(C.milk)} when counting mattered. Now that it doesn't, there are ${numword(left)}.`,
          `${capword(left)}. I am not counting again. The fridge knows what it did.`,
        ]));
        State.addAware(2);
        return;
      }
      Puzzles.countClue("milk");
      Dialogue.say(Dialogue.pick("milk", [
        `${capword(C.milk)} bottles of milk, standing in a neat row on the shelf. Fresh. I am not smelling them to check.`,
        `${capword(C.milk)} milk bottles. ${capword(C.milk)}.`,
        `Milk, ${numword(C.milk)} bottles, cold and impossibly fresh. ${capword(C.milk)}.`,
      ]));
    },
    stove() {
      if (!State.flag("stoveOn")) {
        State.setFlag("stoveOn");
        State.setFlag("stoveHouseOff", false);
        State.setFlag("stoveCatchup", false);
        AudioM.ignite();
        armStoveTimer();
        Dialogue.say(Dialogue.pick("stoveO", [
          "I turn the knob. The burner catches with a soft pop, and a ring of small flames wraps the kettle.",
          "The gas still works. A crown of little flames, steady and blue at the root. The kettle remembers its job.",
        ]));
      } else {
        State.setFlag("stoveOn", false);
        disarmStoveTimer();
        AudioM.close();
        Dialogue.say(Dialogue.pick("stoveC", [
          "Off. The flames shrink and vanish. The kettle ticks as it cools.",
          "I turn it off. The kitchen holds the warmth for a moment, then lets it go.",
        ]));
      }
      Rooms.render();
    },
    tap() {
      if (!State.flag("tapOn")) {
        State.setFlag("tapOn");
        State.setFlag("tapHouseOff", false);
        State.setFlag("tapOverflow", false);
        State.setFlag("wetFloor", false);
        State.setFlag("tapFloodFast", false);
        State.setFlag("tapDrained", false);
        State.setFlag("tapMoist", false);
        State.setFlag("tapCatchup", false);
        AudioM.tapSqueak();
        armTapTimers();
        Dialogue.say(Dialogue.pick("tapO", [
          "The tap coughs once, then runs clear. Eleven empty years and the water never doubted anyone would come back.",
          "Water, cold and clean, drumming on the steel. The pipes do not even knock.",
        ]));
      } else {
        clearTapTimers();
        State.setFlag("tapOn", false);
        State.setFlag("tapOverflow", false);
        State.setFlag("tapFloodFast", false);
        State.setFlag("tapDrained", true);
        AudioM.tapSqueak();
        Dialogue.say(Dialogue.pick("tapC", [
          "I shut it off. The last drops count themselves down the drain.",
          "Off. The silence afterward is a little too complete.",
        ]));
        if (State.flag("wetFloor")) armEvapTimers();
      }
      Rooms.render();
    },
    puddle() {
      Dialogue.say(Dialogue.pick("puddle", [
        "A sheet of water on the floorboards. It has not soaked in. It is just waiting.",
        "My face looks back from the water. It blinks a half second late.",
        "The puddle has not moved or dried. Water obeys different rules here.",
      ]));
      State.addAware(1);
    },
    bread() {
      Puzzles.countClue("bread");
      const C = State.get().counts || { bread: 1 };
      Dialogue.say(C.bread === 1 ? Dialogue.pick("bread", [
        "One loaf on the board. Scored on top, never cut. One.",
        "A single loaf. It should be a fossil by now. It isn't.",
        "One loaf of bread, waiting for a dinner that never happened.",
      ]) : Dialogue.pick("bread", [
        `${capword(C.bread)} loaves on the board. Scored on top, never cut. ${capword(C.bread)}.`,
        `${capword(C.bread)} loaves. They should be fossils by now. They aren't.`,
        `${capword(C.bread)} loaves of bread, waiting for a dinner that never happened.`,
      ]));
    },
    bowl() {
      Puzzles.countClue("apples");
      const C = State.get().counts || { apples: 4 };
      Dialogue.say(Dialogue.pick("bowl", [
        `${capword(C.apples)} apples in the bowl. Red, polished, arranged. ${capword(C.apples)}.`,
        `${capword(C.apples)} apples. Whoever left them turned every stem to face the window.`,
        `I count ${numword(C.apples)} apples. I count them again. Still ${numword(C.apples)}. Good.`,
      ]));
    },
    drawer() {
      Puzzles.countClue("batteries");
      const C = State.get().counts || { batteries: 2 };
      if (!State.flag("drawerOpen")) {
        State.setFlag("drawerOpen");
        AudioM.open();
        Dialogue.say(`The drawer slides open. ${capword(C.batteries)} batteries inside, rolling to a stop. ${capword(C.batteries)}.`);
        Rooms.render();
      } else {
        Dialogue.say(Dialogue.pick("drawer2", [
          `${capword(C.batteries)} batteries. For what? Every clock in this house stopped by choice.`,
          `Still ${numword(C.batteries)} batteries. Still no idea what they were for.`,
        ]));
      }
    },
    lockbox() {
      if (State.flag("lockboxOpen")) {
        if (Puzzles.studyKeyAvailable()) {
          State.addItem("studyKey");
          State.setFlag("tookStudyKey");
          AudioM.pickup();
          Dialogue.say("The study key. Small, brass, and warm, like someone just put it down.");
          Rooms.render();
        } else {
          Dialogue.say("The lockbox sits open and empty.");
        }
        return;
      }
      if (WashReceipt.lockbox()) return;
      if (!State.flag("sawList")) {
        Dialogue.say(Dialogue.pick("box_early", [
          "A lock with four digits. Whoever set it kept the room in order on paper first.",
          "A steel lockbox. Four digits. The kitchen is full of things worth counting.",
        ]));
        // still allow trying
      }
      const C = State.get().counts || { milk: 3, bread: 1, apples: 4, batteries: 2, code: "3142" };
      Puzzles.keypad({
        title: "THE STEEL LOCKBOX",
        stockWheels: true,
        prompt: "Count the stock in list order.",
        code: C.code,
        beforeSubmit: () => {
          if (State.flag("falseKitchen") && (State.flag("lockboxEvidenceRequired") || WashReceipt.enabled())) return "This is the house’s copy. The lock belongs to the original kitchen.";
          if (!State.flag("lockboxEvidenceRequired")) return;
          const places = { milk: "the fridge shelf", bread: "the bread board", apples: "the apple bowl", batteries: "the drawer" };
          const missing = PUZZLE_CONFIG.lockbox.order.filter(id => !State.flag("clue_" + id)).map(id => places[id]);
          if (!State.flag("sawList")) missing.unshift("the shopping list");
          if (missing.length) return "The inventory is incomplete. Check " + missing.join(", ") + " before trying the code.";
        },
        hints: HINTS.study_locked,
        onSolve() {
          State.setFlag("lockboxOpen");
          State.setCheckpoint("The lockbox. The house knows I can count now.");
          Dialogue.say([
            `Milk, bread, apples, batteries. ${capword(C.milk)}, ${numword(C.bread)}, ${numword(C.apples)}, ${numword(C.batteries)}.`,
            "The list wasn't a list. It was the combination, hiding in plain sight for eleven years.",
          ]);
          Rooms.render();
        },
      });
    },
    kclock() {
      if (State.flag("falseKitchen")) {
        Dialogue.say([
          "The clock says a quarter past seven. Every clock in this house says 8:17. Every single one.",
          "This kitchen got the time wrong. It is not my kitchen. I should not be in here.",
        ]);
        State.addAware(2);
        return;
      }
      if (Investigation.inspect("kitchen", "kclock")) return;
      const minute = Investigation.value("kitchen");
      if (minute !== 17) {
        Dialogue.say("8:" + minute + ". The clock has moved. I should compare it with the kitchen recording.");
        return;
      }
      seventeenSense();
      Dialogue.say(Dialogue.pick("kclock", [
        "8:17. Same as the clock in the hallway. Clocks don't collude. Usually.",
        "Stopped at 8:17. I'd call it a coincidence if the hallway hadn't already used that excuse.",
        "8:17 again. The house keeps underlining it.",
      ]));
    },
    cup() {
      if (State.foundSecret("teacup")) {
        AudioM.discover();
        Dialogue.say("Eleven years empty, and the tea is still warm.");
      } else {
        Dialogue.say(Dialogue.pick("cup2", [
          "Still warm. I keep touching it hoping it won't be.",
          "I'm leaving the tea question alone now.",
        ]));
      }
    },
    kwin() {
      if (State.flag("falseKitchen")) {
        Dialogue.say([
          "There is no moon in this window. There was a moon. I watched clouds cross it.",
          "The glass is showing a sky that belongs to some other house.",
        ]);
        State.addAware(2);
        return;
      }
      const open = !State.flag("kitchenSashOpen");
      State.setFlag("kitchenSashOpen", open);
      RoomArt.trigger("kitchen-sash");
      if (open) AudioM.creakDoor();
      else AudioM.woodCatch(Settings.get("reducedMotion") ? 0 : .35);
      Rooms.render();
      Dialogue.say(open ? "The sash clears the tap. Cool air crosses the dishes. I can see one strip of flattened grass all the way to the fence."
        : "The catch bites into the frame. The moon stays where it was. The dishes stop moving.");
    },
    chair1() {
      if (State.flag("atticTruth")) {
        Dialogue.say(Dialogue.pick("chair3", [
          "Four chairs down here. One in the attic. Five. The table was set for five.",
          "I keep recounting. Four here, one upstairs in the dark. Why do I need there to be five?",
          "I think the house wants me to remember five.",
        ]));
        return;
      }
      if (State.flag("act2")) {
        Dialogue.say(Dialogue.pick("chair2", [
          "The chair has moved. It's pulled out from the table now, angled toward the door. I didn't do that.",
          "It's positioned like someone stood up in a hurry.",
          "I pushed no chairs. The house is setting its own table.",
          "Two chairs, and the certainty that there used to be more. Where does a house keep its spare chairs?",
        ]));
      } else {
        Dialogue.say(Dialogue.pick("chair1", [
          "A kitchen chair, tucked in neatly.",
          "Two chairs. The old kitchen print showed four, in exactly this light.",
          "The seat is worn pale in the middle. Sat in a thousand times, or made to look that way.",
        ]));
      }
    },
  },

  /* ============ DINING ROOM / ARCHIVE ============ */
  diningroom: {
    "custody-index"() { WindowCustody.readIndex(); },
    "custody-rail"() { WindowCustody.rotateRail(); },
    "custody-turn"() { WindowCustody.turnCarrier(); },
    "custody-test"() { WindowCustody.seat(); },
    "custody-close"() { WindowCustody.closeDrawer(); },
    "transfer-book"() { OperatorTrail.inspect("diningroom"); },
    serviceentry() { Annex.openEntrance("diningroom"); },
    dback() { Rooms.goto("kitchen", null); },
    fire() {
      Dialogue.say(Dialogue.pick("fire", [
        "A fireplace, boarded over with its own mantel shelf still up. Three planks, each at its own angle, nailed from the room side.",
        "Whoever closed this fire closed it from in here, and meant it. There is ash in the hearth and one log that never got its turn.",
        "The house has plenty of ways through its walls. This is one it decided to shut. I do not know which of us it was keeping out.",
      ]));
      State.addAware(1);
    },
    dwin() {
      if (SkyArchive.capture("dawn")) return;
      State.addAware(1);
      const n = State.bumpClick("dwin");
      Dialogue.say(n === 1 ? [
        "Gray dawn through the glass. Thin light, low mist, a morning with no intention of continuing.",
        "That makes four skies. Night at the porch. Night in the kitchen. Sunset over the stairs. And in here, a dawn that never warms.",
      ] : Dialogue.pick("dwin2", [
        "Still dawn. The mist outside has not moved. Not drifted, not thinned. A photograph of weather.",
        "Four windows, four skies. There is no outside. There are only pictures of outsides, hung where windows should be.",
        "I used to think houses kept the weather out. This one keeps its own in.",
      ]));
    },
    dtable() {
      Dialogue.say(Dialogue.pick("dtable", [
        "The table is laid for five. The fifth place has a fork, a cup, and a flat tin stand where a china plate would go.",
        "Nobody has touched this table in eleven years, and nobody has cleared it either. Some dinners refuse to end.",
        "Four plates, five settings. The copies never agree on what was in the room.",
        "Steam still rises from the roast. There is no dust on the tablecloth, even where nobody has set a plate.",
      ]));
    },
    servingslip() { Survey.work("service"); },
    feast() {
      Dialogue.say(Dialogue.pick("feast", [
        "A roast, still steaming. Greens that look picked this morning. Bread with the crust just split. Eleven years, and this food is ready to serve.",
        "This dinner is impossible. The roast is warm. I can see the heat in the air above it. Nothing in this house should still be warm.",
        "The house kept the feast at the temperature recorded on the sheet. It lets the mistakes cool.",
      ]));
    },
    dcake() {
      if (State.flag("act2")) {
        seventeenSense();
        Dialogue.say(Dialogue.pick("dcake2", [
          "Someone has pushed seventeen candles into the cake. They were not there when I first looked. None of them have ever been lit.",
          "Seventeen candles now. I counted twice. The house is decorating.",
        ]));
        State.addAware(2);
      } else {
        Dialogue.say(Dialogue.pick("dcake", [
          "A cake under a glass dome. Eleven years old and not a crumb out of place. The knife beside it was never used.",
          "A birthday cake, I think. Waiting under glass. Whose birthday never came?",
        ]));
      }
    },
    smallchair() {
      if (State.flag("smallChairMoved")) {
        Dialogue.say(Dialogue.pick("schair2", [
          "The small chair sits at the head of the table now. The place of honor. I did not move it.",
          "It was at the side, at the plateless setting. It has taken over the sightline of the old inspection photograph.",
        ]));
        State.addAware(1);
        return;
      }
      Dialogue.say(Dialogue.pick("schair", [
        "A small chair with a cushion tied on, from a different set. It does not match the other four.",
        "The cushion has a shallow moulded dent, the same shape in every print.",
      ]));
    },
    portrait() {
      const n = State.bumpClick("portrait");
      if (State.flag("portraitFallen")) {
        Dialogue.clear();
        Puzzles.paperPopup("THE FIFTH CHAIR", `<div class="work-illustration dining-paint-closeup">
          <svg viewBox="-4 -4 104 134" role="img" aria-label="A woman in mourning beside an empty dining chair">${DiningDread.painting(Settings.get("quality"),false)}</svg>
          </div><p>The empty chair is cut into the varnish. Someone scraped away whoever used to sit there.</p>`);
        return;
      }
      if (!State.flag("portraitFlipped")) {
        if (n === 1) {
          Dialogue.say([
            "A framed picture, hung facing the wall. The hanging wire is furred with dust, except two clean prints where thumbs gripped the frame.",
            "The back of the frame shows the clean rectangle the wall used to keep under it.",
          ]);
          return;
        }
        State.setFlag("portraitFlipped");
        AudioM.creakDoor();
        Rooms.render();
        Dialogue.say([
          "A woman in mourning. The chair beside her has been scraped back to the varnish.",
          "The hook won't hold long.",
        ]);
        State.addAware(3);
        return;
      }
      State.setFlag("portraitFallen");
      RoomArt.trigger("dining-frame");
      const impact = Settings.get("reducedMotion") ? 0 : .54;
      AudioM.woodCatch(impact);
      AudioM.glassImpact(impact + .02);
      Rooms.render();
      Dialogue.say("The wire slips. The frame strikes the floor nose first and the glass goes in two quick waves.");
    },
    sideboard() {
      if (!State.flag("sbOpen")) {
        State.setFlag("sbOpen");
        AudioM.open();
        Rooms.render();
        if (State.flag("pageEaten") && !State.hasItem("pen") && !State.flag("pageRewritten")) {
          Dialogue.say([
            "The drawer slides out. Napkins, the fifth ring, and a fountain pen lying where a pen has no reason to be.",
            "The house eats words. It also leaves me a pen. It wants to see what I remember.",
          ]);
          return;
        }
        Dialogue.say(OfficeReport.available()
          ? "The carbon in the drawer still carries the address of House 17."
          : SkyArchive.letterAvailable()
          ? ["The drawer slides out. Folded napkins, a spare ring, and the inspection report that was never posted.",
             "The envelope was not in here the first time. Or I could not see it yet. With this house, both are true."]
          : Dialogue.pick("sbO", [
            "The drawer slides out. Folded napkins, pressed and ready. A fifth napkin ring, plainer than the others.",
            "Napkins for five. The set of four matches. The fifth ring is newer, bought separately, bought later.",
          ]));
      } else {
        State.setFlag("sbOpen", false);
        AudioM.close();
        Rooms.render();
        Dialogue.say(Dialogue.pick("sbC", [
          "I slide the drawer shut. It closes on a soft cushion of air, like it was built by someone careful.",
          "Closed. In this house I close things behind me now. It feels important.",
        ]));
      }
    },
    pen() {
      State.addItem("pen");
      AudioM.pickup();
      Rooms.render();
      Dialogue.say([
        "The good pen. Heavy, gold nibbed, still full of ink after eleven years.",
        "Now paper. Blank paper, in a house where every sheet is already somebody's confession.",
      ]);
    },
    letter() {
      if (OfficeReport.letter()) return;
      State.setFlag("tookLetter");
      AudioM.discover();
      Rooms.render();
      Puzzles.paperPopup("A LETTER, NEVER SENT", `
        <p>To the property office. No delivery address is printed for number 17. That is the problem I am trying to report.</p>
        <p>Four checks show an empty property. The fifth belongs to the copier. When it ran, the back bedroom lost its door and the dining room filled with boxes. Both came back when I put the tracing in its tab and knocked the way the tape does.</p>
        <p>The corrected strip is wound behind the master. If this envelope gets through, please strike out the test impression, and keep the address.</p>
        <p class="small-note">The adhesive is intact. Someone left the envelope open so the report could still be amended.</p>`);
      Dialogue.say("If the office lost the address, the letter could never make the trip. It had to stay with the record.");
      State.addAware(3);
    },
    shelves() {
      const negative = NegativeSpace.captureArchive();
      if (State.flag("pageEaten") && !State.flag("pageRewritten") && !State.hasItem("paper") && State.flag("roomDeleted_child")) {
        if (State.hasItem("pen")) {
          State.addItem("paper");
          AudioM.pickup();
          Dialogue.say([
            "The NOV box holds the spare bedroom in miniature. Blocks, drawings, and one blank sheet, filed like evidence.",
            "The house archived my paper supply along with everything else. I am taking a sheet back.",
          ]);
          return;
        }
        Dialogue.say("There is blank paper filed in the NOV box. It can wait until I am holding a pen.");
        return;
      }
      if (negative) {
        Puzzles.paperPopup("BLIND PRESS RECORD", `<p>${NegativeSpace.archiveText}</p>`);
        return;
      }
      Dialogue.say(Dialogue.pick("shelves", [
        "Boxes with paper labels in careful adult handwriting. Years, climbing one by one along the shelf.",
        "The last box is labeled only NOV. It is the size of a room's worth of small things.",
        "The boxes are not dusty. The house dusts its archive.",
      ]));
      State.addAware(1);
    },
    skytray() { SkyArchive.open(); },
    intakeledger() { Survey.work("archive"); },
    mbox2() {
      if (SkyArchive.capture("rain")) return;
      Dialogue.say(Dialogue.pick("mbox2", [
        "The music box from the spare bedroom. Filed on a shelf between the years, wound tight and waiting.",
        "It is really here. Which means the room upstairs was really there. I am keeping this fact where the house cannot reach it.",
        "If I knock the room back into the wall upstairs, I think this goes home too.",
      ]));
      State.addAware(1);
    },
    chalk() {
      Dialogue.say(Dialogue.pick("chalk", [
        "A chalk line on the floor in the shape of the table. Drawn around something that is no longer standing there.",
        "The house rearranged this room to make space for its filing. It even marked where the furniture used to live.",
      ]));
    },
  },

  /* ============ THE SMALL BATHROOM ============ */
  bathroom: {
    "coldglass-entry":ColdGlassRoom.actions["coldglass-entry"],
    "transfer-book"() { OperatorTrail.inspect("bathroom"); },
    btoilet() { PlumbingFixtures.toggleSeat(); },
    bflush() { PlumbingFixtures.flush(); },
    bback() { Rooms.goto("gallery", null); },
    bbathwater() {
      WetFixtureArt.disturbTub();
      Dialogue.say(Dialogue.pick("bbathwater",[
        "Still warm. There’s no tap running.", "The rings break against the rim.", "The warmth stops just above my knuckles."
      ]));
    },
    bbath() {
      State.addAware(2);
      const n = State.bumpClick("bbath");
      Dialogue.say(n === 1 ? [
        "A clawfoot bath, filled to within an inch of the rim. No tap is running. No tap has run in eleven years.",
        "The water is warm. Not tepid, not cooling: warm, held there, the way the roast is warm and the dawn is stuck. The house keeps its temperatures like promises.",
        "There is a film on the surface, just enough to catch the window light. Nothing has disturbed it. Nobody has got in, and nobody has got out.",
      ] : Dialogue.pick("bbath2", [
        "Still warm. I have stopped testing it and started believing it, which is worse.",
        "The plug is laid on the rim with its chain coiled beside it, like a knife and fork. The bath has not been emptied. It is being kept.",
        "I put my hand in to the wrist. Warm, and absolutely still, and under my palm, very faintly, something like a current going the other way.",
      ]));
    },
    bwin() {
      if (SkyArchive.capture("sea")) return;
      State.addAware(2);
      const n = State.bumpClick("bwin");
      Dialogue.say(n === 1 ? [
        "The sea. A flat horizon, a moon path on the water, a headland low at the left edge. It moves: the light on it shifts the way light on water does.",
        "This house is twenty miles inland. I drove here. I remember the road, the hedges, the sign at the turning with the village name on it.",
        "Night at the porch. Night in the kitchen. Dawn in the dining room. Treetops at the gallery window. And now the sea, upstairs, in the bathroom. Five outsides, and not one of them is the outside of this house.",
      ] : Dialogue.pick("bwin2", [
        "The tide is in. Or out. It changes when I am not looking, and never while I am.",
        "A moonlit sea in a bathroom window. If I lean out I would step into water thirty feet below a room that is itself thirty feet above the ground it is not on.",
        "I have started to think of the windows as doors the house has not decided to open. This one opens onto somewhere with weather of its own.",
      ]));
    },
    bstand() {
      Dialogue.say(Dialogue.pick("bstand", [
        "The jug is warmer than the water in the basin.",
        "Someone folded the spare towel. The edges are still wet.",
      ]));
    },
    bcab() {
      const closed = !State.flag("bathCabinetClosed");
      const crack = closed && !State.flag("bathCabinetCracked") && State.bumpClick("bathCabinetShuts") > 1;
      State.setFlag("bathCabinetClosed", closed);
      if (crack) State.setFlag("bathCabinetCracked");
      RoomArt.trigger("bath-cabinet");
      const impact = Settings.get("reducedMotion") ? 0 : .35;
      if (closed) AudioM.woodCatch(impact);
      else AudioM.creakDoor();
      if (crack) AudioM.glassImpact(impact + .02);
      State.addAware(1);
      Rooms.render();
      Dialogue.say(crack ? "The latch catches hard. A crack jumps from the bottom screw and stops a third of the way up the mirror."
        : closed ? "The door settles against its latch. The crooked sea goes level in the glass."
        : "The door swings back. The green bottle trembles on the shelf, then holds.");
    },
    btowel() {
      BathFurnishings.nudge();
      Dialogue.say(Dialogue.pick("btowel", [
        "The hem is still damp.",
        "Someone hung it to dry. It never did.",
      ]));
    },
    bmat() {
      Dialogue.say(Dialogue.pick("bmat", [
        "A bath mat, wrung out and laid straight in front of the tub. There are no wet footprints on it. There are no wet footprints anywhere in this house.",
        "Whoever bathed here last, dried off, folded the towel, and left the water in. Eleven years ago. Or this morning. The house does not distinguish.",
      ]));
    },
  },

  /* ============ CONSERVATORY ============ */
  conservatory: {
    "tines-entry":TwoTinesRoom.actions["tines-entry"],
    "rk-entry"() { FalseRookeryRoom.actions["rk-entry"](); },
    cback() { Rooms.goto("gallery"); },
    "demo-sleeve"() { DemoRecords.sleeve(); },
    "demo-regulator"() { DemoRecords.regulator(); },
    "demo-stylus"() { DemoRecords.stylus(); },
    gramophone() {
      if (State.foundSecret("gramophone")) {
        AudioM.discover();
        Puzzles.paperPopup("THE GRAMOPHONE", `
          <p>A gramophone on a small table, its horn turned politely toward the ferns, as if the plants were the audience.</p>
          <p>The record on the turntable is still turning, very slowly. It has been turning for eleven years. The needle never reaches the last groove. Every time it gets close, the arm lifts, settles, and starts again.</p>
          <p style="font-style:italic;text-align:center;margin-top:8px">“Home on the Range.” A lullaby, played at half speed, so the words lean and stretch.</p>
          <p class="dim">The house keeps one song going the way it keeps one evening going. Neither is allowed to end.</p>`);
        State.addAware(2);
      } else {
        Dialogue.say(Dialogue.pick("gramo", [
          "The record still turns. The song loops near its end, over and over, refusing the last note.",
          "I have heard this song before. Not here. On a summer street, eleven years of other people's summers ago.",
        ]));
      }
    },
    bench() {
      Dialogue.say(Dialogue.pick("cbench", [
        "Wrought iron, cold, and wet with the room's own breath. Someone sat here and watched the ferns grow.",
        "The bench has been wiped clean. In a house of dust, the house dusts its glasshouse.",
      ]));
    },
    planterL() {
      Dialogue.say(Dialogue.pick("cplanterL", [
        "Ferns, dense and green and alive. Eleven years of watering, from hands that are not here.",
        "The soil is damp. Someone tends this room. The house, I assume. The house has green thumbs, or the memory of them.",
      ]));
    },
    planterR() {
      Dialogue.say(Dialogue.pick("cplanterR", [
        "More ferns, grown into a wall of green against the glass. They lean toward the moon.",
        "The leaves are clean. No dust, no dead fronds. Even the plants in this house behave.",
      ]));
    },
    palm() {
      Dialogue.say(Dialogue.pick("cpalm", [
        "A palm, tall as the roof, leaning toward the one bright pane. Trees grow toward light, even when the light is borrowed.",
        "The pot is too small for it. It has outgrown everything here except the house, which is the point, I think.",
      ]));
    },
    hang() {
      Dialogue.say(Dialogue.pick("chang", [
        "Hanging baskets, trailing ivy that has never met a pair of scissors. It grows where it is told, which is everywhere.",
        "The baskets sway a little. There is no draught. The room is breathing again.",
      ]));
    },
    hang2() {
      Dialogue.say(Dialogue.pick("chang2", [
        "Ivy, hanging patient from the roof. It has grown down and around and halfway to remembering the floor.",
        "The second basket matches the first. The house does symmetry when it is trying to be kind.",
      ]));
    },
    wcan() {
      Dialogue.say(Dialogue.pick("cwcan", [
        "A watering can, still holding water. Set down mid chore. The handle is warm.",
        "The water in it is cold and clear. The house waters its jungle with water that never runs out. Like everything else here.",
      ]));
    },
    cwin() {
      Dialogue.say(Dialogue.pick("ccwin", [
        "Cold glass, running with condensation. My breath fogs it, and for a second something fogs it back from the other side.",
        "Through the pane, the garden. Through the mist, a shape in the garden that is standing where the path should be. I stop looking.",
        "The glass is honest about one thing: the mist outside matches the mist in here. There is no outside. There is only more house.",
      ]));
      State.addAware(1);
    },
  },

  /* ============ UPSTAIRS LANDING ============ */
  landing: {
    godown() { Rooms.goto("hallway"); },
    gogallery() {
      const first = !State.flag("visitedGallery");
      State.setFlag("visitedGallery");
      Rooms.goto("gallery", first ? [
        "A corridor I have not seen. Up here. Behind a wall I would have sworn was the end of the floor.",
        "From the path this house was two rooms wide and one room deep. I have counted nine doors since the porch, and not one of them agrees with the outside.",
        "There is a glass door at the far end with mist behind it, and a plain door on the right with cold light under it. Both of them are wrong. I can hear both of them waiting.",
      ] : null);
    },
    gostudy() {
      if (State.flag("studyUnlocked")) {
        Rooms.goto("study", State.flag("visitedStudy") ? null : ["The study. The air is warmer in here. Like a room that was just left."]);
        State.setFlag("visitedStudy");
      } else if (State.hasItem("studyKey")) {
        if (State.flag("surveyGate") === "inventory") State.setFlag("surveyGate",false);
        State.setFlag("studyUnlocked");
        State.removeItem("studyKey");
        if (State.get().objective === "study_locked") State.setObjective("find_study");
        AudioM.unlock();
        State.setCheckpoint("The study is open. The errand is one room away.");
        State.setFlag("visitedStudy");
        Rooms.goto("study","The study key fits. The door opens on the first turn.");
      } else {
        if (State.get().objective === "find_study") State.setObjective("study_locked");
        Dialogue.say(Dialogue.pick("sdoor_locked", [
          "Locked. Of course. The one room I was sent up here to find.",
          "The study needs a key. The inventory staff logged keys with the things they checked every day. They started in the kitchen.",
          "Locked tight. The kitchen looked like the most loved room in this house. If I were hiding a key, I would hide it among things I counted.",
          "Still locked. The keyhole is warm. I'm choosing not to think about that.",
        ]));
      }
    },
    chwall() {
      if (SkyArchive.wallBlocked()) return;
      if (!Survey.guard("archive")) return;
      const n = State.bumpClick("chwall");
      if (n === 1 && Investigation.encounter() !== "escaped") {
        AudioM.distantKnock();
        Dialogue.say([
          "The wall is warm where the door used to be. And from somewhere behind the wallpaper, very faint, a knock answered my hand.",
          "The basement door spoke of a return signal. Maybe walls use the same one.",
        ]);
        return;
      }
      const knock = () => Puzzles.knocks({
        title: "THE WALL THAT WAS A DOOR",
        prompt: "A doorframe is pressed into the wallpaper. Use the return signal from the Study tape.",
        onSolve() {
          State.setFlag("roomDeleted_child", false);
          State.setFlag("childRestored", true);
          Investigation.restored();
          State.addAware(4);
          Rooms.render();
          Dialogue.say([
            "The wallpaper splits along a seam of light. The hinges are back.",
            "Every survey mark is where I left it. The archive has returned the bedroom and its fittings.",
            State.flag("sawArchive") ? "The dining table should be under its dust again." : "",
          ]);
        },
      });
      if (BorrowedWall.wall()) return;
      if (!NegativeSpace.open(knock)) knock();
    },
    gofront() { Bedrooms.frontFromLanding(); },
    gochild() {
      const first = !State.flag("visitedChild");
      State.setFlag("visitedChild");
      Rooms.goto("childroom", first ? [
        "A spare bedroom. The survey tag on the frame still says VACANT.",
        "The mattress looks freshly aired. The floor underneath it is untouched.",
      ] : null);
    },
    closet() {
      RoomArt.trigger("landing-closet");
      if (!State.flag("closetOpen")) {
        State.setFlag("closetOpen");
        AudioM.open();
        armClosetTimer();
        Dialogue.say([
          "Sheets and blankets, folded once and never touched again. Cobwebs in the corners, and a small spider, very still, minding its own business.",
          State.hasItem("torch") ? "" : "A steel flashlight lies on the bottom shelf.",
          State.flag("flashlightSpareTaken") || State.hasItem("battery") ? "" : "Two sealed spare cells sit on the shelf above it.",
        ]);
        Rooms.render();
      } else {
        State.setFlag("closetOpen", false);
        AudioM.woodCatch(Settings.get("reducedMotion") ? 0 : .35);
        disarmClosetTimer();
        Dialogue.say(Dialogue.pick("closetC", [
          "I shut the closet. The spider did not object. It is the only thing in this house that has not moved.",
          "Closed. I leave it shut. Some doors in this house are happier that way.",
          "I close it properly this time. The house notices. The house always notices.",
        ]));
        Rooms.render();
      }
    },
    torch() {
      if (State.hasItem("torch")) return;
      State.addItem("torch");
      if (!State.hasItem("torch")) return;
      AudioM.pickup();
      Dialogue.say("The old cells still have a little charge. The switch is off.");
      Rooms.render();
    },
    "flashlight-battery"() {
      if (!State.flag("closetOpen") || State.flag("flashlightSpareTaken") || State.hasItem("battery")) return;
      State.addItem("battery");
      if (!State.hasItem("battery")) return;
      State.setFlag("flashlightSpareTaken");
      AudioM.pickup();
      toast("Spare batteries");
      Rooms.render();
    },
    ahatch() {
      if (!State.hasItem("torch")) {
        Dialogue.say(Dialogue.pick("ahatchNo", [
          "I pull the cord. The hatch folds down onto solid black. The air that falls out is colder than the corridor.",
          "There is a ladder and there is darkness and I am not putting one inside the other without a light.",
          "Take the flashlight from the closet first.",
        ]));
        return;
      }
      const first = !State.flag("visitedAttic");
      State.setFlag("visitedAttic");
      Rooms.goto("attic", first ? [
        "Up the ladder. The dark closes over me like water, and it does not part on its own.",
        Flashlight.reading().on ? "The beam picks out the trunk. It sits directly beneath the window." : "Light from the corridor still reaches the ladder.",
      ] : ["Up the ladder again. The dark has not moved."]);
    },
    lwin() {
      State.addAware(2);
      Dialogue.say(Dialogue.pick("lwin", [
        "Daylight. Warm, honest, afternoon daylight. Every other window in this house says night.",
        "It was dark when I stood on the porch. Here the sun is still up.",
        "Is it actually night? I realize I no longer know which window is telling the truth.",
        "The sun through this glass casts no light into the corridor. The daylight stops at the sill.",
      ]));
    },
    frames() {
      if (State.flag("act2")) {
        State.addAware(3);
        Dialogue.say(Dialogue.pick("frames2", [
          "The middle frame is empty now. Not faded. Empty, like the photograph stepped out.",
          "Three frames, two photographs. I did not imagine the third. I refuse to have imagined it.",
          "The missing print showed the middle bay. The wall still has its nail.",
        ]));
      } else {
        Dialogue.say(Dialogue.pick("frames1", [
          "Three photographs of window bays, taken at different lengths along the landing.",
          "The frames are dusted. In an abandoned house, somebody dusts.",
        ]));
      }
    },
    scratch() {
      seventeenSense();
      Dialogue.say(Dialogue.pick("scratch", [
        "A one and a seven, scratched into the skirting board. Low down, at the inspector's floor datum.",
        "Seventeen again, carved small, hidden where only someone crawling would find it.",
      ]));
    },
  },

  /* ============ THE BACK LANDING ============ */
  gallery: {
    "lov-enter"() { LouverRoom.enter(); },
    linenentry() { Annex.openEntrance("gallery"); },
    gowest() { Bedrooms.westFromGallery(); },
    gback() { Rooms.goto("landing"); },
    gcons() {
      const first = !State.flag("visitedConservatory");
      State.setFlag("visitedConservatory");
      Rooms.goto("conservatory", first ? [
        "A glasshouse, half drowned in its own mist. The panes run with it, like the room is breathing.",
        "The house keeps a jungle in here. Everything in it is alive, and none of it should be.",
        "And I reached it by a door at the top of a staircase. A conservatory grows on the ground, against a wall, in a yard. This one grows off a landing.",
      ] : null);
    },
    gbath() {
      const first = !State.flag("visitedBathroom");
      State.setFlag("visitedBathroom");
      Rooms.goto("bathroom", first ? [
        "Cold tile. Wet grout. Someone left the bath full.",
        "The bath is full. The water is still, and it is warm. I know it is warm before I touch it, the way you know a kettle has just boiled.",
        "And the window over the tub is looking out at the sea. Moonlight on open water, moving. This house stands twenty miles from any coast.",
      ] : null);
    },
    gphoto() {
      State.addAware(1);
      Dialogue.say(Dialogue.pick("gphoto", [
        "A photograph of House 17, taken from the path. Small. Two windows over a door, a gable, a chimney. A house you could hold in both hands.",
        "I have been inside it for an hour and I have not yet found the wall that photograph is showing me the other side of.",
        "Whoever took this stood where I stood and saw a small house. One of us is wrong, and I am the one inside it.",
      ]));
    },
    gwin() {
      State.addAware(1);
      Dialogue.say(Dialogue.pick("gwin", [
        "Treetops, level with the sill. The porch roof, close enough to touch. This window is three floors above a path that is directly beneath my feet.",
        "Both things are true at once. The house has simply declined to choose between them.",
      ]));
    },
    gchair() {
      if (FurnitureWear.inspect()) return;
      Dialogue.say(Dialogue.pick("gchair", [
        "A chair in a corridor, facing the wall. Not pushed in anywhere. Not for sitting. For waiting.",
        "I turn it to face the room. When I look back from the door it is facing the wall again, and the seat is still warm.",
      ]));
      State.addAware(2);
    },
  },

  /* ============ SPARE BEDROOM ============ */
  childroom: {
    "weight-entry": WeightRoom.enter,
    cback() { if (!Investigation.leave()) Rooms.goto("landing"); },
    bed() {
      if (Investigation.bed()) return;
      State.setFlag("sawCBed");
      Dialogue.say(Dialogue.pick("cbed", [
        "A timber bed, made for the inspection. The spare blanket is still folded at the foot.",
        "I press the mattress. It sighs and reforms instantly, like it has never held a shape overnight.",
        "The pillow is cold on both sides. It has always been cold on both sides.",
      ]));
      maybeFakeRealization();
    },
    cbooks() {
      State.setFlag("sawCBooks");
      Dialogue.say(Dialogue.pick("cbooks", [
        "Property manuals, lined up by trim size. Their spines are stiff enough to crack.",
        "I flip one open. The pages crack apart like they were printed yesterday and glued shut eleven years ago.",
        "The spines are printed with titles. The pages inside are blank.",
      ]));
      maybeFakeRealization();
    },
    cdrawings() {
      if (Investigation.maybeDelete()) return;
      const needsPaper = State.flag("pageEaten") && !State.flag("pageRewritten") && !State.hasItem("paper");
      if (needsPaper && State.hasItem("pen")) {
        State.addItem("paper");
        AudioM.pickup();
        if (OfficeReport.impression()) {
          toast("Blank paper");
        } else {
          Dialogue.say("At the bottom of the drawing stack, one blank sheet. I can rewrite Entry 17 with this and the pen.");
        }
        return;
      }
      if (OfficeReport.impression()) return;
      if (needsPaper) {
        Dialogue.say("Blank paper at the bottom of the drawing stack. No use to me until I find something to write with.");
        return;
      }
      
      State.setFlag("sawCDrawings");
      const act2 = State.flag("act2");
      Puzzles.paperPopup("PLANS ON THE WALL", act2 ? `
        <p>The same three plans. The house, the yard, and a section through this room.</p>
        <p>The doorway in the last plan has been crossed through. The line is deep enough to tear the sheet.</p>
        <p class="small-note">The red pencil beside the bed is still blunt. The fresher marks came from somewhere else.</p>` : `
        <p>Three coloured survey sheets. A roof elevation, a wet garden, and a section showing the bed clearance.</p>
        <p class="small-note">The tag reads <em>spare room · vacant at inspection</em>.</p>`);
      maybeFakeRealization();
    },
    blocks() {
      seventeenSense();
      Dialogue.say(Dialogue.pick("blocks", [
        "Survey blocks. I can read the brass faces of two: a one and a seven.",
        "I nudge the seven out of line with the one. I already know what I will find when I come back.",
        "Seventeen, pressed in brass. The house is not even being subtle anymore.",
      ]));
    },
    "spare-drawer"() { Bedrooms.toggleDrawer("spare-drawer"); },
    musicbox() {
      if (!State.flag("heardMusicbox")) {
        State.setFlag("heardMusicbox");
        AudioM.tick();
        setTimeout(() => AudioM.knockShort(), 200);
        setTimeout(() => AudioM.knockShort(), 700);
        setTimeout(() => AudioM.knockLong(), 1200);
        Dialogue.say([
          "I wind the little key. Three notes, over and over.",
          "Two short. One long. Two short. One long.",
          "The house has been humming this rhythm since I arrived. Now I know where it learned it.",
        ]);
      } else {
        AudioM.knockShort();
        setTimeout(() => AudioM.knockShort(), 500);
        setTimeout(() => AudioM.knockLong(), 1000);
        Dialogue.say(Dialogue.pick("musicbox2", [
          "Two short, one long. An equipment check, or a password.",
          "The spring never runs down. I have stopped expecting it to.",
        ]));
      }
    },
    cwin() {
      State.addAware(2);
      Dialogue.say(Dialogue.pick("cwin", [
        "Rain on this window. Real rain, falling and running down the glass. And a crack, low in the corner, where a thrown stone would have hit.",
        "The crack is new. Or it was always there and I am only now looking long enough to see it.",
        "It is actually raining on the other side of this glass. Drops land, slide, gather. This room keeps its own weather, and its weather is honest.",
        "Three windows, three different skies. This is the only one honest enough to rain, and to crack.",
      ]));
    },
  },

  /* ============ ATTIC ============ */
  attic: {
    "mp-entry":MovingPointRoom.actions["mp-entry"],
    aback() {
      Rooms.goto("landing", ["Down the ladder. The corridor light feels like surfacing."]);
    },
    trunk() {
      if (!State.flag("atticTruth")) {
        State.setFlag("atticTruth");
        State.addAware(10);
        State.setCheckpoint("The fifth chair. The house's secret photograph.");
        AudioM.open();
        AudioM.discover();
        Puzzles.paperPopup("PHOTOGRAPH: THE KITCHEN TABLE", `
          <p>${Flashlight.reading().on ? "Inside the trunk, one photograph, face down." : "I find one photograph by touch and hold it over the hatch to see the print."}</p>
          <p>The kitchen. The table laid for dinner. <b>Five chairs.</b></p>
          <p>Four edges are clear. The fifth chair drags across the exposure, though the rest of the frame is perfectly still.</p>
          <p class="small-note">On the back, in pencil: tally marks. Seventeen of them. Then the pencil pressed hard enough to tear.</p>`);
        Rooms.render();
      } else {
        Dialogue.say(Dialogue.pick("trunk2", [
          "Empty now, except the smell of old paper and a rectangle of cleaner wood where the photograph waited.",
          "The trunk has nothing left to say.",
        ]));
      }
    },
    fifthchair() {
      State.setFlag("fifthChairSeen");
      Dialogue.say(Dialogue.pick("fifthchair", [
        "A chair. The same make as the kitchen chairs. The exact same.",
        "The transport tag reads DUPLICATE · HOLD ABOVE CEILING.",
        "It faces the round window. A straight chalk index line joins its feet.",
        State.flag("atticTruth") ? "The fifth chair. The photograph was set for five. This is where the fifth went." : "Something about this chair feels subtracted, like the room downstairs misses it.",
      ]));
    },
    tally() {
      seventeenSense();
      State.addAware(2);
      Dialogue.say(Dialogue.pick("tally", [
        "Tally marks on the beam. Five, ten, fifteen, two more. Seventeen.",
        "Somebody counted to seventeen up here, in the dark, and then stopped counting.",
      ]));
    },
    boxes() {
      Dialogue.say(Dialogue.pick("aboxes", [
        "Boxes labeled by month. November is on top. November is always on top.",
        "Winter clothes, folded. A kettle identical to the one downstairs. A spare of everything, like the house keeps understudies.",
      ]));
    },
    awin() {
      Dialogue.say(Dialogue.pick("awin", [
        "A coin of moonlight. So at least the attic agrees it is night. Two votes against two.",
        "Through the round glass, the street. My car. And frost on the windshield that was not there when I parked.",
      ]));
    },
  },

  /* ============ STUDY ============ */
  study: {
    "wing-return": CampaignWing.returnToBooth,
    "wing-sightbreak": CampaignWing.openReturn,
    "wing-listening": CampaignWing.openListening,
    "cork-entry": CorkRoom.homeEnter,
    "roster-arch": NightRoster.enter,
    "roster-shoe": NightRoster.shoe,
    "intake-tag"() { ReferenceReplay.inspect("study"); },
    sback() { Rooms.goto("landing"); },
    satchel() {
      if (State.flag("hasBag")) return;
      State.setFlag("hasBag");
      State.addItem("notePage");
      AudioM.pickup();
      Rooms.render();
      Game.openLoosePage();
    },
    notebook() {
      if (State.flag("notebookOpen")) {
        const book = document.createElement("div");
        const line = document.createElement("blockquote");
        line.textContent = FieldNotebook.redSentence;
        book.append(line,FieldNotebook.excerptButton("red:notebook","The red notebook",[FieldNotebook.redSentence]));
        Popups.open({title:"THE RED NOTEBOOK",bodyEl:book});
        return;
      }
      if (State.get().objective === "study_locked" || State.get().objective === "find_study") {
        State.setObjective("open_notebook");
      }
      Puzzles.notebookDial();
    },
    "study-contact": Puzzles.inspectStudyStrip,
    photoA() { Puzzles.inspectPhoto("photoA"); },
    photoB() { Puzzles.inspectPhoto("photoB"); },
    photoC() { Puzzles.inspectPhoto("photoC"); },
    tape: Puzzles.tape,
    "demo-leader"() { DemoRecords.leaderRack(); },
    "demo-capstan"() { DemoRecords.capstan(); },
    "demo-run"() { DemoRecords.runTape(); },
    "demo-card"() { DemoRecords.calibration(); },
    counterfoil() { Counterfoil.open(); },
    shelf() {
      Dialogue.say(Dialogue.pick("shelf", [
        "Field guides, ledgers, a shelf of diaries with the years scratched off the spines.",
        "One book is shelved upside down: “On the Persistence of Rooms.” I'm leaving it exactly as it is.",
        "The books are arranged by color. Nobody arranges books by color except people hiding a different order.",
        "A gap on the third shelf, exactly one book wide. The dust outline is fresh.",
      ]));
    },
    slamp() {
      const on = State.flag("studyLampOn") !== false;
      State.setFlag("studyLampOn", !on);
      AudioM.click();
      Rooms.render();
      Dialogue.say(!on ? "The lamp warms the desk again." : Dialogue.pick("lampoff", [
        "Dark. The window's cold light takes over the room, and the photographs seem to face it.",
        "With the lamp off, the room rearranges itself into shadows. I put my hand back on the switch.",
      ]));
    },
    type() {
      if (OfficeReport.study()) return;
      if (Investigation.inspect("study", "type")) return;
      if (Investigation.value("study") !== "NOV 14") {
        Dialogue.say("The sheet says: THE BED HIDES YOU. I should compare it against the basement reference.");
        return;
      }
      Dialogue.say(Dialogue.pick("type", [
        "A page still in the typewriter. One line, typed over and over: “November 14. November 14. November 14.”",
        "The ribbon is worn through in exactly eleven places.",
        "The keys are clean except the N, the O, the V. I'm done touching the typewriter.",
      ]));
    },
    lens() {
      State.addItem("lens");
      AudioM.pickup();
      State.logEvent("item", "took the surveyor's lens");
      Dialogue.say("The lens reveals the house’s writing. Equip it and select Use to show or hide the labels.");
      Rooms.render();
      if (typeof Game !== "undefined") Game.refreshHUD();
    },
    oldphoto() {
      if (State.foundSecret("oldphoto")) {
        AudioM.discover();
        Puzzles.paperPopup("THE FIRST INSPECTION PRINT", `
          <p>A straight-on print of the empty porch. The number 17 sits clearly above the handle.</p>
          <p>The back is marked <b>NOV 14 · VACANT</b>, eleven years ago. Under the date: <em>Photograph the plate before the test run.</em></p>`);
      } else {
        Dialogue.say("The first print still has the address. It predates the copier's mistake.");
      }
    },
    swin() {
      Dialogue.say(Dialogue.pick("swin", [
        "The street below. My footprints on the path, and beside them a second set I don't remember making.",
        "From up here the porch light's circle looks smaller. The dark around it looks organized.",
        "Rain starting. The drops hit the glass and slide sideways. Sideways.",
      ]));
    },
    drawer1() {
      if (DoorBackplate.readNote()) return;
      Dialogue.say(Dialogue.pick("sdrawer", [
        "Pencils, string, a broken watch. The watch says 8:17. Naturally.",
        "Receipts. All groceries, all the same four items, week after week: milk, bread, apples, batteries.",
        "Empty envelopes addressed to number 17. No street on any of them.",
      ]));
    },
  },

  /* ============ BASEMENT ============ */
  basement: {
    "sluice-inlet"() { SluiceEscape.enter("basement"); },
    "qc-entry"() { QuietCircuitRoom.actions["qc-entry"](); },
    "hd-enter"() { DocketRoom.actions["hd-enter"](); },
    "sluice-coil"() { SluiceEscape.coil(); },
    projectionentry() { Annex.openEntrance("basement"); },
    goup() {
      if (State.flag("finalOpen") && !ReturnDelivery.active()) { Dialogue.say("No. It's ahead of me now, not behind."); return; }
      Rooms.goto("hallway");
    },
    breaker() {
      const power = () => {
        if (State.flag("basementPower") || State.get().room !== "basement") return;
        State.setFlag("basementPower");
        Game.refreshHUD();
        AudioM.flicker();
        setTimeout(() => AudioM.unlock(), 250);
        Rooms.goto("basement", [
          "The breaker slams up. The pendant hums.",
          "Four monitors fade in. Four rooms. Four different times of the same evening.",
        ]);
      };
      if (DeadFeed.open(power)) return;
      if (!State.flag("basementPower")) power();
      else Dialogue.say("The breaker hums, warm under my hand. The house drinks quietly.");
    },
    mon0() { Investigation.openMonitor(0); },
    mon1() { Investigation.openMonitor(1); },
    mon2() { Investigation.openMonitor(2); },
    mon3() { Investigation.openMonitor(3); },
    "gate-carrier"() { GateNegative.inspect(); },
    receiver() {
      if (!GateNegative.evidenceReady()) return;
      if (DocketRoom.pending()) { Survey.work("receiver"); return; }
      if (!GateNegative.open() && !ReferenceReplay.open()) Survey.work("receiver");
    },
    "cam03-strip"() { ReferenceReplay.openStrip(); },
    "handoff-lift-return": SurveyHandoff.climb,
    "office-line"() { OfficeReport.deck(); },
    mon5() {
      if (ReturnDelivery.active()) { ReturnDelivery.streetFeed(); return; }
      if (State.foundSecret("cam05")) {
        AudioM.discover();
        Puzzles.paperPopup("A FIFTH MONITOR", `
          <p>Unplugged, tilted face down on the floor. Its label: <b>CAM 05: STREET</b>.</p>
          <p>There is no fifth camera anywhere in this house pointing at the street.</p>
          <p class="dim">The plug lies a hand's width from the socket. Deliberately out of reach, or deliberately close.</p>`);
      } else {
        Dialogue.say("CAM 05: STREET. Unplugged. I'm not plugging it in. Probably.");
      }
    },
    "brass-lug"() { BrassReaderPuzzle.take("lug"); },
    keypad() {
      if (State.flag("keypadSolved")) { Dialogue.say("The keypad glows a settled green."); return; }
      const onSolve = () => {
        State.setFlag("keypadSolved");
        State.setObjective("final_door");
        Dialogue.say([
          "8:17. The hour every clock in this house agreed to keep.",
          "Something disengages inside the door. The knocker is waiting.",
        ]);
        Rooms.render();
      };
      if (DoorBackplate.open(onSolve)) return;
      Puzzles.keypad({
        title: "THE KEYPAD",
        prompt: "Three digits. Scratched above it: “WHEN DID THE HOUSE STOP?”",
        code: PUZZLE_CONFIG.keypad817.code,
        hints: HINTS.basement, onSolve,
      });
    },
    mdoor() {
      if (State.flag("keypadSolved") && !Investigation.ready()) {
        Puzzles.paperPopup("THE SEALED DOOR", `<p>A second catch holds it shut. A card in its slot reads: <em>The record is incomplete.</em></p><p>${Investigation.objective() || "Return to the recorder."}</p>`);
      } else if (State.flag("finalOpen")) {
        Rooms.goto("memory");
      } else if (State.flag("keypadSolved")) {
        if (!Survey.guard("cut")) return;
        if (FoldStair.pending()) return FoldStair.gate();
        Puzzles.knockDoor();
      }
      else Dialogue.say(Dialogue.pick("mdoor1", [
        "Sealed steel. The keypad beside it blinks red, politely.",
        "The door is warm. Every locked thing in this house is warm.",
        "Not without the keypad's blessing.",
      ]));
    },
    boiler() {
      if (DeadFeed.inspect("gauge")) return;
      Dialogue.say(Dialogue.pick("boiler", [
        "The boiler is cold, but the pipes above it are warm. The heat is coming from somewhere else.",
        "The pressure gauge needle rests at 17. The gauge goes up to 15.",
      ]));
    },
  },

  ...Annex.actions,
  ...Bedrooms.actions,

  /* ============ MEMORY ============ */
  memory: {
    "minute-entry": MinuteCarrier.enter,
    returnbasement() {
      if (!ReturnDelivery.active()) return;
      AudioM.creakDoor();
      Rooms.goto("basement", "The fifth monitor is plugged in. A mark on the screen says it has three exposures waiting.");
    },
    machine() {
      if (ReturnDelivery.active()) {
        Dialogue.say("The reel keeps going past 8:18. I can leave it running now.");
        return;
      }
      if (Investigation.openReel()) return;
      if (!Survey.guard("splice")) return;
      const el = document.createElement("div");
      el.innerHTML = `
        <p>The master reel. Eleven years of the house's patient reconstruction, wound onto one spool labelled <b>NOV 14</b>.</p>
        ${SkyArchive.filed() ? "<p>The routing slip fits in a pocket on the reel case. There's a pocket for every room they moved. This one is marked <em>Return together</em>.</p>" : ""}
        ${MissingMinute.solved() ? "<p>Mara's intact proof can leave the room if you play past the cut. Burning the master stops the loop, but leaves the office with no correction.</p>" : ""}
        <p class="dim" style="margin-top:6px">Two switches. Green: <b>PLAY</b>, play the corrected inspection past the test impression. Red: <b>ERASE</b>, burn the master and stop the repeats.</p>
        <p style="margin-top:10px;font-style:italic">The copying head stays poised over the same place in the paper.</p>`;
      Popups.open({
        title: "THE MASTER RECORDING",
        bodyEl: el,
        buttons: [
          { label: "ERASE the evening", cls: "danger", onClick: () => Game.ending("erase") },
          { label: "PLAY: remember it", cls: "primary", onClick: () => Game.remember() },
        ],
      });
    },
    figure() {
      if (Survey.enabled()) return Dialogue.say("An extra stamp in the light. The genuine evidence card specifies the front gate of house 17 as the origin.");
      Dialogue.say(Dialogue.pick("figure", [
        "A square of light at the edge of the wall. The copier is trying to print a stamp where there is no page.",
        "Every pass stops just short of the same corner. The test impression is holding the reel at 8:17.",
      ]));
    },
    drawings() {
      if (Survey.enabled()) return Dialogue.say("The routing diagram shows a 12-frame leader and four genuine impressions of 9 frames each. The bad impression begins on the next frame.");
      Dialogue.say(Dialogue.pick("mdraw", [
        "A routing diagram. Four checked prints feed one corrected reel. A fifth path loops from the output straight back into the cutter.",
        "Four registration holes and one stamp in the margin. The margin never belonged to the property record.",
      ]));
    },
    smallcam() {
      if (Survey.enabled()) return Dialogue.say("The counter starts at zero and runs at 12 frames per second. The corrected confirmation comes a full minute after 8:17.");
      Dialogue.say("A red tally light. The lens is pointed at the splice, waiting for the corrected frame to reach it.");
    },
    bed() {
      if (Survey.work("splicer")) return;
      Dialogue.say("A low film inspection bench. The lamp above it has bleached a rectangle into the wood.");
    },
    "splice-back"() { SurveySplice.moveHead(-12); },
    "splice-fine-back"() { SurveySplice.moveHead(-1); },
    "splice-fine-forward"() { SurveySplice.moveHead(1); },
    "splice-forward"() { SurveySplice.moveHead(12); },
    "splice-mark"() { SurveySplice.mark(); },
    "splice-fit"() { SurveySplice.fit(); },
    "splice-gear"() { SurveySplice.gear(); },
    "splice-turns"() { SurveySplice.turns(); },
    "splice-run"() { SurveySplice.run(); },

  },
};
