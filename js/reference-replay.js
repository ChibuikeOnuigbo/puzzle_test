/* The recorder's second pass is filed against the original maintenance tags. */
const ReferenceReplay = (() => {
  const tracks = [
    { room: "hallway", name: "Hallway", camera: "03", reading: 4, bias: 5, tag: [678, 448],
      place: "under the lamp on the hallway side table", crop: "476 245 480 270",
      captions: ["The side-table lamp is lit and reflected in the mirror.", "The side-table lamp goes dark. The shade has stayed in place."],
      record: "The lamp contact cut out only once during the office test. The same wire feeds the camera counter." },
    { room: "kitchen", name: "Kitchen", camera: "02", reading: 17, bias: -4, tag: [919, 465],
      place: "beside the refrigerator in the kitchen", crop: "781 207 498 280.125",
      captions: ["The refrigerator door is closed.", "The refrigerator door is open. The light catches the bottles inside."],
      record: "The door switch made one contact while the recorder was running. It is stamped on the tape as the shelf comes into view." },
    { room: "study", name: "Study", camera: "04", reading: "NOV 14", bias: 2, tag: [760, 454],
      place: "on the desk drawer in the study", crop: "542 260 474 266.625",
      captions: ["A typed sheet stands upright in the roller.", "The typed sheet has dropped flat onto the desk."],
      record: "The return copy let go of the roller. I pinned the camera calibration here before taking its carbon upstairs." },
  ];
  const takeOrders = [
    ["hallway", "kitchen", "study"], ["kitchen", "study", "hallway"], ["study", "hallway", "kitchen"],
  ];
  const take = () => (Number(State.get().counts?.code) || 0) % takeOrders.length;
  const second = (track, index = take()) => 12 + index * 2 + takeOrders[index].indexOf(track.room) * 3;
  const alteredFrame = (track, index = take()) => 1 + (index + Number(track.camera)) % 2;
  const frames = (track, index = take()) => Array.from({ length: 4 }, (_, i) => ({
    time: second(track, index) + track.bias + (i - alteredFrame(track, index)) * 2,
    changed: i === alteredFrame(track, index),
  }));
  const timeStamp = seconds => "8:17:" + String(seconds).padStart(2, "0");
  const offset = track => `${Math.abs(track.bias)} seconds ${track.bias > 0 ? "fast" : "slow"}`;
  const marked = track => State.flag("intakeMarked-" + track.room);
  const read = track => State.flag("intakeTag-" + track.room);
  const complete = () => State.flag("referenceReplayComplete") === true;
  const required = () => State.flag("referenceReplayRequired") === true;
  const available = () => Survey.enabled() && !State.flag("finalOpen") &&
    [0, 1, 2].every(index => State.flag("survey-case-reference-" + index));
  const pending = () => required() && available() && !complete();
  const awake = () => State.flag("intakeReplayOpen") === true;
  const checks = () => tracks.filter(track => marked(track) && read(track)).length + Number(complete());

  function objective() {
    if (!pending()) return null;
    if (!awake()) return "Play the second pass on the basement receiver";
    const unread = tracks.find(track => marked(track) && !read(track));
    if (unread) return "Read the calibration tag " + unread.place;
    if (tracks.some(track => !marked(track))) return "Flag the changed exposures on the basement receiver";
    return "Align the three marked times at the basement receiver";
  }

  function journal() {
    if (!awake()) return "";
    return `<section class="investigation-journal"><h3>Second-pass cassette</h3>
      <p>${checks()} of 4 checks filed.</p>
      ${tracks.filter(track => marked(track) || read(track)).map(track =>
        `<p><b>CAM ${track.camera} · ${track.name}</b>
        ${marked(track) ? timeStamp(marked(track)) + " marked." : ""}
        ${read(track) ? "The counter runs " + offset(track) + "." : "Read the tag " + track.place + "."}</p>`).join("")}
      ${complete() ? `<p>Start of the copy · ${tracks.find(track => track.room === takeOrders[take()][0]).name}.</p>` : ""}
      ${contactFiled() ? `<p>CAM 03 appendix filed · ${contactFiled().name}.</p>` : ""}
    </section>`;
  }

  function fieldTag(room) {
    if (!awake()) return "";
    const track = tracks.find(candidate => candidate.room === room);
    const [x, y] = track.tag;
    return `<g id="v_intake-tag" transform="translate(${x} ${y}) rotate(-4)">
      <path d="M4 2h63v33H5Z" fill="#17140f" opacity=".65"/>
      <path d="M0 0h63v30H0Z" fill="#bda97e" stroke="#5c4e38" stroke-width="1.5"/>
      <path d="M5 3l13-8m-4-2 6 4" stroke="#9b9172" stroke-width="2" stroke-linecap="round"/>
      <text x="34" y="13" text-anchor="middle" font-family="monospace" font-size="9" fill="#463a27">CAM ${track.camera}</text>
      <path d="M8 19h45M8 24h28" stroke="#76654a" opacity=".7"/>
      ${read(track) ? '<path d="M46 22l4 3 7-8" fill="none" stroke="#49624b" stroke-width="2"/>' : ""}
    </g>`;
  }

  function fieldHotspot(room, hs) {
    if (!awake()) return "";
    const track = tracks.find(candidate => candidate.room === room);
    const [x, y] = track.tag;
    return hs("intake-tag", x - 8, y - 7, 78, 45, `Read the CAM ${track.camera} calibration tag`, "v_intake-tag");
  }

  function inspect(room) {
    if (!awake() || (room === "kitchen" && State.flag("falseKitchen"))) return;
    const track = tracks.find(candidate => candidate.room === room);
    if (!read(track)) {
      State.setFlag("intakeTag-" + room);
      State.logEvent("survey", `Read the CAM ${track.camera} calibration tag`);
      AudioM.pickup();
      Rooms.render();
      Game.refreshHUD();
    }
    Puzzles.paperPopup(`CAM ${track.camera} · CALIBRATION TAG`, `
      <div class="work-illustration">${SurveyDelivery.paper(`<g text-anchor="middle" font-family="Georgia" fill="#483827">
        <text x="330" y="63" font-size="27">Station copy · ${track.name}</text>
        <path d="M125 98h410v64H125Z" fill="none" stroke="#80664a" stroke-width="2"/>
        <text x="330" y="137" font-size="24">Counter runs ${offset(track)}</text>
        <text x="330" y="194" font-size="18">Recorded against the office clock</text>
      </g>`, `The ${track.name} camera runs ${offset(track)}.`)}</div>
      <p>${track.record}</p><p>Against the office clock, this camera is <b data-camera-bias="${track.bias}">${offset(track)}</b>.</p>`);
  }

  // Optional appendix. These flags don't count towards the four required checks.
  const contactZones = [
    { id: "door", name: "Kitchen doorway", x: 156, y: 493, area: [4, 23, 15, 47] },
    { id: "table", name: "Side table", x: 584, y: 499, area: [38, 45, 15, 30] },
    { id: "stairs", name: "Foot of the stairs", x: 932, y: 560, area: [65, 51, 17, 33] },
  ];
  const contactTimes = ["8:18:10", "8:18:12", "8:18:14", "8:18:16"];
  const contactFiled = () => contactZones.find(zone => State.flag("hallContactFiled") === zone.id);

  const stripAvailable = () => complete() && available() && State.flag("basementPower") === true;
  function stripArt() {
    if(!stripAvailable())return "";
    return `<g id="v_cam03-strip" data-cam03-strip="" transform="translate(752 412)">
      <path d="M4 6h108l-9 43H5Z" fill="#282125" opacity=".61"/>
      <path d="M0 4h109l-11 41H2Z" fill="#6c6555" stroke="#302923" stroke-width="2"/>
      <path d="M5 7h99l-3 28H6Z" fill="#262b2a" stroke="#978469" stroke-width="1.2"/>
      ${[11,33,55,77].map((x,i)=>`<path d="M${x} 12h17v19H${x}Z" fill="${i===1?"#30332d":"#57635a"}" stroke="#282829"/> <path d="M${x+2} 27l8-8 6 8" fill="none" stroke="#90947c" stroke-width="1.1" opacity="${i===1?".28":".75"}"/>`).join("")}
      <path d="M11 37h53m-52 3h66" stroke="#8b7a60" stroke-width="1.3"/>
      ${contactFiled()?'<path d="M86 34h14v9H84Z" fill="#a48d62"/><path d="M87 39l3 2 6-5" fill="none" stroke="#422e29" stroke-width="1.35"/>':'<path d="M85 34h15l-2 9H84Z" fill="#ad966a"/>'}
      <path d="M4 0h9v16H4Z" fill="#a99c7d" stroke="#4d4338" stroke-width="1.5"/>
    </g>`;
  }
  function stripSpot(hs) {
    return stripAvailable()?hs("cam03-strip",738,401,135,68,contactFiled()?"Review the filed CAM 03 strip":"Lift Mara’s CAM 03 strip","v_cam03-strip"):"";
  }
  function openStrip() {
    if(State.get().room==="basement"&&stripAvailable()&&!Popups.count())contactSheet();
  }
  function filed(showNote = false) {
    const body = document.createElement("div");
    body.innerHTML = journal()+(showNote ? "<p>Mara wrote that the copy reached the west door ahead of her. She left the next check on the back of the room plates.</p>" : "");
    Popups.open({ title: "SECOND PASS · FILED", bodyEl: body });
  }

  function contactSheet() {
    const zone = contactFiled() || contactZones[take()];
    const body = document.createElement("div");
    body.className = "intake-replay contact-sheet";
    body.innerHTML = `<div class="recorder-layout">
      <div class="intake-viewer">
        <div class="return-feed intake-screen">
          <div data-return-image></div><span data-return-time></span>
          <div class="contact-zones" role="group" aria-label="Report location">
            ${contactZones.map(({ id, name, area: [left, top, width, height] }) =>
              `<button type="button" class="contact-zone" data-contact-area="${id}" aria-label="${name}" aria-pressed="false"
              style="left:${left}%;top:${top}%;width:${width}%;height:${height}%"></button>`).join("")}
          </div>
        </div>
        <div class="intake-frames" role="group" aria-label="Exposure times">
          ${contactTimes.map((time, i) => `<button type="button" class="btn small" data-contact-frame="${i}" aria-pressed="false">${time}</button>`).join("")}
        </div>
      </div>
      <aside class="recorder-side recorder-report" aria-label="Hallway contact report">
        <p>Mara: “I marked what was still there after the lamp came back.”</p>
        <details class="recorder-transcript"><summary>Frame transcript</summary><p data-contact-transcript></p></details>
        <form data-contact-report>
          <label>Location<select name="location" required>
            <option value="">Choose a place</option>
            ${contactZones.map(area => `<option value="${area.id}">${area.name}</option>`).join("")}
          </select></label>
          <button type="submit" class="btn small primary">File the sighting</button>
        </form>
        <p class="recorder-feedback" data-contact-status role="status"></p>
      </aside></div>`;
    const still = body.querySelector("[data-return-image]");
    const stamp = body.querySelector("[data-return-time]");
    const transcript = body.querySelector("[data-contact-transcript]");
    const status = body.querySelector("[data-contact-status]");
    const form = body.querySelector("form");
    const location = form.elements.location;
    const frameButtons = [...body.querySelectorAll("[data-contact-frame]")];
    const zoneButtons = [...body.querySelectorAll("[data-contact-area]")];
    const visited = new Set();
    const frames = new Map();
    const description = [
      "The lamp is on. The kitchen doorway, side table and stairs are clear.",
      "The lamp goes out. Nothing enters the hall.",
      `The lamp is back on. A hunched figure stands by the ${zone.name.toLowerCase()}.`,
      `The light holds. The figure remains by the ${zone.name.toLowerCase()}.`,
    ];
    let current = 0;
    let solved = !!contactFiled();

    function markSelection() {
      zoneButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.contactArea === location.value)));
      if (!solved) status.textContent = "";
    }
    function draw(index) {
      current = index;
      visited.add(index);
      if (!frames.has(index)) {
        const frame = Rooms.cameraFrame("hallway", 4, { changed: index === 1 });
        if (index >= 2) frame.insertAdjacentHTML("beforeend", `<g data-contact-figure transform="translate(${zone.x} ${zone.y}) scale(.88)">${CreatureArt.svg("wraith", { phase: index === 2 ? 1.3 : 1.55 })}</g>`);
        frames.set(index, frame);
      }
      still.replaceChildren(frames.get(index));
      const time = contactTimes[index];
      stamp.textContent = `CAM 03 · ${time}`;
      transcript.textContent = `${time}. ${description[index]}`;
      frameButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
      if (!solved) status.textContent = "";
    }
    function seal() {
      location.value = zone.id;
      location.disabled = true;
      form.querySelector("button").disabled = true;
      zoneButtons.forEach(button => { button.disabled = true; });
      markSelection();
      status.textContent = `Filed: ${zone.name}. The lamp recovered; the figure remained. Mara never signed this strip.`;
    }

    frameButtons.forEach((button, i) => button.addEventListener("click", () => draw(i)));
    zoneButtons.forEach(button => button.addEventListener("click", () => {
      location.value = button.dataset.contactArea;
      markSelection();
    }));
    location.addEventListener("change", markSelection);
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (solved) return;
      if (visited.size < contactTimes.length) {
        status.textContent = "Review all four exposures before filing.";
      } else if (current === 1) {
        status.textContent = "That is the relay fault. Pick a frame after the light returns.";
      } else if (current === 0) {
        status.textContent = "This is the clear reference frame. Look at the exposures after the lamp recovers.";
      } else if (location.value !== zone.id) {
        status.textContent = "Nothing remains at the marked spot. Compare the two lit frames after the outage.";
      } else {
        solved = true;
        State.setFlag("hallContactFiled", zone.id);
        State.logEvent("survey", "Filed the CAM 03 contact appendix");
        AudioM.discover();
        seal();
        return;
      }
      AudioM.error();
    });
    draw(solved ? 3 : 0);
    if (solved) seal();
    Popups.open({ title: "CAM 03 · AFTER THE LIGHT RETURNS", bodyEl: body, className: "recorder-panel" });
  }

  function open() {
    if (!available()) return false;
    if (!awake()) {
      State.setFlag("intakeReplayOpen");
      State.setCheckpoint("The receiver has a second pass. Each camera has a calibration tag in its room.");
      Game.refreshHUD();
    }
    if (complete()) {
      filed();
      return true;
    }
    playback();
    return true;
  }

  function playback() {
    const body = document.createElement("div");
    body.className = "intake-replay";
    body.innerHTML = `<div class="recorder-channels" role="group" aria-label="Recorded channels">
      ${tracks.map(({ camera, name, room }) => `<button class="btn small" type="button" data-intake-track="${room}">
        <span aria-hidden="true">${camera}</span>${name}</button>`).join("")}
      </div>
      <div class="recorder-layout">
        <div class="intake-viewer">
          <div class="return-feed intake-screen"><div data-return-image></div><span data-return-time></span></div>
          <div class="intake-frames" role="group" aria-label="Exposure times">
            ${Array.from({ length: 4 }, (_, i) => `<button class="btn small" type="button" data-intake-frame="${i}"></button>`).join("")}
          </div>
          <div class="work-options intake-transport">
            <button class="btn small" type="button" data-intake-play>Replay strip</button>
            <button class="btn small" type="button" data-intake-zoom aria-pressed="false">Close-up</button>
          </div>
        </div>
        <aside class="recorder-side" aria-label="Second-pass log">
          <p>Compare the four exposures on each channel. Flag the moment something in the room changes. The tape shows each camera's local time.</p>
          <details class="recorder-transcript"><summary>Frame transcript</summary><p data-intake-caption></p></details>
          <button class="btn small primary" type="button" data-mark-intake>Flag this exposure</button>
          <p data-intake-status role="status"></p>
          <button class="btn small" type="button" data-intake-align>Open the alignment ledger</button>
        </aside>
      </div>`;
    const screen = body.querySelector("[data-return-image]");
    const stamp = body.querySelector("[data-return-time]");
    const text = body.querySelector("[data-intake-caption]");
    const status = body.querySelector("[data-intake-status]");
    const transport = body.querySelector("[data-intake-play]");
    const zoomButton = body.querySelector("[data-intake-zoom]");
    const mark = body.querySelector("[data-mark-intake]");
    const stripButtons = [...body.querySelectorAll("[data-intake-frame]")];
    const visited = new Map(tracks.map(track => [track.room, new Set()]));
    const stills = new Map();
    let track = tracks.find(entry => !marked(entry)) || tracks[0];
    let position = 0;
    let zoom = false;
    let timer = null;
    function pause() {
      clearInterval(timer);
      timer = null;
      transport.textContent = "Replay strip";
    }
    function draw(index) {
      if (index !== position && !marked(track)) status.textContent = "";
      position = index;
      visited.get(track.room).add(position);
      const sequence = frames(track);
      const { time, changed } = sequence[position];
      const key = track.room + changed;
      if (!stills.has(key)) stills.set(key, Rooms.cameraFrame(track.room, track.reading, { changed }));
      const still = stills.get(key);
      still.setAttribute("viewBox", zoom ? track.crop : "0 0 1280 720");
      if (screen.firstChild !== still) screen.replaceChildren(still);
      stamp.textContent = `CAM ${track.camera} · ${timeStamp(time)}`;
      text.textContent = track.captions[Number(changed)];
      stripButtons.forEach((button, i) => {
        button.textContent = timeStamp(sequence[i].time);
        button.setAttribute("aria-pressed", String(i === position));
      });
    }
    function select(entry) {
      pause();
      track = entry;
      body.querySelectorAll("[data-intake-track]").forEach(button =>
        button.setAttribute("aria-pressed", String(button.dataset.intakeTrack === track.room)));
      mark.disabled = !!marked(track);
      status.textContent = marked(track)
        ? `${timeStamp(marked(track))} filed. ${read(track) ? "Tag verified." : "Read the tag " + track.place + "."}` : "";
      draw(0);
    }
    body.querySelectorAll("[data-intake-track]").forEach((button, i) => button.addEventListener("click", () => select(tracks[i])));
    stripButtons.forEach((button, i) => button.addEventListener("click", () => { pause(); draw(i); }));
    transport.addEventListener("click", () => {
      if (timer) { pause(); return; }
      AudioM.tapeStart();
      draw(0);
      transport.textContent = "Pause strip";
      timer = setInterval(() => {
        draw(position + 1);
        if (position === stripButtons.length - 1) pause();
      }, 1250);
    });
    zoomButton.addEventListener("click", () => {
      zoom = !zoom;
      zoomButton.setAttribute("aria-pressed", String(zoom));
      zoomButton.textContent = zoom ? "Full room" : "Close-up";
      draw(position);
    });
    mark.addEventListener("click", () => {
      pause();
      const frame = frames(track)[position];
      if (visited.get(track.room).size < stripButtons.length || !frame.changed) {
        AudioM.error();
        status.textContent = visited.get(track.room).size < stripButtons.length
          ? "Review all four exposures first." : "The change is elsewhere on this strip.";
        return;
      }
      State.setFlag("intakeMarked-" + track.room, frame.time);
      mark.disabled = true;
      status.textContent = `${timeStamp(frame.time)} filed. ${read(track) ? "Tag verified." : "Read the tag " + track.place + "."}`;
      AudioM.discover();
      Game.refreshHUD();
    });
    body.querySelector("[data-intake-align]").addEventListener("click", () => {
      pause();
      alignment();
    });
    select(track);
    const title = "THE SECOND-PASS CASSETTE";
    Popups.open({ title, bodyEl: body, className: "recorder-panel", onClose: pause,
      ...Game.puzzleGuide({ title, hints: ["Look at the same room in four exposures. The close-up shows where the action happens.",
        "Watch the hallway lamp, the refrigerator door and the sheet in the study typewriter.",
        "Flag the dark lamp, the open refrigerator and the sheet on the desk. Then collect each room’s calibration tag."] }) });
  }

  function alignment() {
    const missingFrames = tracks.filter(track => !marked(track));
    const missingTags = tracks.filter(track => !read(track));
    if (missingFrames.length || missingTags.length) {
      Puzzles.paperPopup("ALIGNMENT LEDGER", `
        ${missingFrames.length ? `<p>Flag an exposure on ${missingFrames.map(track => track.name).join(", ")}.</p>` : ""}
        ${missingTags.length ? `<ul>${missingTags.map(track => `<li>Read the tag ${track.place}.</li>`).join("")}</ul>` : ""}`);
      return;
    }
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.innerHTML = `<p class="work-prompt">Put these exposures on the office clock. Enter the actual seconds after 8:17 for each camera. Then identify where the copy started.</p>
      <div class="work-illustration"></div>
      <form class="work-controls" data-intake-ledger>
        <div class="intake-readings">${tracks.map(track => `<label>${track.name} <span>${timeStamp(marked(track))} · ${offset(track)}</span>
          <input type="number" required min="0" max="59" step="1" inputmode="numeric" name="${track.room}" aria-label="${track.name} actual seconds"></label>`).join("")}</div>
        <label>First channel<select required name="origin"><option value="">Choose the first camera</option>
          ${tracks.map(track => `<option value="${track.room}">CAM ${track.camera} · ${track.name}</option>`).join("")}</select></label>
        <button class="btn small primary" type="submit">File the transfer times</button>
      </form><p class="work-response" role="status"></p>`;
    const art = body.querySelector(".work-illustration");
    const form = body.querySelector("form");
    const status = body.querySelector("[role=status]");
    const colors = ["#925635", "#4e7051", "#526674"];
    const xAt = value => 133 + 8 * value;
    const inputs = tracks.map(track => form.elements.namedItem(track.room));
    function draw() {
      art.innerHTML = SurveyDelivery.paper(`<g font-family="Georgia" fill="#483827">
        <text x="330" y="43" text-anchor="middle" font-size="22">Office clock · 8:17 PM</text>
        ${[0, 10, 20, 30, 40, 50, 59].map(second => `<path d="M${xAt(second)} 65v104" stroke="#877354" opacity=".5"/>
          <text x="${xAt(second)}" y="192" text-anchor="middle" font-size="16">:${String(second).padStart(2, "0")}</text>`).join("")}
        ${tracks.map((track, i) => {
          const y = 81 + i * 37;
          const input = inputs[i];
          return `<text x="45" y="${y + 5}" font-size="17">CAM ${track.camera}</text>
            <path d="M133 ${y}h472" stroke="#8b7452"/>
            ${input.value !== "" && input.validity.valid ? `<circle cx="${xAt(+input.value)}" cy="${y}" r="9" fill="${colors[i]}" stroke="#3d382e" stroke-width="2"/>` : ""}`;
        }).join("")}
      </g>`, "Three channels on the same office clock. A pin marks each entered second.");
    }
    form.addEventListener("input", () => { status.textContent = ""; draw(); });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const wrong = tracks.find((track, i) => Number(inputs[i].value) !== marked(track) - track.bias);
      if (wrong || form.elements.origin.value !== takeOrders[take()][0]) {
        AudioM.error();
        status.textContent = wrong ? `Check the ${wrong.name} counter against its tag.` : "Read the pins from left to right. Which pulse reached the office clock first?";
        return;
      }
      State.setFlag("referenceReplayComplete");
      State.setCheckpoint("Filed the second pass. The copier was already following the route into the west rooms.");
      AudioM.discover();
      Popups.closeAll();
      Rooms.render(); Game.refreshHUD();
      filed(true);
    });
    draw();
    const title = "ALIGNMENT LEDGER";
    Popups.open({ title, bodyEl: body, className: "work-panel", ...Game.puzzleGuide({ title, hints: [
      "Each number from the tape is a reading from a different counter.",
      "Subtract seconds from a fast counter. Add seconds to a slow one.",
      "The first channel has the smallest corrected second. Use the pins to check your order."] }) });
  }

  return { open, pending, objective, journal, checks, fieldTag, fieldHotspot, inspect, stripArt, stripSpot, openStrip };
})();
