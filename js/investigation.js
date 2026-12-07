/* The basement recorder compares a held reference with the physical house. */
const Investigation = (() => {
  const feeds = [
    { room: "porch", time: "6:52 PM", reference: "The porch light reaches the top step. The door and both windows are still." },
    {
      room: "kitchen", time: "7:46 PM", target: "kclock", object: "kitchen clock", after: "hallway",
      category: "Time", baseline: 17, changes: [18, 19],
      baselineText: "The kitchen clock reads 8:17.", changedText: minute => "The kitchen clock reads 8:" + minute + ".",
      lead: "Upstairs from the recorder, through the hall. Inspect the clock in the kitchen.",
      title: "A minute carried forward",
      evidence: "There is a nick in the minute hand, at the tip. It is the same clock. Someone tried to push it past 8:17, then scratched a warning on the back: 'Leave the door in the drawing.'",
    },
    {
      room: "hallway", time: "8:17 PM", target: "photo", object: "inspection plate",
      category: "Stamp", baseline: 4, changes: [5],
      baselineText: "Four inspection stamps sit inside the plate.", changedText: () => "A fifth stamp touches the left edge of the plate.",
      lead: "Go up to the hallway. Look behind the inspection plate.",
      title: "A stamp at the edge",
      evidence: "The extra stamp lifts away with the glass. The four original marks are inked into the paper. Under the mat, a note reads: 'Any stamp beyond this edge is part of the machine's test.'",
    },
    {
      room: "study", time: "9:03 PM", target: "type", object: "typewriter", after: "kitchen",
      category: "Writing", baseline: "NOV 14", changes: ["THE BED HIDES YOU"],
      baselineText: "The study slip says NOV 14.", changedText: line => "The slip says " + line + ".",
      lead: "Go to the study off the upstairs corridor. Read the typewriter slip.",
      title: "A rule left in the ribbon",
      evidence: "The ribbon carries a second line the camera can't see: 'If your room is crossed out, get under the bed. Let it finish checking the hall. Don't follow the footsteps.' Below it is a section drawing of the spare bedroom.",
    },
  ];
  const cases = [feeds[2], feeds[1], feeds[3]];
  const categories = ["Stamp", "Time", "Writing"];
  const trappedStages = ["search", "pursuit", "hidden", "clear", "caught"];

  function state() { return State.get().investigation; }
  function progress(room) { return state().cases[room] || ""; }
  function active(feed) {
    return !!feed.target && State.flag("act2") && (!feed.after || progress(feed.after) === "confirmed");
  }
  function value(room, baseline = false) {
    const feed = feeds.find(entry => entry.room === room);
    if (baseline || !active(feed)) return feed.baseline;
    const stage = progress(room) ? feed.changes.length - 1 : 0;
    return feed.changes[stage];
  }
  function ready() { return state().encounter === "restored" || !!State.flag("finalOpen"); }
  function trapped() {
    return State.get().room === "childroom" && trappedStages.includes(state().encounter);
  }
  const nextCase = () => cases.find(feed => progress(feed.room) !== "confirmed");

  function objective() {
    if (State.flag("finalOpen")) return null;
    if (ready()) return DoorBackplate.pending() ? DoorBackplate.objective()
      : State.flag("keypadSolved") ? "Use the return signal on the sealed door" : "Set the time on the keypad beside the sealed door";
    if (DeadFeed.pending()) return DeadFeed.objective();
    if (!State.flag("basementPower")) return State.flag("basementUnlocked") ? "Power the basement recorder with the breaker" : null;
    if (trapped()) {
      if (state().encounter === "caught") return "Return to the moment the room was copied";
      return state().encounter === "clear" ? "Slip out to the upstairs corridor" : "Stay out of the Collector's line of sight";
    }
    if (state().encounter === "escaped") return SkyArchive.objective() || "Knock the welcome rhythm on the upstairs wallpaper";
    const feed = nextCase();
    if (feed) {
      return progress(feed.room) === "reported" ? feed.lead
        : "Compare the " + ROOM_CONFIG[feed.room].name.slice(4) + " frames at the basement recorder";
    }
    if (State.flag("roomDeleted_child")) return "Knock the welcome rhythm on the upstairs wallpaper";
    return "Check the plans in the spare bedroom";
  }

  function hints() {
    if (State.flag("finalOpen")) return null;
    if (ready()) return DoorBackplate.pending() ? DoorBackplate.hints : State.flag("keypadSolved") ? HINTS.final_door : HINTS.basement;
    if (DeadFeed.pending()) return DeadFeed.hints;
    if (!State.flag("basementPower")) return State.flag("basementUnlocked") ? [
      "The recorder needs power before the screens can show you anything.",
      "Look at the box on the basement wall above the boiler.",
      "Throw the breaker on the left side of the Basement, then use the monitors.",
    ] : null;
    if (trapped()) {
      const phase = state().encounter;
      if (phase === "caught") return ["The previous impression is still available.", "Select the bed or the seam, then choose Retry the escape."];
      if (phase === "clear") return [
        "The footsteps are moving away from the doorway.",
        "The old frame is a seam of light on the right-hand wall.",
        "Click the seam or use the right arrow to slip out to the Upstairs Corridor.",
      ];
      return [
        "The section drawing showed a gap below the bed rail.",
        "Get under the bed before trying the seam in the wall.",
        phase === "hidden" ? "Select the bed again if the close-up is closed. Choose Hold still, then use the seam."
          : "Select the bed and choose Hold still. Once the footsteps recede, use the seam.",
      ];
    }
    if (state().encounter === "escaped" || State.flag("roomDeleted_child")) return HINTS.final_door;
    const feed = nextCase();
    if (!feed) return [
      "The Study ribbon described a room whose doorway could be crossed out.",
      "Look for the Spare Bedroom off the Upstairs Corridor.",
      "Inspect the plans taped to the Spare Bedroom wall, then choose Look at the doorway.",
    ];
    if (progress(feed.room) === "reported") return [
      "Your observation is filed. Check the object in person to confirm the report.",
      feed.lead,
      `Inspect the ${feed.object} in ${ROOM_CONFIG[feed.room].name.toLowerCase()}.`,
    ];
    return [
      "Use Compare on the recorder. On a wide screen, Same screen puts both frames in the same spot so you can switch between them.",
      `Choose Camera 0${feeds.indexOf(feed) + 1} · ${ROOM_CONFIG[feed.room].name.slice(4)}. Select a spot in either frame to look closer.`,
      `File a ${feed.category.toLowerCase()} anomaly on that channel, then follow the lead to the real object.`,
    ];
  }

  function openMonitor(index) {
    const shell = document.createElement("div");
    const { w, h } = GAME_CONFIG.stage;
    const fullView = [0, 0, w, h];
    const frames = [["current", "Current frame"], ["reference", "Reference frame"]];
    const compared = new Set();
    const captures = new Map();
    let current = index;
    let mode = "current";
    let view = fullView;
    let map = false;
    let category = "";
    let visibleFrame = "current";
    let sameScreen = false;
    let drag = null;
    let suppressedClick = null;
    const compactComparison = window.matchMedia("(max-width: 600px) and (orientation: portrait)");
    const lifetime = new AbortController();
    shell.innerHTML = `
      <div class="recorder-channels" role="group" aria-label="Camera channels">
        ${feeds.map((channel, i) => `<button type="button" class="btn small" data-channel="${i}">
          <span aria-hidden="true">0${i + 1}</span>${ROOM_CONFIG[channel.room].name.slice(4)}
        </button>`).join("")}
      </div>
      <div class="recorder-layout">
        <div class="recorder-viewer">
          <div class="recorder-modes" role="group" aria-label="Frame view">
            ${[...frames, ["compare", "Compare"]].map(([id, label]) =>
              `<button type="button" class="btn small" data-frame="${id}">${label}</button>`).join("")}
          </div>
          <div class="recorder-switches" hidden>
            <button type="button" class="btn small" data-recorder-layout aria-pressed="false">Same screen</button>
            <button type="button" class="btn small" data-recorder-flip hidden>Show reference</button>
          </div>
          <div class="recorder-screen">
            ${frames.map(([id, label]) => `<figure data-recording="${id}">
              <figcaption>${label}</figcaption>
              <button type="button" class="recorder-image" data-view-image="${id}" aria-describedby="recorder-zoom-instructions">
              </button>
            </figure>`).join("")}
          </div>
          <p id="recorder-zoom-instructions">Select a spot to zoom.</p>
          <button type="button" class="btn small" data-full-room>Full room</button>
        </div>
        <aside class="recorder-side" aria-label="Observation log">
          <p class="recorder-time"></p>
          <div class="recorder-report"></div>
          <p class="recorder-feedback" role="status"></p>
          <details class="recorder-transcript">
            <summary>Frame transcript</summary>
            <div class="recorder-description"></div>
          </details>
          <button type="button" class="btn small" data-map aria-expanded="false" aria-controls="recorder-map">Camera map</button>
          <div id="recorder-map" class="recorder-map" hidden>
            <b>Ground floor</b> · Porch ↔ Hallway ↔ Kitchen<br>
            <b>Upstairs</b> · Hallway ↑ Upstairs corridor → Study<br>
            <b>Below</b> · Hallway ↓ Basement recorder
          </div>
        </aside>
      </div>`;

    const screen = shell.querySelector(".recorder-screen");
    const report = shell.querySelector(".recorder-report");
    const feedback = shell.querySelector("[role=status]");
    const resetView = shell.querySelector("[data-full-room]");
    const flipButton = shell.querySelector("[data-recorder-flip]");
    const layoutButton = shell.querySelector("[data-recorder-layout]");
    const switches = shell.querySelector(".recorder-switches");
    const instructions = shell.querySelector("#recorder-zoom-instructions");
    const flipping = () => mode === "compare" && (compactComparison.matches || sameScreen);

    function applyView() {
      const detail = view !== fullView;
      resetView.disabled = !detail;
      screen.classList.toggle("is-zoomed", detail);
      instructions.textContent = detail ? "Drag or use arrow keys to pan." : "Select a spot to zoom.";
      for (const [id, label] of frames) {
        const button = screen.querySelector(`[data-view-image="${id}"]`);
        button.setAttribute("aria-label", (detail ? "Pan " : "Zoom ") + label.toLowerCase());
        button.firstElementChild?.setAttribute("viewBox", view.join(" "));
      }
    }

    function clampView(x, y, width, height) {
      view = [
        Math.round(Math.max(0, Math.min(w - width, x))),
        Math.round(Math.max(0, Math.min(h - height, y))),
        width, height,
      ];
      applyView();
    }

    function focusAt(x, y, frameWidth) {
      // Keep a close-up legible when each image takes half a phone screen.
      const width = Math.max(w / 8, Math.min(w / 4, Math.floor(frameWidth)));
      const height = width * h / w;
      clampView(x - width / 2, y - height / 2, width, height);
    }

    function drawFrames() {
      const feed = feeds[current];
      const flip = flipping();
      // If orientation hides a focused frame/control, keep keyboard and
      // assistive input on a visible control instead of falling to the page.
      const focused = document.activeElement;
      const focusedFrame = focused?.dataset.viewImage;
      screen.classList.toggle("comparing", mode === "compare" && !flip);
      screen.classList.toggle("flipping", flip);
      switches.hidden = mode !== "compare";
      layoutButton.hidden = compactComparison.matches;
      layoutButton.setAttribute("aria-pressed", String(sameScreen));
      flipButton.hidden = !flip;
      if (flip) flipButton.textContent = visibleFrame === "current" ? "Show reference" : "Show current";
      shell.querySelectorAll("[data-frame]").forEach(btn =>
        btn.setAttribute("aria-pressed", btn.dataset.frame === mode)
      );
      const transcript = shell.querySelector(".recorder-description");
      transcript.replaceChildren();
      for (const [id, label] of frames) {
        const figure = screen.querySelector(`[data-recording="${id}"]`);
        const inView = mode === "compare" || mode === id;
        figure.hidden = !inView || (flip && visibleFrame !== id);
        if (!inView) continue;
        const reference = id === "reference";
        const reading = value(feed.room, reference);
        const key = [feed.room, id, reading].join("|");
        if (!captures.has(key)) captures.set(key, Rooms.cameraFrame(feed.room, reading));
        figure.querySelector("button").replaceChildren(captures.get(key));

        const line = document.createElement("p");
        const text = !feed.target ? feed.reference
          : reference || !active(feed) ? feed.baselineText : feed.changedText(reading);
        line.textContent = mode === "compare" ? label + " — " + text : text;
        transcript.appendChild(line);
      }
      applyView();
      if (mode === "compare" && (!flip || visibleFrame === "reference")) compared.add(feed.room);
      if (flip && focusedFrame && focusedFrame !== visibleFrame) {
        screen.querySelector(`[data-view-image="${visibleFrame}"]`).focus({preventScroll:true});
      } else if (mode === "compare" && ((focused === layoutButton && layoutButton.hidden)
        || (focused === flipButton && flipButton.hidden))) {
        (flip ? flipButton : layoutButton).focus({preventScroll:true});
      }
    }

    function drawReport() {
      const feed = feeds[current];
      const status = progress(feed.room);
      report.innerHTML = status === "confirmed" ? "<p>Evidence confirmed in the field.</p>"
        : status === "reported" ? `<p tabindex="-1">Report filed. ${feed.lead}</p>`
        : `<form><label for="recorder-category">What changed?</label>
          <select id="recorder-category" required><option value="">Select category</option>${categories.map(option => `<option${category === option ? " selected" : ""}>${option}</option>`).join("")}</select>
          <button class="btn small primary" type="submit">Record anomaly</button></form>`;
    }

    function selectChannel() {
      const feed = feeds[current];
      if (!state().checked.includes(feed.room)) {
        state().checked.push(feed.room);
        State.save();
      }
      shell.querySelectorAll("[data-channel]").forEach((btn, i) => btn.setAttribute("aria-pressed", i === current));
      shell.querySelector(".recorder-time").textContent = "Reference · " + feed.time;
      drawFrames();
      drawReport();
    }

    shell.addEventListener("click", event => {
      const btn = event.target.closest("button");
      if (!btn) return;
      if (event.detail && suppressedClick === btn) { suppressedClick = null; return; }
      if (btn.hasAttribute("data-channel")) {
        current = Number(btn.dataset.channel);
        mode = "current";
        visibleFrame = "current";
        view = fullView;
        category = "";
        feedback.textContent = "";
        selectChannel();
      } else if (btn.dataset.frame) {
        mode = btn.dataset.frame;
        if (mode !== "compare") visibleFrame = mode;
        if (mode === "reference") compared.add(feeds[current].room);
        feedback.textContent = "";
        drawFrames();
      } else if (btn === layoutButton && mode === "compare" && !compactComparison.matches) {
        sameScreen = !sameScreen;
        drawFrames();
      } else if (btn === flipButton && flipping()) {
        visibleFrame = visibleFrame === "current" ? "reference" : "current";
        feedback.textContent = "";
        drawFrames();
      } else if (btn.hasAttribute("data-full-room")) {
        view = fullView;
        applyView();
        shell.querySelector(`[data-frame="${mode}"]`).focus({ preventScroll: true });
      } else if (btn.dataset.viewImage) {
        const [x, y, width, height] = view;
        const bounds = btn.firstElementChild.getBoundingClientRect();
        const nx = event.detail ? (event.clientX - bounds.left) / bounds.width : .5;
        const ny = event.detail ? (event.clientY - bounds.top) / bounds.height : .5;
        focusAt(x + nx * width, y + ny * height, bounds.width);
      } else if (btn.hasAttribute("data-map")) {
        map = !map;
        btn.setAttribute("aria-expanded", map);
        shell.querySelector(".recorder-map").hidden = !map;
      }
    });
    // Pointer capture starts only after a real movement. A short touch
    // remains a normal zoom/recenter click rather than also panning.
    screen.addEventListener("pointerdown", event => {
      suppressedClick = null;
      const btn = event.target.closest("[data-view-image]");
      if (!btn || event.button !== 0 || !event.isPrimary || view === fullView) return;
      const box = btn.firstElementChild.getBoundingClientRect();
      if (box.width && box.height) drag = {btn, id: event.pointerId, x: event.clientX, y: event.clientY, box, start: view, moved: false};
    });
    screen.addEventListener("pointermove", event => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      if (!drag.moved) { drag.btn.setPointerCapture(event.pointerId); drag.moved = true; }
      const [x,y,width,height] = drag.start;
      clampView(x-dx*width/drag.box.width, y-dy*height/drag.box.height, width, height);
    });
    const releaseDrag = event => {
      if (!drag || drag.id !== event.pointerId) return;
      if (drag.moved) suppressedClick = drag.btn;
      drag = null;
    };
    window.addEventListener("pointerup", releaseDrag, {signal:lifetime.signal});
    window.addEventListener("pointercancel", releaseDrag, {signal:lifetime.signal});
    compactComparison.addEventListener("change", drawFrames, {signal:lifetime.signal});
    screen.addEventListener("keydown", event => {
      const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const step = steps[event.key];
      if (!step || !event.target.matches("[data-view-image]")) return;
      event.preventDefault();
      event.stopPropagation();
      const [x, y, width, height] = view;
      if (view === fullView) {
        focusAt(w * (.5 + step[0] * .25), h * (.5 + step[1] * .25), event.target.getBoundingClientRect().width);
      } else {
        clampView(x + width * .4 * step[0], y + height * .4 * step[1], width, height);
      }
    });
    report.addEventListener("change", event => {
      category = event.target.value;
      feedback.textContent = "";
    });
    report.addEventListener("submit", event => {
      event.preventDefault();
      const feed = feeds[current];
      if (active(feed) && !compared.has(feed.room)) {
        feedback.textContent = "Open the reference frame before filing a report.";
      } else if (active(feed) && !progress(feed.room) && category === feed.category) {
        state().cases[feed.room] = "reported";
        State.save();
        AudioM.discover();
        feedback.textContent = "";
        drawFrames();
        drawReport();
        report.querySelector("p").focus();
        Game.refreshHUD();
      } else {
        AudioM.error();
        feedback.textContent = "The comparison doesn't support that report. Switch frames and check again.";
      }
    });
    selectChannel();
    const title = "BASEMENT RECORDER";
    Popups.open({ title, className: "recorder-panel", bodyEl: shell, ...Game.puzzleGuide({ title, hints }),
      onClose: () => lifetime.abort() });
  }

  function inspect(room, target) {
    const feed = cases.find(entry => entry.room === room && entry.target === target);
    if (!feed || !active(feed) || (room === "kitchen" && State.flag("falseKitchen"))) return false;
    const status = progress(room);
    if (status === "reported") {
      state().cases[room] = "confirmed";
      State.setCheckpoint(feed.title);
      AudioM.discover();
    }
    if (progress(room) === "confirmed") {
      Puzzles.paperPopup(feed.title.toUpperCase(), `<p>${feed.evidence}</p><p class="dim">${objective() || ""}</p>`);
      return true;
    }
    return false;
  }

  function journal() {
    if (!State.flag("basementPower")) return "";
    return `<div class="investigation-journal"><h3>Recorder log</h3>
      ${cases.filter(feed => progress(feed.room)).map(feed => `<h4>${ROOM_CONFIG[feed.room].name} · ${feed.category}</h4>
        <p>${progress(feed.room) === "confirmed" ? feed.evidence : feed.lead}</p>`).join("")}
      <p class="dim">${objective() || "The recording is ready for the sealed door."}</p></div>`;
  }

  function maybeDelete() {
    if (state().encounter || !cases.every(feed => progress(feed.room) === "confirmed")) return false;
    if ((!Survey.referenceOptional() && !Survey.guard("reference")) || !Survey.guard("west")) return true;
    const body = document.createElement("div");
    body.innerHTML = "<p>The bed in the section drawing stands clear of the floor. Red pencil marks the gap behind its footboard. Whoever surveyed this room wanted that clearance recorded.</p><p>On the next sheet, the doorway stops at the wallpaper. An ink smear trails out of the seam.</p>";
    Popups.open({
      title: "THE LAST DRAWING", bodyEl: body,
      buttons: [{ label: "Look at the doorway", cls: "primary", onClick() {
        state().encounter = "search";
        if (State.flag("collectorRunRequired")) State.get().flags["collector-run-armed"]=true;
        State.setFlag("roomDeleted_child", true);
        Rooms.render();
        Game.refreshHUD();
        AudioM.footsteps(3);
        RoomFeedback.clear();
        Dialogue.clear();
        Dialogue.say("The door folds flat. Something scrapes the skirting in short, uneven bursts. The bed is between it and me.");
      } }],
    });
    return true;
  }

  function bed() {
    if (!trapped()) return false;
    if (state().encounter === "caught") { caught(); return true; }
    if (state().encounter === "clear") {
      Dialogue.say("The footsteps are outside now. I can reach the seam where the door was.");
      return true;
    }
    if (state().encounter !== "hidden") {
      state().encounter = "hidden";
      State.save();
      Rooms.render();
      Dialogue.clear();
      Dialogue.say("I slide below the bed rail. It can see the doorway from there. It cannot see me.");
    }
    const body = document.createElement("div");
    body.append(PixelRoom.bed());
    const line = document.createElement("p");
    line.textContent = "Thin joints stop flexing just beyond the rail. The shadow swings over the floor and holds.";
    body.append(line);
    Popups.open({
      title: "UNDER THE BED",
      bodyEl: body,
      buttons: [{ label: "Hold still", cls: "primary", onClick() {
        state().encounter = "clear";
        State.save();
        Rooms.render();
        Game.refreshHUD();
        AudioM.footsteps(2);
        Dialogue.clear();
        Dialogue.say("The footsteps recede. The outline of the door is still there. Now.");
      } }],
    });
    return true;
  }

  function caught() {
    Popups.open({
      title: "THE COPY CLOSES",
      bodyHTML: "<p>The Collector reaches the seam first. Its shadow closes over the frame.</p><p>The previous impression still holds. Return to the room before the chase.</p>",
      buttons: [{ label: "Retry the escape", cls: "primary", onClick() {
        state().encounter = "search";
        State.save();
        Rooms.render();
        Game.refreshHUD();
        Dialogue.say("The copy opens at the moment the door went flat. The bed is still within reach.");
      } }],
    });
  }

  function leave() {
    if (!trapped()) return false;
    if (state().encounter === "caught" || state().encounter === "pursuit") {
      state().encounter = "caught";
      State.save();
      Rooms.render();
      Game.refreshHUD();
      AudioM.woodCatch();
      Dialogue.clear();
      caught();
      return true;
    }
    if (state().encounter !== "clear") {
      state().encounter = "pursuit";
      State.save();
      Rooms.render();
      Dialogue.clear();
      AudioM.dread();
      Dialogue.say("It turns toward the seam. I back away before it reaches me. The bed is still between us.");
      return true;
    }
    if (CollectorRun.start()) return true;
    return finishCollector();
  }

  function finishCollector(evidence) {
    // The safe destination and the encounter phase must survive a reload together.
    state().encounter = "escaped";
    State.setRoom("landing");
    if (evidence) State.setCheckpoint("Mara’s bell line misled the Collector.");
    Rooms.render();
    Game.refreshHUD();
    Dialogue.clear();
    Dialogue.say([
      evidence || "I pull through the seam. The wall gives back a knock from somewhere below me.",
      "The room is in the house somewhere. I should see what it put downstairs in its place.",
    ]);
    return true;
  }

  function restored() {
    if (state().encounter !== "escaped") return;
    state().encounter = "restored";
    State.setCheckpoint("The spare bedroom is back. The recording has somewhere to go.");
    State.setObjective("final_door");
  }

  function recover() {
    // Earlier saves may already have an open final door or a randomized deletion.
    if (State.get().room === "childroom" && State.flag("roomDeleted_child") && !trapped()) {
      State.setRoom("landing");
    }
  }

  const reelFrames = [
    { title: "Before the extra copy", line: "Four impressions show one checked address. At 8:17 the copying head stamps the edge. The new mark is nowhere near the original page.", pitch: 6, next: "Follow the extra stamp" },
    { title: "The address in the margin", line: "The margin says COPY instead of HOUSE. The machine draws a line through number 17, then begins filing the rooms as if they were scraps.", pitch: 13, next: "Follow the red line" },
    { title: "One minute after", line: "An undamaged strip reaches 8:18. The real address is still on it. The machine has been turning back just before that frame for eleven years.", pitch: 25, next: "Return to the switches" },
  ];

  function openReel() {
    if (MinuteCarrier.handleReel()) return true;
    const index = state().reel;
    const frame = reelFrames[index];
    if (!frame) return false;
    if (MissingMinute.open(() => {
      if (state().reel !== index) return;
      state().reel++;
      State.save();
      Game.refreshHUD();
      if (state().reel === reelFrames.length) RoomActions.memory.machine();
      else openReel();
    })) return true;
    const cells = [];
    for (let y = 0; y < 140; y += frame.pitch) {
      for (let x = 0; x < 300; x += frame.pitch) {
        const stamp = x >= 113 && x < 183 && y >= 29 && y < 112;
        const strike = y >= 91 && y < 111 && x >= 100 && x < 212;
        const lit = 1 - Math.min(1, Math.hypot(x - 152, y - 79) / 166);
        const color = stamp || strike ? "#242019" : lit > 0.52 ? "#a37a47" : lit > 0.27 ? "#674a31" : "#382b26";
        cells.push(`<rect x="${x}" y="${y}" width="${frame.pitch}" height="${frame.pitch}" fill="${color}"/>`);
      }
    }
    Popups.open({
      title: frame.title,
      className: "reel-panel",
      bodyHTML: `<svg class="reel-frame" viewBox="0 0 300 140" aria-hidden="true">${cells.join("")}</svg><p>${frame.line}</p>`,
      buttons: [{ label: frame.next, cls: "primary", onClick(handle) {
        if (state().reel !== index) return;
        state().reel++;
        State.save();
        Popups.close(handle);
        if (state().reel === reelFrames.length) RoomActions.memory.machine();
        else openReel();
      } }],
    });
    return true;
  }

  return { value, active, progress, openMonitor, inspect, journal, ready, objective, hints,
    maybeDelete, trapped, bed, leave, finishCollector, restored, recover, openReel, encounter: () => state().encounter };
})();
