/* Reconstruct the office report from the witness copy, carbon and desk line. */
const OfficeReport = (() => {
  const editions = [
    { beats: [1, 3, 1, 3], across: 3, down: -2, reel: 1 },
    { beats: [3, 1, 1, 3], across: -2, down: 2, reel: 2 },
    { beats: [1, 1, 3, 1], across: 1, down: 3, reel: 0 },
  ];
  const palette = ["#9eb784", "#b79668", "#9dafbc"];
  const account = "The office accepted the Training tray while its left guide was masking the address. The File relay carried that proof into the street register.";
  const lines = [
    "The Survey tray was connected to File. Both sides of the report were clear.",
    "The Training tray was connected to Hold. The street register stayed closed.",
  ];
  const edition = () => editions[(Number(State.get().counts?.code) || 0) % editions.length];
  const filed = key => State.flag("report-" + key) === true;
  const available = () => Survey.enabled() && Investigation.encounter() === "restored" &&
    State.flag("annexProof") && State.flag("signalReturnComplete") && !State.flag("finalOpen");
  const pending = () => State.flag("officeReportRequired") === true && available() && !filed("filed");
  const bedroomReady = () => available() && filed("letter");
  const carbonReady = () => bedroomReady() && filed("impression");
  const witnessPending = () => State.flag("witnessDeskRequired") === true && !filed("witness");
  const checks = () => ["letter", "impression", "carbon", "line", "filed"].filter(filed).length;

  function lead() {
    if (!filed("letter")) return "Open the restored dining sideboard and read Mara’s unsent letter";
    if (!filed("impression")) return "Read the witness impression clipped to the restored Spare Bedroom plans";
    if (WeightRoom.pending()) return "Take the original stop-strip down the open steps in the Spare Bedroom";
    if (PumpRoom.pending()) return PumpRoom.lead();
    if (CorkRoom.pending()) return "Follow the open floor hatch in the Study to recover Mara’s quiet route ledger";
    if (FalseRookeryRoom.pending()) return "Find the original seam ruling beneath the conservatory";
    if (!filed("carbon")) return "Align the torn carbon at the Study typewriter";
    if (!filed("line")) return "Match the witness impression on the office recorder below the basement monitors";
    if (NightRoster.pending()) return "Read the original relief roster at the Study alcove punch clock";
    if (NameSidingRoom.pending()) return "Follow the carrier-works grate off the filed Night Roster";
    if (SecondShadowRoom.pending()) return "Take the open steps below the carrier press to compare the two shadow impressions";
    if (SurveyHandoff.pending()) return "Trace the unsigned parcel at the Transfer Landing off the Night Roster";
    if (UnfiredPlateRoom.pending()) return "Recover the chalk transfer through the open scullery hatch at the Transfer Landing";
    if (ShiftDummyRoom.pending()) return "Check the rehearsal bay below the Cold Range";
    if (OrchardRunoffRoom.pending()) return "Follow the drain walk from the Listening Booth to the old flood gauge";
    if (OfficeGallery.pending()) return "Check the original attendance strip beyond the Transfer Landing";
    if (CreasedAddressRoom.pending()) return "Recover the returned envelope beyond the calibration shelf";
    if (TwoTinesRoom.pending()) return "Check the second voice beside the conservatory";
    if (ColdGlassRoom.pending()) return "Recover Mara’s two-sided print in the bathroom wash recess";
    if (ReturnedServingsRoom.pending()) return "Recover the original meal tally through the Cold Pantry";
    if (DryStairWitnessRoom.pending()) return "Follow either witness from the coat alcove to the dry stair";
    if (WitnessLiningRoom.pending()) return "Check the witness coat past the drying shelf";
    if (CornerDepositionRoom.pending()) return "Find the raised corner in the printer’s room off Watch Gallery";
    if (HoistRoom.pending()) return "Take the open construction stair at the Transfer Landing";
    if (BreathRoom.pending()) return "Follow the fitting-bay stair behind the porter’s ledger";
    if (ApertureRoom.pending()) return "Take the low passage beneath the Echo Joint’s second record";
    if (EchoJointRoom.pending()) return "Follow the duct beyond the separated witness records";
    if (HandoffRoom.pending()) return "Check the two stair glasses beyond the witness accounts";
    if (WitnessRoom.pending()) return "Visit the cloth hall from the original ward assignment";
    if (LongWardRoom.pending()) return "Follow the ward doorway on the far side of the returned ledger";
    if (TetherRoom.pending()) return "Follow the open service court beyond the true transom sill";
    if (TransomRoom.pending()) return "Follow the open passage behind the inward rain record";
    if (RainRoom.pending()) return "Follow the unlatched courtyard door beyond the original slip";
    if (BellRoom.pending()) return "Follow the bell stair behind the casting";
    if (ProcessionRoom.pending()) return "Follow the rail stair below Nell’s plate";
    if (LintelRoom.pending()) return "Look behind the stairs off the Blind Landing";
    if (NellRoom.pending()) return "Follow the open ward hatch beside Nell’s tab";
    if (BlindRoom.pending()) return "Check the open stair off the Quiet Ward";
    if (witnessPending()) return "Compare the custody records at the basement Witness Desk";
    if (QuietCircuitRoom.gate()) return "Find the brass witness tag down the hatch beneath the office recorder";
    return "Reconstruct the filing route at the basement office recorder";
  }
  function objective() { return pending() ? lead() : null; }

  function mark(key, message) {
    State.setFlag("report-" + key);
    State.setCheckpoint(message);
    AudioM.discover();
    Game.refreshHUD();
  }

  const readable = beats => beats.map(beat => beat === 1 ? "short" : "held").join(", ");
  function marks(beats, x, y, color) {
    return beats.map((beat, i) => `<rect x="${x + 120 * i}" y="${y}" width="${24 * beat}" height="15" rx="2" fill="${color}"/>`).join("");
  }

  function journal() {
    if (!filed("letter")) return "";
    return `<section class="investigation-journal"><h3>The unsent report</h3>
      <p>${checks()} of 5 checks filed.</p>
      <p>Mara left the original address in the margin and kept a witness impression of the line by the returned bedroom plans.</p>
      ${filed("impression") ? `<p>Witness impression · ${readable(edition().beats)}.</p>` : ""}
      ${filed("carbon") ? "<p>The clear Survey guide keeps both columns. The Training guide masks the left address field for the sample stamp.</p>" : ""}
      ${filed("line") ? "<p>The line with the matching impression logged the Training tray patched into File.</p>" : ""}
      ${NightRoster.done() ? "<p>Relief roster · The original clerk had already clocked out before the fifth impression.</p>" : ""}
      ${filed("witness") ? "<p>Witness Desk receipt · The intact carbon kept 17. Matching desk and street stamps proved which copy left the office.</p>" : ""}
      ${filed("filed") ? `<p>${account}</p>` : ""}
    </section>`;
  }

  function letter() {
    if (!available()) return false;
    if (!filed("letter")) {
      State.setFlag("tookLetter");
      mark("letter", "Mara’s report names the pressure impression on the returned Spare Bedroom plans.");
      Rooms.render();
    }
    Puzzles.paperPopup("MARA’S UNSENT REPORT", `<p>To the property office,</p>
      <p>Four checks show a vacant house at number 17. The report you sent back still says vacant. The envelope has lost the address.</p>
      <p>The cutter put its own test mark on the fifth impression. When the bedroom door came back, I clipped the record of the sending line onto its section drawing. The other half of my instructions is under the carbon in the Study.</p>
      <p>Follow those two before you believe the copy. If you keep the whole left edge, you will still have somewhere to send this.</p>
      <p class="dim">Mara Hale · 14 November</p>`);
    return true;
  }

  function impression() {
    if (!bedroomReady()) return false;
    const beats = edition().beats;
    if (!filed("impression")) mark("impression", "Filed the four pressure marks on the returned bedroom plans.");
    Puzzles.paperPopup("THE WITNESS IMPRESSION", `<div class="work-illustration">${SurveyDelivery.paper(`
      <g text-anchor="middle" font-family="Georgia" fill="#513c2e">
        <text x="330" y="54" font-size="24">Pressure trace · 8:17 desk line</text>
        <path d="M80 99h500v60H80Z" fill="#bda57a" stroke="#8d7755"/>
        ${marks(beats, 105, 122, "#765546")}
        <text x="330" y="194" font-size="17">Read left to right from the clipped corner</text>
      </g>`, `Four pressure marks. ${readable(beats)}.`)}</div>
      <p>A relay stamped a short mark every time it took contact. A held contact left a bar three times as wide. The mark order is <b data-witness-beats="${beats.join(",")}">${readable(beats)}</b>.</p>
      <p class="dim">The pin marks on the Study carbon fit the original guide drawing beside the typewriter.</p>`);
    return true;
  }

  function bench(title, id, prompt, hints, setup) {
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.dataset.reportWork = id;
    body.innerHTML = `<p class="work-prompt">${prompt}</p><div class="work-illustration"></div>
      <form class="work-controls"></form><p class="work-response" role="status"></p>`;
    const form = body.querySelector("form");
    const status = body.querySelector(".work-response");
    function respond(message, wrong = false) {
      status.textContent = message;
      status.classList.toggle("work-error", wrong);
      if (wrong) AudioM.error();
    }
    const handle = Popups.open({ title, bodyEl: body, className: "work-panel", ...Game.puzzleGuide({ title, hints }) });
    setup({ art: body.querySelector(".work-illustration"), form, respond, close: () => Popups.close(handle) });
  }

  function carbonInstructions() {
    Puzzles.paperPopup("THE ORIGINAL GUIDE INSTRUCTIONS", `<p>The registration marks meet. The last line is legible.</p>
      <p><b>SURVEY:</b> keep both columns, including the address on the left. <b>TRAINING:</b> mask the left address field and leave room for a sample stamp.</p>
      <p class="dim">After every demonstration, move the sample feed to Hold. Only the selected tray can go to File.</p>`);
  }

  function study() {
    if (!carbonReady()) return false;
    if (filed("carbon")) { carbonInstructions(); return true; }
    if(FalseRookeryRoom.pending()){
      Puzzles.paperPopup("THE FALSE ROOKERY","<p>The glass hatch in the conservatory leads to the original seam ruling.</p>");return true;
    }
    const spec = edition();
    const pins = [{ name: "Circle", x: 4, y: 3 }, { name: "Triangle", x: 9, y: 6 }];
    const cl = value => 82 + 42 * value;
    const row = value => 38 + 15 * value;
    const grid = `<g stroke="#927957" stroke-opacity=".5">${Array.from({ length: 12 }, (_, i) =>
        `<path d="M${cl(i + 1)} 48v151"/>`).join("")}${Array.from({ length: 10 }, (_, i) =>
        `<path d="M98 ${row(i + 1)}H610"/>`).join("")}</g>
        <g fill="#634e38" text-anchor="middle" font-size="13" font-family="monospace">${Array.from({ length: 12 }, (_, i) =>
        `<text x="${cl(i + 1)}" y="35">${i + 1}</text>`).join("")}${Array.from({ length: 10 }, (_, i) =>
        `<text x="84" y="${row(i + 1) + 4}">${i + 1}</text>`).join("")}</g>`;
    const pinArt = (name, x, y, color, ink = "none") => `<g transform="translate(${cl(x)} ${row(y)})" stroke="${color}" stroke-width="2.8" fill="${ink}">${name === "Circle"
      ? '<circle r="6"/>' : '<path d="M0-7 7 6H-7Z"/>'}</g>`;
    bench("The carbon under the Study ribbon", "carbon", "Seat the torn carbon over the guide plate. Turn it until the clip notch is on the left, then bring the circle and triangle onto the corresponding press marks.",
      ["The clip notch belongs at the left edge.", "Slide the carbon on both axes. Compare the column and row of each printed mark.", "Both matching pairs must share the same column and row."],
      ({ art, form, respond, close }) => {
        let reverse = true;
        form.innerHTML = `<div class="work-inputs two">
          <label>Across <output name="across-value">0</output><input type="range" name="across" min="-4" max="4" step="1" value="0"></label>
          <label>Down <output name="down-value">0</output><input type="range" name="down" min="-4" max="4" step="1" value="0"></label>
          </div><p class="work-reading" data-report-pin-readings></p><div class="work-options">
          <button class="btn small" type="button" data-report-flip>Turn the carbon over</button>
          <button class="btn small primary" type="submit">Seat the carbon</button></div>`;
        const flip = form.querySelector("[data-report-flip]");
        function position() {
          return pins.map(pin => {
            const x = pin.x - spec.across;
            return { name: pin.name, x: (reverse ? 13 - x : x) + Number(form.elements.across.value),
              y: pin.y - spec.down + Number(form.elements.down.value) };
          });
        }
        function draw() {
          const current = position();
          const a = current[0], b = current[1];
          const description = pins.map((pin, i) => `${pin.name} guide ${pin.x}, ${pin.y}. Carbon ${current[i].x}, ${current[i].y}.`).join(" ");
          form.querySelector("[data-report-pin-readings]").textContent = description;
          for (const name of ["across", "down"]) form.elements.namedItem(name + "-value").textContent = form.elements[name].value;
          flip.textContent = reverse ? "Turn notch to the left" : "Turn notch to the right";
          const corner = reverse ? 616 : 103;
          const direction = reverse ? -12 : 12;
          art.innerHTML = SurveyDelivery.paper(`
            <defs><clipPath id="report-plate"><rect x="98" y="47" width="516" height="155"/></clipPath></defs>
            ${grid}<path d="M${corner} 65l${direction} 7 ${-direction} 7Z" fill="#765546"/>
            <g clip-path="url(#report-plate)">
              <path d="M${cl(Math.min(a.x, b.x) - 1)} ${row(a.y - 1)}H${cl(Math.max(a.x, b.x) + 1)}
                L${cl(Math.max(a.x, b.x) + 1) - 8} ${row(b.y + 1)}H${cl(Math.min(a.x, b.x) - 1)}Z" fill="#6a8581" opacity=".29"/>
              ${pins.map(pin => pinArt(pin.name, pin.x, pin.y, "#725040")).join("")}
              ${current.map(pin => pinArt(pin.name, pin.x, pin.y, "#325951", "#a7b69c")).join("")}
            </g><text x="330" y="218" text-anchor="middle" font-family="Georgia" fill="#624936" font-size="15">Clip notch · ${reverse ? "right" : "left"}</text>`,
            `Press grid. Notch on ${reverse ? "right" : "left"}. ${description}`);
        }
        flip.addEventListener("click", () => { reverse = !reverse; respond(""); AudioM.woodCatch(); draw(); });
        form.addEventListener("input", () => { respond(""); draw(); });
        form.addEventListener("submit", event => {
          event.preventDefault();
          if (reverse) return respond("The clip notch is on the wrong edge. Turn the carbon over.", true);
          if (Number(form.elements.across.value) !== spec.across || Number(form.elements.down.value) !== spec.down) {
            return respond("The registration marks are apart. Compare the two coordinates on each axis.", true);
          }
          mark("carbon", "Recovered the original Guide instructions at the Study typewriter.");
          close();
          carbonInstructions();
        });
        draw();
      });
    return true;
  }

  function archiveLine() {
    const spec = edition();
    const other = [spec.beats.map((beat, i) => i === 0 ? 4 - beat : beat),
      spec.beats.map((beat, i) => i === 3 ? 4 - beat : beat)];
    let alternate = 0;
    const reels = ["A", "B", "C"].map((name, i) => i === spec.reel ? { name, beats: spec.beats,
      transcript: "Contact Training. It is still patched into File. Transfer acknowledged." }
      : { name, beats: other[alternate], transcript: lines[alternate++] });
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.dataset.reportWork = "reels";
    body.innerHTML = `<p class="work-prompt">All three strips are stamped 8:17. Compare their pulse traces against the witness impression from the Spare Bedroom. Play each line or read its printed strip.</p>
      <div class="work-options" role="group" aria-label="Office reels">${reels.map(({ name }) =>
        `<button class="btn small" data-report-reel="${name}" type="button">Reel ${name}</button>`).join("")}</div>
      <div class="work-illustration"></div><p class="work-reading" data-report-transcript></p>
      <div class="work-options"><button class="btn small" type="button" data-report-play>Play line</button>
        <button class="btn small" type="button" data-report-print>Read printed strip</button>
        <button class="btn primary small" type="button" data-report-log>File this line</button></div>
      <p class="work-response" role="status"></p><details class="work-records"><summary>Read the witness impression</summary><p>${readable(spec.beats)}.</p></details>`;
    const play = body.querySelector("[data-report-play]");
    const status = body.querySelector("[role=status]");
    const transcript = body.querySelector("[data-report-transcript]");
    const art = body.querySelector(".work-illustration");
    let selected = 0, timer = null, count = 0;
    const examined = reel => filed("read-" + reel.name);
    function stop() { clearTimeout(timer); timer = null; play.textContent = "Play line"; }
    function draw() {
      const reel = reels[selected];
      const visible = reel.beats.slice(0, count);
      art.innerHTML = SurveyDelivery.paper(`<g fill="#57432e" font-family="Georgia" text-anchor="middle">
        <text x="330" y="53" font-size="24">Office line · Reel ${reel.name}</text>
        <rect x="80" y="100" width="500" height="62" rx="3" fill="#28382f" stroke="#74674e" stroke-width="3"/>
        <path d="M93 135h474" stroke="#77816b" opacity=".75"/>
        <g data-line-beats="${visible.join(",")}">${marks(visible, 106, 123, palette[selected])}</g>
        <text x="330" y="197" font-size="17">${count ? "8:17 · Return contact" : "Reel parked"}</text>
        </g>`, visible.length ? `Reel ${reel.name} · ${readable(visible)}.` : `Reel ${reel.name} parked.`);
      transcript.textContent = examined(reel) && count === 4 ? reel.transcript : "";
    }
    function show() {
      stop();
      State.setFlag("report-read-" + reels[selected].name);
      count = 4;
      draw();
    }
    const reelButtons = [...body.querySelectorAll("[data-report-reel]")];
    function select(index) {
      stop();
      selected = index;
      count = examined(reels[index]) ? 4 : 0;
      status.textContent = "";
      reelButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
      draw();
    }
    reelButtons.forEach((button, i) => button.addEventListener("click", () => select(i)));
    body.querySelector("[data-report-print]").addEventListener("click", () => { status.textContent = ""; show(); });
    play.addEventListener("click", () => {
      if (timer !== null) { stop(); return; }
      status.textContent = "";
      count = 0;
      draw();
      play.textContent = "Stop line";
      AudioM.tapeStart();
      const next = () => {
        const units = reels[selected].beats[count++];
        AudioM.reportPulse(units);
        draw();
        timer = setTimeout(count === 4 ? show : next, 110 + units * 125);
      };
      timer = setTimeout(next, 210);
    });
    select(0);
    const title = "THE ORIGINAL OFFICE RECORDINGS";
    const handle = Popups.open({ title, bodyEl: body, className: "work-panel", onClose: stop,
      ...Game.puzzleGuide({ title, hints: ["Each strip records four contacts.", "Compare the same four positions in the witness impression.", "Only the strip with all four matching marks can establish the filing route."] }) });
    body.querySelector("[data-report-log]").addEventListener("click", () => {
      stop();
      if (!reels.every(examined)) {
        status.textContent = "Compare all three lines before filing.";
        return;
      }
      if (selected !== spec.reel) {
        AudioM.error();
        status.textContent = "The pressure marks disagree with the returned bedroom’s impression.";
        return;
      }
      mark("line", "Filed the original desk line. Training was patched into File.");
      Popups.close(handle);
      afterLine();
    });
  }

  // The matched line establishes the tray and patch. It does not tell us
  // which physical proof the street received. Only the independent books do.
  const custodyMarks = [
    ["Triangle", "Square", 4, 9],
    ["Circle", "Triangle", 6, 2],
    ["Square", "Circle", 3, 8],
  ];

  function custodySheets() {
    const variant = editions.indexOf(edition());
    const [press, alternate, notch, otherNotch] = custodyMarks[variant];
    const matches = { press, notch };
    const closePress = { press, notch: otherNotch };
    const closeNotch = { press: alternate, notch };
    const ordered = (rows, offset) => rows.map((_, index) => rows[(index + offset) % rows.length]);
    return [
      { id: "carbon", name: "Mara’s carbon", instruction: "Pin the original that proves the address. Mara marked its left edge: four vacancy impressions and the whole address line.",
        rows: ordered([
          { id: "register-original", title: "8:16 · Uncut carbon", facts: ["Left edge intact", "House 17", "Four vacancy stamps"], valid: true },
          { id: "mask-copy", title: "8:17 · Office carbon", facts: ["Left field masked", "Address blank", "Four vacancy stamps and one outer impression"] },
          { id: "outer-copy", title: "8:17 · Loose exercise", facts: ["No address field printed", "Address blank", "One outer impression"] },
        ], variant) },
      { id: "desk", name: "Desk transfer book", instruction: "These slips all look legitimate. The desk marked each wrapper with a shape and a notch number. The street records its own reading of both.",
        rows: ordered([
          { id: "desk-13", title: "8:17:13 · Wrapped proof", facts: ["Desk out-tray", "Four vacancy stamps and one outer impression"], ...matches },
          { id: "desk-11", title: "8:17:11 · Wrapped proof", facts: ["Desk out-tray", "Four vacancy stamps and one outer impression"], ...closePress },
          { id: "desk-10", title: "8:17:10 · Wrapped proof", facts: ["Desk out-tray", "Four vacancy stamps and one outer impression"], ...closeNotch },
        ], (variant + 2) % 3) },
      { id: "street", name: "Street intake ledger", instruction: "The intake clerk recorded wrappers before filing or returning them. Pin the entry that actually entered the live register, not merely a copy that arrived at the counter.",
        rows: ordered([
          { id: "street-19", title: "8:17:19 · Street intake", facts: ["Filed in the live register", "Address field blank"], entry: "live", ...matches },
          { id: "street-16", title: "8:17:16 · Street intake", facts: ["Return tray · not filed", "Address field blank"], ...closePress },
          { id: "street-15", title: "8:17:15 · Street intake", facts: ["Proof counter only · not filed", "Address field blank"], ...closeNotch },
        ], (variant + 1) % 3) },
    ];
  }

  function afterLine() {
    if (WeightRoom.pending()) {
      Puzzles.paperPopup("THE MISSING ROOM", "<p>Take the original stop-strip from the Weighing Junction, down the open steps in the Spare Bedroom.</p>");
      return;
    }
    if (PumpRoom.pending()) {
      Puzzles.paperPopup("THE DRAINED CROSSING", `<p>${PumpRoom.lead()}. The original stop-strip points to the open passage in the Ledger Recess.</p>`);
      return;
    }
    if (CorkRoom.pending()) {
      Puzzles.paperPopup("THE QUIET ROUTE", "<p>Take the open hatch in the Study and follow the Cork Walk to Mara’s ledger.</p>");
      return;
    }
    if (NightRoster.pending()) {
      Puzzles.paperPopup("THE LINE NEEDS A WITNESS", "<p>The recording names the Training feed but cannot prove a clerk actually approved it. Pull the original relief roster from the punch clock in the open alcove off the Study.</p>");
      return;
    }
    if (NameSidingRoom.pending()) {
      Puzzles.paperPopup("THE SIDING OF NAMES","<p>The open grate off the Night Roster leads to the original carrier. Its three names belong on the report.</p>");return;
    }
    if (SecondShadowRoom.pending()) {
      Puzzles.paperPopup("THE SECOND SHADOW","<p>Use the open steps below the carrier press. Two shadows can prove who was there.</p>");return;
    }
    if (SurveyHandoff.pending()) {
      Puzzles.paperPopup("THE UNSIGNED PARCEL", "<p>The roster proves the clerk had left, but the office still credits her with the filing. Her original wrapper is at the Transfer Landing beyond the open Night Roster alcove. Check it before trusting the filing line.</p>");
      return;
    }
    if (UnfiredPlateRoom.pending()) {
      Puzzles.paperPopup("THE COLD SERVICE STAMP","<p>The stove’s dry proof remained in the scullery below the Transfer Landing. Follow the open hatch and recover the chalk impression before reconstructing the filing.</p>");
      return;
    }
    if (ShiftDummyRoom.pending()) {
      Puzzles.paperPopup("THE EMPTY SECOND SHIFT","<p>The cold print is genuine, but the second arrival may not be. Check the old rehearsal bay below the Cold Range.</p>");
      return;
    }
    if (OrchardRunoffRoom.pending()) {
      Puzzles.paperPopup("WATER ABOVE THE CROSSING","<p>The second card has no name. The original gauge beyond the Listening Booth can show whether anyone crossed that night.</p>");
      return;
    }
    if (OfficeGallery.pending()) {
      Puzzles.paperPopup("ATTENDANCE", "<p>The transfer receipt is unsigned. Check the actual attendance strip in the gallery off the Transfer Landing.</p>");
      return;
    }
    if (CreasedAddressRoom.pending()) {
      Puzzles.paperPopup("THE CREASED ADDRESS","<p>The return envelope is beyond the conservatory calibration shelf. The pressure marks still sit in the old press.</p>");
      return;
    }
    if (TwoTinesRoom.pending()) {
      Puzzles.paperPopup("THE TWO TINES","<p>The conservatory recorded a second voice, but the report calls it an echo. Check the resonance bench beside the glass.</p>");
      return;
    }
    if (ColdGlassRoom.pending()) {
      Puzzles.paperPopup("THE COLD GLASS","<p>The loose pane in the wash recess still holds a contact print. The original copper feet are in the tool room.</p>");
      return;
    }
    if (ReturnedServingsRoom.pending()) {
      Puzzles.paperPopup("THE RETURNED SERVING","<p>The third plate beside the Cold Pantry still has a record. Follow the open service passage.</p>");
      return;
    }
    if (DryStairWitnessRoom.pending()) {
      Puzzles.paperPopup("THE DRY STAIR","<p>The porter and the shutter witness both saw the crossing. Ask either of them.</p>");
      return;
    }
    if (WitnessLiningRoom.pending()) {
      Puzzles.paperPopup("THE WITNESS LINING","<p>The coat waits past the drying shelf. Follow the thread on both sides.</p>");
      return;
    }
    if (CornerDepositionRoom.pending()) {
      Puzzles.paperPopup("THE PAINTED WITNESS CARD","<p>The printer’s room still has the cubical stamp. Compare the raised corner with the hand-painted witness.</p>");
      return;
    }
    if (HoistRoom.pending()) {
      Puzzles.paperPopup("THE PORTER’S ROUTE","<p>The open construction stair is at the Transfer Landing.</p>");
      return;
    }
    if (BreathRoom.pending()) {
      Puzzles.paperPopup("THE SECOND WITNESS","<p>The open fitting-bay stair is behind the porter’s ledger.</p>");
      return;
    }
    if (BlindRoom.pending()) {
      Puzzles.paperPopup("THE MENDED TAB","<p>The open stair is off the Quiet Ward.</p>");
      return;
    }
    if (NellRoom.pending()) {
      Puzzles.paperPopup("THE RETURNED HEM","<p>The open ward hatch beside Nell’s tab leads back to where she waited.</p>");
      return;
    }
    if (LintelRoom.pending()) {
      Puzzles.paperPopup("THE FAR FACE","<p>There is another stair off the Blind Landing, behind Nell’s mended tab.</p>");
      return;
    }
    if (ProcessionRoom.pending()) {
      Puzzles.paperPopup("THE LOADED RAIL","<p>The stair to the gallery is under the rail behind Nell’s plate.</p>");
      return;
    }
    if (BellRoom.pending()) {
      Puzzles.paperPopup("THE STORAGE SLIP","<p>The protected stair lies behind the loaded rail’s casting.</p>");
      return;
    }
    if (RainRoom.pending()) {
      Puzzles.paperPopup("THE INWARD RAIN LINE","<p>Beyond the storage slip, the unlatched courtyard door opens onto the rain gallery.</p>");
      return;
    }
    if (TransomRoom.pending()) {
      Puzzles.paperPopup("THE SHADOW WITNESS","<p>The low lamp is behind the inward rain record, down the open passage.</p>");
      return;
    }
    if (TetherRoom.pending()) {
      Puzzles.paperPopup("THE RETURNING ROOM","<p>Walk through the service court beyond the true transom sill.</p>");
      return;
    }
    if (LongWardRoom.pending()) {
      Puzzles.paperPopup("THE EMPTY ASSIGNMENT","<p>The door at the returned ledger leads to the original ward.</p>");
      return;
    }
    if (WitnessRoom.pending()) {
      Puzzles.paperPopup("THE TWO ACCOUNTS","<p>The second door at the ward assignment leads to the two witness accounts.</p>");
      return;
    }
    if (HandoffRoom.pending()) {
      Puzzles.paperPopup("THE SECOND CROSSING","<p>Take the open stair behind the two witness accounts.</p>");
      return;
    }
    if (EchoJointRoom.pending()) {
      Puzzles.paperPopup("THE RETURNING VOICE","<p>The playable service passage is beyond the separated witness records.</p>");
      return;
    }
    if (ApertureRoom.pending()) {
      Puzzles.paperPopup("THE UNCOPIED SHUTTER","<p>Follow the low opening behind the original echo plate.</p>");
      return;
    }
    if (witnessPending()) witnessDesk();
    else reconstruct();
  }

  function witnessDesk() {
    const sheets = custodySheets();
    const saved = State.flag("report-witness-pins");
    const pins = Object.fromEntries(sheets.map(sheet => [sheet.id, sheet.rows.some(row => row.id === saved?.[sheet.id]) ? saved[sheet.id] : ""]));
    const body = document.createElement("div");
    body.className = "survey-workbench witness-desk";
    body.dataset.reportWork = "witness";
    body.innerHTML = `<p class="work-prompt">The line tells us which tray the machine accepted. Prove what actually arrived: pin one entry from each of the three original records.</p>
      <div class="work-options witness-tabs" role="group" aria-label="Witness records">
        ${sheets.map(sheet => `<button type="button" class="btn small" data-witness-sheet="${sheet.id}" aria-pressed="false">${sheet.name}</button>`).join("")}
      </div>
      <div data-witness-cards></div>
      <section class="witness-pins" aria-label="Pinned evidence">
        <h3>Pinned evidence</h3><ul>${sheets.map(sheet =>
          `<li data-witness-pin="${sheet.id}"></li>`).join("")}</ul>
      </section>
      <button type="button" class="btn small primary" data-witness-file>File the custody chain</button>
      <p class="work-response" role="status"></p>`;
    const cards = body.querySelector("[data-witness-cards]");
    const status = body.querySelector("[role=status]");
    const tabs = [...body.querySelectorAll("[data-witness-sheet]")];
    const rowFor = sheet => sheet.rows.find(row => row.id === pins[sheet.id]);
    const numbers = () => sheets.filter(sheet => rowFor(sheet)).length;
    let selected = 0;
    function updatePins() {
      for (const sheet of sheets) {
        const row = rowFor(sheet);
        body.querySelector(`[data-witness-pin="${sheet.id}"]`).textContent =
          `${sheet.name}: ${row ? row.title + (row.press ? `, ${row.press} / notch ${row.notch}` : "") : "not pinned"}`;
      }
      for (const button of cards.querySelectorAll("[data-witness-row]")) {
        const active = pins[sheets[selected].id] === button.dataset.witnessRow;
        button.setAttribute("aria-pressed", String(active));
        button.querySelector(".witness-pin-label").textContent = active ? "Pinned" : "Pin this entry";
      }
    }
    function draw() {
      const sheet = sheets[selected];
      tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", String(i === selected)));
      cards.innerHTML = `<p class="work-reading">${sheet.instruction}</p><div class="witness-cards">
        ${sheet.rows.map(row => `<button type="button" class="witness-card" data-witness-row="${row.id}">
          <strong>${row.title}</strong>
          ${row.press ? `<span class="witness-stamps"><span class="witness-stamp" aria-hidden="true" data-shape="${row.press.toLowerCase()}"></span><span>${row.press} · notch ${row.notch}</span></span>` : ""}
          ${row.facts.map(fact => `<span>${fact}</span>`).join("")}
          <b class="witness-pin-label">Pin this entry</b>
        </button>`).join("")}</div>`;
      updatePins();
    }
    tabs.forEach((tab, i) => tab.addEventListener("click", () => {
      selected = i;
      draw();
    }));
    cards.addEventListener("click", event => {
      const button = event.target.closest("[data-witness-row]");
      if (!button) return;
      const id = sheets[selected].id;
      const entry = button.dataset.witnessRow;
      pins[id] = pins[id] === entry ? "" : entry;
      State.setFlag("report-witness-pins", { ...pins });
      status.textContent = `${numbers()} of 3 records pinned.`;
      status.classList.remove("work-error");
      AudioM.click();
      updatePins();
    });

    const title = "THE WITNESS DESK";
    const handle = Popups.open({ title, bodyEl: body, className: "work-panel",
      ...Game.puzzleGuide({ title, hints: [
        "Start with Mara’s carbon. Which entry actually preserves the place the report refers to?",
        "The street book separates the live register from the returned and proof-counter impressions.",
        "Compare the live entry to the desk wrappers. Both the press shape and the notch must agree.",
      ] }) });
    function reject(message) {
      status.textContent = message;
      status.classList.add("work-error");
      AudioM.error();
    }
    body.querySelector("[data-witness-file]").addEventListener("click", () => {
      const [carbon, desk, street] = sheets.map(rowFor);
      if (!carbon || !desk || !street) return reject("Pin one entry from each of the three records first.");
      if (!carbon.valid) return reject("That carbon does not prove the place. Look for an uncut left edge with the four baseline stamps.");
      if (street.entry !== "live") return reject("That receipt did not enter the live register. Check what the intake clerk did with it.");
      if (desk.press !== street.press || desk.notch !== street.notch) return reject("The two wrappers do not agree. Compare the stamped shape and the notch number, not the impression count.");
      mark("witness", "Proved the address and matched the two custody stamps on the office copy that reached the street.");
      State.logEvent("survey", "Filed the Witness Desk custody chain");
      Popups.close(handle);
      Rooms.render();
      witnessReceipt();
    });
    draw();
  }

  function witnessReceipt() {
    Popups.open({ title: "THE TWO STAMPS AGREE",
      bodyHTML: `<p>The uncut carbon names House 17. The desk wrapper and the street receipt carry the same two stamps. The blank copy did not just leave the tray. It entered the live register.</p>
        <p><i>Mara, in pencil:</i> “Now we have two books that disagree with the copy. Keep both when you run the proof. Make the office repeat what it did, not what it says it did.”</p>`,
      buttons: [{ label: "Reconstruct the filing route", cls: "primary", onClick: reconstruct }],
    });
  }

  function reconstruct() {
    if(UnfiredPlateRoom.pending()||ShiftDummyRoom.pending()||OrchardRunoffRoom.pending()||CornerDepositionRoom.pending()||WitnessLiningRoom.pending()||DryStairWitnessRoom.pending()||ReturnedServingsRoom.pending()||ColdGlassRoom.pending()||TwoTinesRoom.pending()||CreasedAddressRoom.pending()){afterLine();return;}
    if (NameSidingRoom.pending()) {
      Puzzles.paperPopup("THE SIDING OF NAMES","<p>The open grate off the Night Roster leads to the original carrier. Its three names belong on the report.</p>");return;
    }
    if (SecondShadowRoom.pending()) {
      Puzzles.paperPopup("THE SECOND SHADOW","<p>Use the open steps below the carrier press. Two shadows can prove who was there.</p>");return;
    }
    if (QuietCircuitRoom.gate()) {
      Puzzles.paperPopup("THE KEEPER’S QUIET CIRCUIT", "<p>The original brass tag is still down the floor hatch. Bring it back before filing.</p>");
      return;
    }
    bench("Reconstruct the filing route", "route", "Reproduce the dispatch that reached the street.",
      ["The matching office line says Training was patched into File.", "The original Study instructions say what the Training guide did to the left field.", "Try Training, mask the left field, and send the proof to File."],
      ({ art, form, respond, close }) => {
        form.innerHTML = `<details class="office-patch-alternate"><summary>Controls in text</summary><div class="work-inputs report-route-inputs">
          <label>Feed tray<select name="feed"><option value="survey">Survey</option><option value="training">Training</option></select></label>
          <label>Left guide<select name="guide"><option value="open">Keep both fields</option><option value="mask">Mask address</option></select></label>
          <label>Out socket<select name="out"><option value="hold">Hold</option><option value="file">File</option></select></label>
          </div></details><div class="work-options"><button class="btn small" type="button" data-report-proof>Run a proof</button>
          <button class="btn primary small" type="submit">File the reconstruction</button></div>`;
        let preview = false;
        const fields = ["feed", "guide", "out"];
        const values = () => fields.map(key => form.elements.namedItem(key).value);
        const mount = OfficePatchBench.mount(art,form,Settings.get("quality"));
        function draw() {
          const [feed,guide,out]=values();
          mount({feed,guide,out,preview});
        }
        form.addEventListener("input", () => { preview = false; respond(""); draw(); });
        form.querySelector("[data-report-proof]").addEventListener("click", () => {
          preview = true; respond(""); AudioM.woodCatch(); draw();
        });
        form.addEventListener("submit", event => {
          event.preventDefault();
          const [feed, guide, out] = values();
          if (!preview) return respond("Run a proof with this routing first.", true);
          if (out !== "file") return respond("This proof stayed at Hold. The office line acknowledged a filing.", true);
          if (feed !== "training") return respond("The witness line names the Training feed. Match that feed to the patch.", true);
          if (guide !== "mask") return respond("The address is still visible. Check the original guide instructions.", true);
          mark("filed", "Mara’s report is reconstructed. The sealed door is ready for the return signal.");
          close();
          reportReceipt();
        });
        draw();
      });
  }

  function reportReceipt() {
    Puzzles.paperPopup("THE LOST ADDRESS", `<p>${account}</p>
      ${NightRoster.done() ? "<p>The relief roster confirms that the clerk had already left. The clock recorded the test as a living signature.</p>" : ""}
      ${OfficeGallery.done() ? "<p>The attendance roller stayed blank while the copied clerk kept crossing.</p>" : ""}
      ${WeightRoom.receipt()}
      ${PumpRoom.receipt()}
      ${CorkRoom.receipt()}
      ${HoistRoom.receipt()}
      ${BreathRoom.receipt()}
      ${BlindRoom.receipt()}
      ${NellRoom.receipt()}
      ${LintelRoom.receipt()}
      ${ProcessionRoom.receipt()}
      ${BellRoom.receipt()}
      ${RainRoom.receipt()}
      ${RainBench.receipt()}
      ${GreenSillRoom.receipt()}
      ${TransomRoom.receipt()}
      ${TetherRoom.receipt()}
      ${LongWardRoom.receipt()}
      ${WitnessRoom.receipt()}
      ${HandoffRoom.receipt()}
      ${EchoJointRoom.receipt()}
      ${ApertureRoom.receipt()}
      ${Counterfoil.filed() ? "<p>Mara’s 8:16 counterfoil proves the office display could copy all five marks without copying the four original strikes.</p>" : ""}
      ${StreetIndex.filed() ? "<p>The separately kept street copy confirms Mara sent pressure evidence before the ink vanished.</p>" : ""}
      ${SurveyHandoff.done() ? "<p>The unsigned handoff proves that the fifth filing used the absent clerk’s name without her signature.</p>" : ""}
      ${CampaignWing.complete() ? "<p>The Ash Annex pressure foil backs up Mara’s account: the machine also erased a real stair after the witness escaped up it.</p>" : ""}
      ${CampaignWing.witnessTag() ? "<p>The inside of the screen kept the witness’s marked brass tag. They had waited out a search before Mara sent them down the stair.</p>" : ""}
      <p>That is why Mara’s envelope came back blank. The original still has the full line. The sealed door will take you to the reel.</p>
      ${filed("witness") ? "<p><b>Witness receipt attached.</b> The register took the blank copy. The proof can now travel with evidence of what happened to the address.</p>" : ""}
      ${KeeperBoltRoom.receipt()}
      ${QuietCircuitRoom.receipt()}
      ${FalseRookeryRoom.receipt()}
      ${NameSidingRoom.receipt()}
      ${PinPocketRoom.receipt()}
      ${CoatShadeRoom.receipt()}
      ${UnfiredPlateRoom.receipt()}
      ${ShiftDummyRoom.receipt()}
      ${OrchardRunoffRoom.receipt()}
      ${CornerDepositionRoom.receipt()}
      ${WitnessLiningRoom.receipt()}
      ${ColdGlassRoom.receipt()}
      ${TwoTinesRoom.receipt()}
      ${CountervoiceRoom.receipt()}
      ${CreasedAddressRoom.receipt()}
      ${ReturnedServingsRoom.receipt()}
      ${DryStairWitnessRoom.receipt()}
      ${LevelTableRoom.receipt()}
      ${SecondShadowRoom.receipt()}`);
  }

  function deck() {
    if (!available()) return;
    if (filed("filed")) reportReceipt();
    else if (QuietCircuitRoom.gate() && filed("witness")) reconstruct();
    else if (filed("line")) afterLine();
    else if (filed("carbon")) archiveLine();
    else Puzzles.paperPopup("OFFICE LINE", `<p>Three late strips are still in this recorder.</p><p>${lead()}.</p>`);
  }

  function deckArt() {
    return `<g id="v_office-line">
      <path d="M392 426h102v66H392Z" fill="#252628" stroke="#17151a" stroke-width="4"/>
      <path d="M396 429h95v47H396Z" fill="#474841" stroke="#211f1a"/>
      <rect x="402" y="437" width="83" height="32" rx="2" fill="#202920"/>
      <circle cx="425" cy="453" r="10" fill="#55584c" stroke="#87816a" stroke-width="2"/>
      <circle cx="463" cy="453" r="10" fill="#6e6853" stroke="#9a9371" stroke-width="2"/>
      <path d="M425 462h38" stroke="#ab9877" fill="none"/>
      <text x="443" y="486" text-anchor="middle" fill="#decc9d" font-family="monospace" font-size="9">OFFICE LINE</text>
      <circle cx="486" cy="482" r="2" fill="${filed("filed") ? "#a9bf86" : "#d8af6c"}"/>
    </g>`;
  }

  return { available, pending, objective, checks, bedroomReady, carbonReady, journal, letter, impression, study, deck, deckArt };
})();
