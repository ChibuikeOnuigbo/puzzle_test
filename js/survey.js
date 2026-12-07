/* The optional full survey keeps filed records in the ordinary local save. */
const Survey = (() => {
  const enabled = () => State.flag("fullSurvey") === true;
  const referenceOptional = () => enabled() && State.flag("referenceFileOptional") === true;
  const seen = ([room, spot]) => State.flag("survey-source-" + room + "-" + spot);
  const filed = (file, index) => State.flag("survey-case-" + file.id + "-" + index);
  const caseCount = () => SURVEY_FILES.reduce((total, file) => total + file.cases.length, 0);
  const stations = {
    route: { file: "delivery", cases: [0, 1, 2], records: [0, 1, 2], room: "porch",
      title: "Route card", place: "the doormat", setup: SurveyDelivery.setup },
    scale: { file: "inventory", cases: [0, 1], records: [0, 1], room: "kitchen",
      title: "Counter scale", place: "the scale beside the bread board", setup: SurveyKitchen.scale,
      available: () => !State.flag("falseKitchen") },
    service: { file: "inventory", cases: [2], records: [2], room: "diningroom",
      title: "Service slip", place: "the slip on the sideboard", setup: SurveyKitchen.service,
      available: () => !State.flag("roomDeleted_child") },
    receiver: { file: "reference", cases: [0, 1, 2], records: [0, 1, 2], room: "basement",
      title: "Receiver deck", place: "the receiver below the recorder", setup: SurveyReceiver,
      available: () => State.flag("basementPower") },
    folio: { file: "west", cases: [0, 1, 2], records: [0, 1, 2], room: "westbedroom",
      title: "Window and linen folio", place: "the folio on the bedside chest", setup: SurveyWest },
    archive: { file: "archive", cases: [0, 1, 2], records: [0, 1, 2], room: "diningroom",
      title: "Archive intake desk", place: "the intake ledger below the archive shelves", setup: SurveyArchive,
      available: () => State.flag("roomDeleted_child") },
    loupe: { file: "cut", cases: [0], records: [0, 2], room: "vault",
      title: "Transmitted-light bench", place: "the light box below the film trays", setup: SurveyFilm.loupe },
    timing: { file: "cut", cases: [1, 2], records: [0, 1], room: "projection",
      title: "Shutter and relay timing", place: "the timing console beside the frame selector", setup: SurveyFilm.console },
    splicer: { file: "splice", cases: [0, 1, 2], records: [0, 1, 2], room: "memory",
      title: "Splicing bench", place: "the film bench under the camera", setup: SurveySplice.setup },
  };
  const stationFor = (file, index) => Object.entries(stations).find(([, station]) =>
    station.file === file.id && station.cases.includes(index));
  const accessible = station => State.get().room === station.room && !Investigation.trapped()
    && (!station.available || station.available());

  function observe(room, spot) {
    if (!enabled() || (room === "kitchen" && State.flag("falseKitchen"))) return;
    const source = SURVEY_FILES.flatMap(file => file.sources)
      .find(record => record[0] === room && record[1] === spot);
    if (!source || seen(source)) return;
    State.setFlag("survey-source-" + room + "-" + spot);
    if (State.flag("surveyGate")) Game.refreshHUD();
  }

  const needs = {
    reference: [["demo-filed", "Reconstruct the demonstration record at the Conservatory gramophone and Study tape."],
      ["counterfoil-filed", "Compare both slips at Mara’s press in the Study."],
      ["referenceReplayComplete", "Play the second pass at the basement receiver, collect the three camera tags, and file the aligned times."]],
    west: [["portraitSorted", "Resolve the three witness plates in the Front Bedroom."],
      ["vacancyRegister", "Correct the Vacancy Register in the West Bedroom."]],
    cut: [["annexProof", "Recover the uncropped contact strip from the Negative Vault."],
      ["operator-order", "Reconstruct Mara Hale’s route and file the stamp order in the transfer book."],
      ["report-filed", "Reconstruct Mara’s unsent report with the original desk line before opening the sealed door."],
      ["signalRunComplete", "Tune both relays and reach the exit lamp in the Signal Test."],
      ["signalReturnComplete", "Light all three lamps and cross the shutter in the Return Circuit."]],
  };
  const outstanding = file => (needs[file.id] || []).filter(([flag]) => !State.flag(flag)
    && !(flag === "demo-filed" && !DemoRecords.pending())
    && !(flag === "counterfoil-filed" && !Counterfoil.pending())
    && !(flag === "referenceReplayComplete" && !ReferenceReplay.pending())
    && !(flag === "operator-order" && !OperatorTrail.pending())
    && !(flag === "report-filed" && !OfficeReport.pending())
    && !(flag === "signalReturnComplete" && State.flag("finalOpen")));
  const missing = file => file.sources.filter(source => !seen(source));
  const done = file => file.cases.every((_, i) => filed(file, i)) && !outstanding(file).length;
  const nextFile = () => SURVEY_FILES.find(file => !done(file));
  const totalFiled = () => SURVEY_FILES.reduce((total, file) =>
    total + file.cases.filter((_, i) => filed(file, i)).length, 0);

  function record(file, index) {
    if (filed(file, index)) return;
    State.setFlag("survey-case-" + file.id + "-" + index);
    State.logEvent("survey", file.cases[index][0]);
    if (done(file)) State.setCheckpoint(file.title + " · field sheet filed");
    AudioM.discover();
    Game.refreshHUD();
  }

  function completeStation(id, index) {
    const station = stations[id];
    if (!enabled() || !station?.cases.includes(index) || !accessible(station)) return false;
    const file = SURVEY_FILES.find(candidate => candidate.id === station.file);
    const [, , result] = file.cases[index];
    if (filed(file, index)) return { result };
    if (station.cases.find(candidate => !filed(file, candidate)) !== index) return false;
    const missing = station.records.map(i => file.sources[i]).filter(source => !seen(source));
    if (missing.length) return { missing: missing.map(([, , label]) => label) };
    record(file, index);
    return { result };
  }

  function recordsMarkup(records) {
    return `<ul class="survey-records">${records.map(source => {
      const [room, , label, evidence] = source;
      return `<li><b>${label}</b> <span class="dim">${ROOM_CONFIG[room].name}</span>
        <p>${seen(source) ? evidence : "Inspect the object in this room to file its record."}</p></li>`;
    }).join("")}</ul>`;
  }

  function objective() {
    if (!enabled()) return null;
    const file = SURVEY_FILES.find(entry => entry.id === State.flag("surveyGate"));
    if (!file || done(file)) return SurveyDelivery.retainerPending() && State.get().room === "porch"
      ? "Check the route card under the doormat and release the key beneath the dark pot" : cutLead();
    const source = missing(file)[0];
    if (source) return "Inspect " + source[2].toLowerCase() + " in " + ROOM_CONFIG[source[0]].name;
    const next = file.cases.findIndex((_, i) => !filed(file, i));
    if (next >= 0) {
      const [, station] = stationFor(file, next);
      return `Check ${station.place} in ${ROOM_CONFIG[station.room].name}`;
    }
    return outstanding(file)[0]?.[1];
  }

  function cutLead() {
    if (Investigation.encounter() !== "restored" || State.flag("finalOpen") || OperatorTrail.pending()) return null;
    if (!State.flag("annexVaultOpen")) return "Set the frame drums in the Projection Booth off the basement";
    if (DarkroomBypass.pending()) return "Isolate the training return at the Negative Vault light bench";
    if (!State.flag("survey-case-cut-0") || !State.flag("annexProof")) return "Align the original strip at the Negative Vault light box";
    if (!State.flag("survey-case-cut-1") || !State.flag("survey-case-cut-2")) return "Set the shutter and relay timing in the Projection Booth";
    if (!State.flag("signalRunComplete")) return "Clear the Signal Test in the Projection Booth";
    if (!State.flag("signalReturnComplete")) return "Send the contact strip through the Return Circuit";
    return null;
  }

  function guard(id) {
    if (!enabled()) return true;
    const file = SURVEY_FILES.find(entry => entry.id === id);
    if (done(file)) {
      if (State.flag("surveyGate") === id) State.setFlag("surveyGate", false);
      return true;
    }
    State.setFlag("surveyGate", id);
    Game.refreshHUD();
    open(file);
    return false;
  }

  function open(file = nextFile() || SURVEY_FILES.at(-1)) {
    if (!enabled()) return;
    const body = document.createElement("div");
    body.className = "survey-sheet";
    body.dataset.surveyFile = file.id;
    const index = file.cases.findIndex((_, i) => !filed(file, i));
    const [id, station] = index < 0 ? [] : stationFor(file, index);
    const replayPending = file.id === "reference" && ReferenceReplay.pending();
    const checks = outstanding(file).map(([, label]) => `<li>${label}</li>`).join("");
    body.innerHTML = `
      <p class="survey-progress">Filed ${totalFiled()} of ${caseCount()} survey cases${file.id === "reference" && referenceOptional() ? " · Optional casework" : ""}</p>
      <div class="survey-grid">
        <div><h3>Field records</h3>${recordsMarkup(file.sources)}</div>
        <div class="survey-cases">${station ? `<h3>${file.cases[index][0]}</h3><p>${file.cases[index][1]}</p>
          <p>Use ${station.place} in ${ROOM_CONFIG[station.room].name}.</p>
          ${accessible(station) ? `<button type="button" class="btn small primary" data-survey-station="${id}">Open ${station.title.toLowerCase()}</button>` : ""}`
          : replayPending ? `<h3>Second-pass cassette</h3><p>${ReferenceReplay.objective()}.</p>
            ${State.get().room === "basement" ? '<button type="button" class="btn small primary" data-open-intake>Open the replay deck</button>' : ""}`
            : checks ? "<h3>Field checks pending</h3><p>Check the listed fixtures before returning to this door.</p>"
            : "<h3>Casework complete</h3><p>The deductions are in the file. Return to the room once the field checks are complete.</p>"}
        </div>
      </div>
      ${checks ? `<h3>Field checks</h3><ul class="survey-checks">${checks}</ul>` : ""}`;
    const handle = Popups.open({ title: file.title, bodyEl: body, className: "survey-panel" });
    body.querySelector("[data-survey-station]")?.addEventListener("click", () => {
      Popups.close(handle);
      work(id);
    });
    body.querySelector("[data-open-intake]")?.addEventListener("click", () => {
      Popups.close(handle);
      ReferenceReplay.open();
    });
  }

  function work(id) {
    const station = stations[id];
    if (!enabled() || !station || !accessible(station)) return false;
    if (id === "receiver" && !GateNegative.evidenceReady()) return true;
    if (id === "receiver" && GateNegative.pending()) return GateNegative.open();
    if (id === "receiver" && SluiceEscape.pending()) {
      Puzzles.paperPopup("NO RETURN FROM THE STREET", "<p>The reel proves the street is there. The deck still gets no physical return. Follow the real drain under the desk and reach the porch by the service route.</p>");
      return true;
    }
    if (id === "receiver" && DocketRoom.pending()) {
      Puzzles.paperPopup("THE WIRE GOES UP", "<p>The intake listens to the dummy line. Mara left its original docket at the top of the wire stair.</p>");
      return true;
    }
    if (id === "loupe" && DarkroomBypass.pending()) return DarkroomBypass.open();
    const closeLabel = Popups.count() ? "Close the workbench" : "Back to the room";
    const file = SURVEY_FILES.find(candidate => candidate.id === station.file);
    const records = station.records.map(i => file.sources[i]);
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.dataset.workbench = id;
    body.innerHTML = `<div class="work-area"></div>
      <details class="work-records"><summary>Relevant field records</summary>${recordsMarkup(records)}</details>`;
    const area = body.querySelector(".work-area");

    function paint() {
      const index = station.cases.find(i => !filed(file, i));
      if (index === undefined) {
        area.innerHTML = `<h3>Filed in ${file.title}</h3><ul class="work-results">${station.cases.map(i =>
          `<li><b>${file.cases[i][0]}</b><p>${file.cases[i][2]}</p></li>`).join("")}</ul>`;
        return;
      }
      const [name, originalPrompt] = file.cases[index];
      const prompt = id === "folio" && index === 0 && State.flag("westTracingMounted")
        ? "Turn the drawing until the vent and north notch line up."
        : id === "archive" && index === 2 && State.flag("archiveReturnMap")
          ? "Follow the sketch from the serving board."
          : id === "timing" && index === 1 ? "Align the film edge and shutter hold at the end pin." : originalPrompt;
      area.innerHTML = `<h3 tabindex="-1">${name}</h3><p class="work-prompt">${prompt}</p>
        <div class="work-illustration"></div><div class="work-controls"></div><p class="work-response" role="status"></p>`;
      const art = area.querySelector(".work-illustration");
      const controls = area.querySelector(".work-controls");
      const status = area.querySelector("[role=status]");
      const missingRecords = records.filter(record => !seen(record));
      function respond(message, isError = false) {
        status.textContent = message;
        status.classList.toggle("work-error", isError);
        if (isError) AudioM.error();
      }
      function clearError() {
        if (status.classList.contains("work-error")) respond("");
      }
      controls.addEventListener("input", clearError, true);
      controls.addEventListener("click", clearError, true);
      function finish() {
        if (filed(file, index)) return;
        const completion = completeStation(id, index);
        if (!completion?.result) return;
        respond(completion.result);
        const more = station.cases.some(i => !filed(file, i));
        controls.innerHTML = `<button class="btn small primary" data-work-next type="button">${more ? "Next check" : closeLabel}</button>`;
        const next = controls.querySelector("button");
        next.addEventListener("click", () => {
          if (!more) Popups.close(handle);
          else {
            paint();
            area.querySelector("h3").focus();
          }
        });
        next.focus();
      }
      station.setup({ index, art, controls, respond, finish });
      if (missingRecords.length) {
        controls.replaceChildren();
        body.querySelector("details").open = true;
        respond("Find the missing field records before working here.");
      }
    }

    const handle = Popups.open({ title: station.title, bodyEl: body, className: "work-panel" });
    paint();
    return true;
  }

  return { enabled, referenceOptional, observe, guard, open, work, completeStation, objective, totalFiled, caseCount };
})();
