/* The basement recorder compares a held reference with the physical house. */
const Investigation = (() => {
  const feeds = [
    { room: "porch", time: "6:52 PM", reference: "A car pulls up. A child waves toward the door." },
    {
      room: "kitchen", time: "7:46 PM", target: "kclock", after: "hallway",
      category: "Time", baseline: 17, changes: [18, 19],
      baselineText: "The kitchen clock reads 8:17.", changedText: minute => "The kitchen clock reads 8:" + minute + ".",
      lead: "Upstairs from the recorder, through the hall. Inspect the clock in the kitchen.",
      title: "A minute carried forward",
      evidence: "There is a nick in the minute hand, at the tip. It is the same clock. Someone tried to push it past 8:17, then scratched a warning on the back: 'Leave the door in the drawing.'",
    },
    {
      room: "hallway", time: "8:17 PM", target: "photo",
      category: "Figure", baseline: 4, changes: [5],
      baselineText: "There are four people in the photograph.", changedText: () => "A fifth figure stands at the left edge.",
      lead: "Go up to the hallway. Look behind the family photograph.",
      title: "A place at the edge",
      evidence: "Behind the glass there is a pencil line running around the visitor's sleeve. On the back, a child's hand: 'I drew you in because they said you weren't here.' The line goes right through the edge of the mount.",
    },
    {
      room: "study", time: "9:03 PM", target: "type", after: "kitchen",
      category: "Writing", baseline: "NOV 14", changes: ["THE BED HIDES YOU"],
      baselineText: "The study slip says NOV 14.", changedText: line => "The slip says " + line + ".",
      lead: "Go to the study off the upstairs corridor. Read the typewriter slip.",
      title: "A rule left in the ribbon",
      evidence: "The ribbon carries a second line the camera can't see: 'If your room is crossed out, get under the bed. Let it finish checking the hall. Don't follow the footsteps.' Below it is a sketch of the child's room.",
    },
  ];
  const cases = [feeds[2], feeds[1], feeds[3]];
  const categories = ["Figure", "Time", "Writing"];
  const encounterStages = ["search", "pursuit", "hidden", "clear", "escaped", "restored"];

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
    return State.get().room === "childroom" && encounterStages.slice(0, 4).includes(state().encounter);
  }

  function objective() {
    if (ready() || !State.flag("basementPower")) return null;
    if (trapped()) return state().encounter === "clear" ? "Slip out to the upstairs corridor" : "Stay out of the Retriever's line of sight";
    if (state().encounter === "escaped") return SkyArchive.objective() || "Knock the welcome rhythm on the upstairs wallpaper";
    const feed = cases.find(entry => progress(entry.room) !== "confirmed");
    if (feed) {
      return progress(feed.room) === "reported" ? feed.lead
        : "Compare the " + ROOM_CONFIG[feed.room].name.slice(4) + " frames at the basement recorder";
    }
    if (State.flag("roomDeleted_child")) return "Knock the welcome rhythm on the upstairs wallpaper";
    return "Check the drawings in the child's room";
  }

  function openMonitor(index) {
    const shell = document.createElement("div");
    let current = index;
    let reference = false;
    let feedback = "";
    let map = false;
    const compared = new Set();
    function paint() {
      const feed = feeds[current];
      const status = progress(feed.room);
      const baseline = reference || !active(feed);
      const text = feed.target
        ? baseline ? feed.baselineText : feed.changedText(value(feed.room))
        : feed.reference;
      shell.innerHTML = `
        <div class="recorder-head"><span>SERVICE RECORDER · NOV 14</span><b>${feed.time}</b></div>
        <div class="recorder-channels" aria-label="Camera channels">
          ${feeds.map((channel, i) => `<button type="button" class="btn small" data-channel="${i}" aria-pressed="${i === current}">0${i + 1} · ${ROOM_CONFIG[channel.room].name.slice(4)}${state().checked.includes(channel.room) ? " ✓" : ""}</button>`).join("")}
        </div>
        <div class="recorder-screen">${Rooms.cameraCrop(feed.room, reference)}</div>
        <p class="recorder-description">${text}</p>
        <div class="recorder-channels">
          <button class="btn small" data-frame="current" aria-pressed="${!reference}">Current frame</button>
          <button class="btn small" data-frame="reference" aria-pressed="${reference}">Reference frame</button>
          <button class="btn small" data-map aria-expanded="${map}">Camera map</button>
        </div>
        ${map ? '<div class="recorder-map"><b>Ground floor</b> · Porch ↔ Hallway ↔ Kitchen<br><b>Upstairs</b> · Hallway ↑ Upstairs corridor → Study<br><b>Below</b> · Hallway ↓ Basement recorder</div>' : ""}
        <div class="recorder-report">
          ${status === "confirmed" ? "<p>Evidence confirmed in the field.</p>"
            : status === "reported" ? `<p>Report filed. ${feed.lead}</p>`
            : `<form><label for="recorder-category">What changed?</label>
              <select id="recorder-category" required><option value="">Choose a category</option>${categories.map(category => `<option>${category}</option>`).join("")}</select>
              <button class="btn small primary" type="submit">Record anomaly</button></form>`}
          <p role="status">${feedback}</p>
        </div>`;
    }
    function markChecked() {
      const room = feeds[current].room;
      if (state().checked.includes(room)) return;
      state().checked.push(room);
      State.save();
    }
    shell.addEventListener("click", event => {
      const btn = event.target.closest("button");
      if (!btn) return;
      if (btn.hasAttribute("data-channel")) {
        current = Number(btn.dataset.channel);
        reference = false;
        feedback = "";
        markChecked();
      } else if (btn.dataset.frame) {
        reference = btn.dataset.frame === "reference";
        if (reference) compared.add(feeds[current].room);
      } else if (btn.hasAttribute("data-map")) {
        map = !map;
      } else return;
      paint();
      shell.querySelector(btn.hasAttribute("data-channel") ? `[data-channel="${current}"]`
        : btn.dataset.frame ? `[data-frame="${btn.dataset.frame}"]` : "[data-map]").focus();
    });
    shell.addEventListener("submit", event => {
      event.preventDefault();
      const feed = feeds[current];
      const category = shell.querySelector("select").value;
      if (active(feed) && !compared.has(feed.room)) {
        feedback = "Open the reference frame before filing a report.";
      } else if (active(feed) && !progress(feed.room) && category === feed.category) {
        state().cases[feed.room] = "reported";
        State.save();
        AudioM.discover();
        feedback = "Report saved to your notes.";
        reference = false;
        Game.refreshHUD();
      } else {
        AudioM.error();
        feedback = "The comparison doesn't support that report. Switch frames and check again.";
      }
      paint();
      (shell.querySelector("select") || shell.querySelector("[data-frame=current]")).focus();
    });
    markChecked();
    paint();
    Popups.open({ title: "BASEMENT RECORDER", className: "recorder-panel", bodyEl: shell });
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
    const body = document.createElement("div");
    body.innerHTML = "<p>The bed in the drawing has a red line underneath it. So does the bed beside me. A panel on the skirting lifts just enough for someone to slide underneath.</p><p>In the next drawing, the doorway is already paper. A long shape is coming through it.</p>";
    Popups.open({
      title: "THE LAST DRAWING", bodyEl: body,
      buttons: [{ label: "Look at the doorway", cls: "primary", onClick() {
        state().encounter = "search";
        State.setFlag("roomDeleted_child", true);
        Rooms.render();
        Game.refreshHUD();
        AudioM.footsteps(3);
        document.querySelectorAll(".mission-toast").forEach(toast => toast.remove());
        Dialogue.clear();
        Dialogue.say("The door folds flat. Footsteps at the far wall. The bed is between me and whatever has come to check this room.");
      } }],
    });
    return true;
  }

  function bed() {
    if (!trapped()) return false;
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
    Popups.open({
      title: "UNDER THE BED",
      bodyHTML: "<p>Two shoes stop at the rail. The shadow swings over the floor and holds. Wait until its weight moves away.</p>",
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

  function leave() {
    if (!trapped()) return false;
    if (state().encounter !== "clear") {
      state().encounter = "pursuit";
      State.save();
      Rooms.render();
      Dialogue.clear();
      AudioM.dread();
      Dialogue.say("It turns toward the seam. I back away before it reaches me. The bed is still between us.");
      return true;
    }
    // The safe destination and the encounter phase must survive a reload together.
    state().encounter = "escaped";
    State.setRoom("landing");
    Rooms.render();
    Game.refreshHUD();
    Dialogue.clear();
    Dialogue.say([
      "I pull through the seam. The wall gives back a knock from somewhere below me.",
      "The room is in the house somewhere. I should see what it put downstairs in its place.",
    ]);
    return true;
  }

  function restored() {
    if (state().encounter !== "escaped") return;
    state().encounter = "restored";
    State.setCheckpoint("The child’s room is back. The recording has somewhere to go.");
    State.setObjective("final_door");
  }

  function recover() {
    // Earlier saves may already have an open final door or a randomized deletion.
    if (State.get().room === "childroom" && State.flag("roomDeleted_child") && !trapped()) {
      State.setRoom("landing");
    }
  }

  const reelFrames = [
    { title: "Before the photograph", line: "Four chairs match. The one against the wall doesn't. A small hand drags it to the table.", pitch: 6, next: "Follow the fifth chair" },
    { title: "The name in the margin", line: "My own initials. I remember gripping the pencil with two hands. The father is rubbing the letters out, but he leaves the chair where it is.", pitch: 13, next: "Follow the hand" },
    { title: "One minute after", line: "The little girl draws my sleeve outside the photograph. Somewhere off the film, I hear her ask whether I know the way home.", pitch: 25, next: "Return to the switches" },
  ];

  function openReel() {
    const index = state().reel;
    const frame = reelFrames[index];
    if (!frame) return false;
    const cells = [];
    for (let y = 0; y < 140; y += frame.pitch) {
      for (let x = 0; x < 300; x += frame.pitch) {
        const chair = x >= 118 && x < 183 && y >= 30 && y < 119;
        const seat = x >= 100 && x < 212 && y >= 89 && y < 110;
        const lit = 1 - Math.min(1, Math.hypot(x - 152, y - 79) / 166);
        const color = chair || seat ? "#242019" : lit > 0.52 ? "#a37a47" : lit > 0.27 ? "#674a31" : "#382b26";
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

  return { value, active, progress, openMonitor, inspect, journal, ready, objective,
    maybeDelete, trapped, bed, leave, restored, recover, openReel, encounter: () => state().encounter };
})();
