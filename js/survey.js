/* The optional full survey keeps filed records in the ordinary local save. */
const Survey = (() => {
  const enabled = () => State.flag("fullSurvey") === true;
  const seen = ([room, spot]) => State.flag("survey-source-" + room + "-" + spot);
  const filed = (file, index) => State.flag("survey-case-" + file.id + "-" + index);
  const caseCount = () => SURVEY_FILES.reduce((total, file) => total + file.cases.length, 0);

  function observe(room, spot) {
    if (!enabled() || (room === "kitchen" && State.flag("falseKitchen"))) return;
    const source = SURVEY_FILES.flatMap(file => file.sources)
      .find(record => record[0] === room && record[1] === spot);
    if (!source || seen(source)) return;
    State.setFlag("survey-source-" + room + "-" + spot);
    toast("Filed · " + source[2]);
  }

  const needs = {
    west: [["portraitSorted", "Resolve the three witness plates in the Front Bedroom."],
      ["vacancyRegister", "Correct the Vacancy Register in the West Bedroom."]],
    cut: [["annexProof", "Recover the uncropped contact strip from the Negative Vault."],
      ["signalRunComplete", "Tune both relays and reach the exit lamp in the Signal Test."]],
  };
  const outstanding = file => (needs[file.id] || []).filter(([flag]) => !State.flag(flag));
  const missing = file => file.sources.filter(source => !seen(source));
  const done = file => file.cases.every((_, i) => filed(file, i)) && !outstanding(file).length;
  const nextFile = () => SURVEY_FILES.find(file => !done(file));
  const totalFiled = () => SURVEY_FILES.reduce((total, file) =>
    total + file.cases.filter((_, i) => filed(file, i)).length, 0);

  function objective() {
    if (!enabled() || !State.flag("surveyGate")) return null;
    const file = SURVEY_FILES.find(entry => entry.id === State.flag("surveyGate"));
    if (!file || done(file)) return null;
    const source = missing(file)[0];
    if (source) return "Inspect " + source[2].toLowerCase() + " in " + ROOM_CONFIG[source[0]].name;
    if (file.cases.some((_, i) => !filed(file, i))) return "File the " + file.title + " sheet in Mission Notes";
    return outstanding(file)[0]?.[1];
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
    const sources = file.sources.map(source => {
      const [room, , label, evidence] = source;
      const collected = seen(source);
      return `<li><b>${label}</b> <span class="dim">${ROOM_CONFIG[room].name}</span>
        <p>${collected ? evidence : "Inspect the object in this room to file its record."}</p></li>`;
    }).join("");
    const checks = outstanding(file).map(([, label]) => `<li>${label}</li>`).join("");
    body.innerHTML = `
      <p class="survey-progress">Filed ${totalFiled()} of ${caseCount()} survey cases</p>
      <div class="survey-grid">
        <div><h3>Field records</h3><ul class="survey-records">${sources}</ul></div>
        <div class="survey-cases"></div>
      </div>
      ${checks ? `<h3>Field checks</h3><ul class="survey-checks">${checks}</ul>` : ""}`;
    const host = body.querySelector(".survey-cases");

    function paint() {
      const index = file.cases.findIndex((_, i) => !filed(file, i));
      body.querySelector(".survey-progress").textContent = `Filed ${totalFiled()} of ${caseCount()} survey cases`;
      if (index < 0) {
        host.innerHTML = "<h3>Casework complete</h3><p>The deductions are in the file. Finish any field checks below, then return to the room.</p>";
        return;
      }
      const [name, prompt, fields, answers, result] = file.cases[index];
      host.innerHTML = `<h3>${name}</h3><p>${prompt}</p>
        ${missing(file).length ? '<p class="dim">Collect the field records before filing this case.</p>' : `
        <form data-survey-case="${index}">
          ${fields.map(([label, options], i) => options
            ? `<label>${label}<select name="field${i}" required><option value="">Select</option>${options.map(option => `<option>${option}</option>`).join("")}</select></label>`
            : `<label>${label}<input name="field${i}" type="number" step="any" required></label>`).join("")}
          <button type="submit" class="btn small primary">File deduction</button>
        </form><p role="status" class="survey-feedback"></p>`}`;
      const form = host.querySelector("form");
      if (!form) return;
      form.addEventListener("submit", event => {
        event.preventDefault();
        const values = new FormData(form);
        const matches = fields.every(([, options], i) => {
          const value = values.get("field" + i);
          return options ? value === answers[i] : value !== "" && Number(value) === Number(answers[i]);
        });
        if (!matches) {
          host.querySelector("[role=status]").textContent = "These entries disagree with the field records. Check both parts before filing.";
          AudioM.error();
          return;
        }
        if (filed(file, index)) return;
        State.setFlag("survey-case-" + file.id + "-" + index);
        State.logEvent("survey", name);
        if (done(file)) State.setCheckpoint(file.title + " · field sheet filed");
        AudioM.discover();
        Game.refreshHUD();
        body.querySelector(".survey-progress").textContent = `Filed ${totalFiled()} of ${caseCount()} survey cases`;
        host.innerHTML = `<h3>${name}</h3><p role="status">${result}</p>
          <button type="button" class="btn small primary" data-survey-next>${index === file.cases.length - 1 ? "Finish sheet" : "Next case"}</button>`;
        const next = host.querySelector("[data-survey-next]");
        next.addEventListener("click", () => {
          if (index === file.cases.length - 1) Popups.close(handle);
          else paint();
        });
        next.focus({ preventScroll: true });
      });
    }

    const handle = Popups.open({ title: file.title, bodyEl: body, className: "survey-panel" });
    paint();
  }

  return { enabled, observe, guard, open, objective, totalFiled, caseCount };
})();
