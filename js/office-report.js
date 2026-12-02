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
  const checks = () => ["letter", "impression", "carbon", "line", "filed"].filter(filed).length;

  function lead() {
    if (!filed("letter")) return "Open the restored dining sideboard and read Mara’s unsent letter";
    if (!filed("impression")) return "Read the witness impression clipped to the restored Spare Bedroom plans";
    if (!filed("carbon")) return "Align the torn carbon at the Study typewriter";
    if (!filed("line")) return "Match the witness impression on the office recorder below the basement monitors";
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
      reconstruct();
    });
  }

  function reconstruct() {
    bench("Reconstruct the filing route", "route", "Use the original line and the guide instructions to reproduce the dispatch that reached the street register. Run a proof first, then file the reconstruction.",
      ["The matching office line says Training was patched into File.", "The original Study instructions say what the Training guide did to the left field.", "Try Training, mask the left field, and send the proof to File."],
      ({ art, form, respond, close }) => {
        form.innerHTML = `<div class="work-inputs report-route-inputs">
          <label>Feed tray<select name="feed"><option value="survey">Survey</option><option value="training">Training</option></select></label>
          <label>Left guide<select name="guide"><option value="open">Keep both fields</option><option value="mask">Mask address</option></select></label>
          <label>Out socket<select name="out"><option value="hold">Hold</option><option value="file">File</option></select></label>
          </div><div class="work-options"><button class="btn small" type="button" data-report-proof>Run a proof</button>
          <button class="btn primary small" type="submit">File the reconstruction</button></div>`;
        let preview = false;
        const fields = ["feed", "guide", "out"];
        const values = () => fields.map(key => form.elements.namedItem(key).value);
        function draw() {
          const [feed, guide, out] = values();
          const selected = fields.map(key => form.elements.namedItem(key).selectedOptions[0].textContent);
          const reading = out === "hold" ? "Waiting in Hold" : guide === "mask" ? "Register copy · address blank" : "Register copy · House 17";
          art.innerHTML = SurveyDelivery.paper(`<g font-family="Georgia" text-anchor="middle" fill="#574331">
            <text x="330" y="41" font-size="22">Property office · filing circuit</text>
            <path d="M75 103H586" stroke="${preview ? "#587358" : "#937e5c"}" stroke-width="4" stroke-dasharray="${preview ? "none" : "4 4"}"/>
            ${selected.map((name, i) => `<g transform="translate(${41 + i * 204} 76)"><rect width="169" height="53" rx="3" fill="#c8b58c" stroke="#7a6149"/>
              <text x="84.5" y="33" font-size="17">${name}</text></g>`).join("")}
            <rect x="120" y="148" width="420" height="53" fill="${preview ? "#ded0a5" : "#c3ad82"}" stroke="#87694e"/>
            ${preview && out === "file" ? `<path d="M242 148v53" stroke="#97835d"/>
              <text x="181" y="168" font-size="13">ADDRESS</text><text x="181" y="189" font-size="18">${guide === "mask" ? "—" : "17"}</text>
              <text x="391" y="169" font-size="14">VACANT · OFFICE COPY</text>
              ${[351, 378, 405, 432].map(x => `<rect x="${x}" y="181" width="12" height="8" fill="#5b7056"/>`).join("")}
              ${feed === "training" ? '<path d="M493 181l8-4 7 4-7 9Z" fill="#9a5745"/>' : ""}`
              : `<text x="330" y="180" font-size="18">${preview ? reading : "Proof tray empty"}</text>`}
            </g>`, preview ? reading : "Filing proof tray is empty.");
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
      <p>That is why Mara’s envelope came back blank. The original still has the full line. The sealed door will take you to the reel.</p>`);
  }

  function deck() {
    if (!available()) return;
    if (filed("filed")) reportReceipt();
    else if (filed("line")) reconstruct();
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
