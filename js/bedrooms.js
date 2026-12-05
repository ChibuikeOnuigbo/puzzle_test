/* The printed studies in the front bedroom test the west doorway's routing. */
const Bedrooms = (() => {
  const frames = [
    { id: "brass", name: "Brass", art: '<path d="M7 54V27l35-18 33 18v27Z" fill="#594637"/><path d="M37 54V37h11v17M14 29l28-15 26 15" fill="none" stroke="#c49966" stroke-width="3"/>' },
    { id: "oak", name: "Oak", art: '<path d="M7 56V31l20-19 16 15 17-17 17 20v26Z" fill="#394740"/><path d="M5 51q26-17 42-10t32-5M11 33l21-8" fill="none" stroke="#a9ae84" stroke-width="3"/>' },
    { id: "glass", name: "Glass", art: '<path d="M12 55V42h14V31h15V20h16V10h16v45Z" fill="#3e4245"/><path d="M12 43h14V31h15V20h16V10h16M11 31l48-25" fill="none" stroke="#b7beb2" stroke-width="2.5"/>' },
  ];

  function caseFile() {
    // The kitchen counts were generated with the visit and are already saved.
    const offset = (Number(State.get().counts?.code) || 0) % frames.length;
    const [first, second, forged] = frames.map((_, i) => frames[(i + offset) % frames.length]);
    return {
      forged,
      claims: {
        [first.id]: `The ${second.name} frame tells the truth.`,
        [second.id]: `The ${forged.name} frame is lying.`,
        [forged.id]: `The ${first.name} frame is lying.`,
      },
    };
  }

  function frameArt(frame, x, y) {
    return `<g transform="translate(${x} ${y})">
      <rect x="4" y="6" width="102" height="116" fill="#171510" opacity=".8"/>
      <rect width="102" height="116" fill="#48372c" stroke="#251d17" stroke-width="4"/>
      <rect x="7" y="7" width="88" height="102" fill="#b7a384" stroke="#82674e" stroke-width="2"/>
      <rect x="11" y="13" width="80" height="67" fill="#898473"/>
      <g transform="translate(8 15)">${frame.art}</g>
      <path d="M29 88h44v16H29Z" fill="#332a23"/>
      <text x="51" y="99" fill="#e1c6a0" text-anchor="middle" font-family="Georgia" font-size="10">${frame.name}</text>
    </g>`;
  }

  function art() {
    return `<g id="v_witnesses">${frames.map((frame, i) => frameArt(frame, 359 + i * 128, 158 + (i === 1 ? 10 : 0))).join("")}
      <path d="M465 291h141v28H465Z" fill="#44382b" stroke="#a28a64" stroke-width="1.4"/>
      <text x="535" y="309" fill="#d6bd95" text-anchor="middle" font-size="10" font-family="Georgia">ONE FALSE STATEMENT</text>
    </g>`;
  }

  function vacancyFile() {
    const offset = (Number(State.get().counts?.code) || 0) % 5;
    const offsets = [3, -2, 4, -3, 1];
    const trueMinutes = [2, 6, 11, 15, 17];
    return offsets.map((rate, index) => {
      const minute = trueMinutes[(index + offset) % trueMinutes.length];
      const printed = 8 * 60 + minute + rate;
      const reading = `${Math.floor(printed / 60)}:${String(printed % 60).padStart(2, "0")}`;
      return { strip: "ABCDE"[index], rate, minute, reading };
    });
  }

  function openRegister() {
    if (State.flag("vacancyRegister")) {
      Puzzles.paperPopup("THE VACANCY REGISTER", "<p><b>PROPERTY 17 · BUILDING EMPTY.</b></p><p>The four field strips are filed. The extra strip was made at 8:17 in the Projection Booth. Its stamp committed the duplicate since the cutting head never reset.</p>");
      return;
    }
    const files = vacancyFile();
    State.setFlag("vacancyRegisterSeen");
    const body = document.createElement("div");
    body.className = "vacancy-register";
    body.innerHTML = `<p>Four checks recorded the property empty. The last permissible inspection ended at <b>8:16 PM</b>. The copier fed in a fifth strip after that. Account for the clock errors and mark the test strip.</p>
      <table><thead><tr><th scope="col">Strip</th><th scope="col">Printed time</th><th scope="col">Clock error</th><th scope="col">Mark</th></tr></thead>
      <tbody>${files.map(({ strip, rate, reading }) => `<tr><th scope="row">${strip}</th><td>${reading} PM</td>
        <td>${Math.abs(rate)} min ${rate > 0 ? "fast" : "slow"}</td>
        <td><button class="btn small" type="button" data-test-strip="${strip}" aria-label="Mark strip ${strip} as the test">Test</button></td></tr>`).join("")}</tbody></table>
      <p role="status"></p>`;
    const title = "THE VACANCY REGISTER";
    const handle = Popups.open({ title, bodyEl: body, className: "witness-panel", ...Game.puzzleGuide({ title, hints: [
      "The printed time includes that clock’s error. Work out the actual time for each strip.",
      "Subtract the error from a fast clock. Add the error to a slow clock.",
      "Mark the strip whose corrected time is after 8:16 PM. Corrected times equal to the cutoff would still count as inspection time.",
    ] }) });
    body.addEventListener("click", event => {
      const strip = event.target.closest("[data-test-strip]")?.dataset.testStrip;
      if (!strip || State.flag("vacancyRegister")) return;
      const item = files.find(file => file.strip === strip);
      if (item.minute <= 16) {
        AudioM.error();
        body.querySelector("[role=status]").textContent = `Strip ${strip} belongs to the inspection. Corrected time 8:${String(item.minute).padStart(2, "0")} PM. Look for a result after 8:16 PM.`;
        return;
      }
      State.setFlag("vacancyRegister");
      State.setCheckpoint("The west register corrects the test strip to 8:17 PM.");
      AudioM.unlock();
      Popups.close(handle);
      openRegister();
    });
  }

  function openWitnesses() {
    if (PaintedWitness.open()) return;
    const { forged, claims } = caseFile();
    const existing = State.flag("portraitSorted");
    const body = document.createElement("div");
    body.className = "witness-board";
    body.innerHTML = `<p>${existing
      ? `The ${forged.name} plate has been taken off the routing rail. The west doorway is marked on the true plan.`
      : "The plaque allows one false statement. Set aside the plate that's lying."}</p>
      <div class="witness-cards">${frames.map(frame => `<div>
        <svg viewBox="-4 -4 116 132" aria-hidden="true">${frameArt(frame, 0, 0)}</svg>
        <p><strong>${frame.name}</strong><br>${claims[frame.id]}</p>
        ${existing ? "" : `<button class="btn small" type="button" data-forged="${frame.id}">Set aside ${frame.name}</button>`}
      </div>`).join("")}</div>
      <p role="status"></p>`;
    body.addEventListener("click", event => {
      const button = event.target.closest("[data-forged]");
      if (!button || State.flag("portraitSorted")) return;
      if (button.dataset.forged !== forged.id) {
        AudioM.error();
        body.querySelector("[role=status]").textContent = "The brass rail snaps back. Try assuming that plate is the only liar and check all three claims.";
        return;
      }
      State.setFlag("portraitSorted");
      State.setFlag("portraitDetour", false);
      State.setCheckpoint("The false plate is out of the rail. The west doorway leads to the West Bedroom.");
      AudioM.unlock();
      Popups.close(handle);
      Rooms.render();
      Puzzles.paperPopup("THE WEST DOORWAY", "<p>Behind the forged plate, the plan shows the west room in its proper place. There is a thumbprint in the dust where someone tried to pull the whole wall away.</p><p class='dim'>Go to the Back Landing and open the west door again.</p>");
    });
    const title = "THE THREE WITNESSES";
    const guide = existing ? {} : Game.puzzleGuide({ title, hints: [
      "The plaque fixes the number of false statements at one.",
      "Pick a possible liar. Treat the other two statements as true and see whether all three claims agree with that arrangement.",
      "Repeat the check for each plate. Only one choice makes its own claim false and both other claims true.",
    ] });
    const handle = Popups.open({ title, bodyEl: body, className: "witness-panel", ...guide });
  }

  function frontFromLanding() {
    Rooms.goto("frontbedroom", PaintedWitness.pending() ? "Three painted witnesses stand on a single floor. The lamp has a long arm." : "Three plates hang above the bed. There's a blank slot on the little rail beneath them.");
  }

  function westFromGallery() {
    if (State.flag("portraitSorted")) {
      Rooms.goto("westbedroom", "The west room is where the plan put it. I can see the back landing through the door behind me.");
      return;
    }
    State.setFlag("portraitDetour");
    const loop = State.bumpClick("westDoorCopies");
    Rooms.goto("frontbedroom", loop === 1
      ? "I went through the west door. This is the front bedroom. The plate rail clicks before I reach it."
      : "The west door has sent me back to the three plates. One of them keeps putting this room in the wrong place.");
  }

  function onTravel(from, to) {
    if (State.flag("portraitDetour") && (from === "frontbedroom" || from === "gallery")
        && to !== "frontbedroom" && to !== "gallery") State.setFlag("portraitDetour", false);
  }

  function toggleDrawer(id) {
    const open = !State.flag(id);
    State.setFlag(id, open);
    if (id === "bedside-drawer") HouseReactions.toggle("drawer", open);
    RoomArt.trigger(id);
    open ? AudioM.open() : AudioM.close();
    Rooms.render();
  }

  const actions = {
    frontbedroom: {
      "paint-grip": PaintedWitness.brass,
      roomreturn() {
        Rooms.goto(State.flag("portraitDetour") ? "gallery" : "landing");
      },
      witnesses: openWitnesses,
      "bedside-drawer"() { toggleDrawer("bedside-drawer"); },
      bed() {
        Dialogue.say("The blanket hangs in a low fold, but there is enough space to see all the way under the rail. The floor hasn't been disturbed.");
      },
      roomwindow() {
        const open = !State.flag("frontSashOpen");
        State.setFlag("frontSashOpen", open);
        HouseReactions.toggle("sash", open);
        RoomArt.trigger("front-sash");
        open ? AudioM.creakDoor() : AudioM.close();
        Rooms.render();
        Dialogue.say(open ? "The left sash swings inward. Rain touches the sill. Outside, the branches keep moving." : "I pull the sash back into its rebate. The sound of rain drops a register.");
      },
    },
    westbedroom: {
      "refuge-entry": Refuge.enter,
      "neighbour-entry"() { NeighbourRoom.actions["neighbour-entry"](); },
      roomreturn() { Rooms.goto("gallery"); },
      surveyfolio() { if (!OperatorTrail.openWest()) Survey.work("folio"); },
      bed() { Dialogue.say("A double bed with a narrow fold down the middle. The mattress has never taken anyone's shape."); },
      roomwindow() {
        Dialogue.say("Same wall, same stand of trees. From this end of the house the path bends the other way.");
      },
      register: openRegister,
    },
  };

  function journal() {
    if (!State.flag("portraitDetour") && !State.flag("portraitSorted") && !State.flag("vacancyRegister")) return "";
    return `<section class="investigation-journal"><h3>The west doorway</h3><p>${State.flag("portraitSorted")
      ? "The genuine plan puts the West Bedroom off the Back Landing."
      : PaintedWitness.pending() ? "The wall keeps routing the West Bedroom to the Front Bedroom. Rake the lamp across the witnesses and check for a later layer of paint."
      : "The west door keeps routing to the Front Bedroom. Its three plates allow exactly one liar. Return via the landing at any time."}</p>
      ${State.flag("vacancyRegister") ? "<p>Four original strips marked the property empty. The corrected test strip is dated 8:17 PM.</p>"
        : State.flag("vacancyRegisterSeen") ? "<p>Correct the five clock readings to identify the strip made after 8:16 PM.</p>" : ""}</section>`;
  }

  return { actions, art, frontFromLanding, westFromGallery, onTravel, journal, toggleDrawer };
})();
