/* The cradle that carried Mara's two passengers beneath the copied strip. */
const Refuge = (() => {
  const prefix = "refuge-";
  const loft = "refugeloft", walk = "refugewalk";
  const get = key => State.flag(prefix + key);
  const set = (key, value = true) => State.setFlag(prefix + key, value);
  const here = room => State.get().room === room;
  const complete = () => get("filed") === true;
  const available = () => State.flag("refugeRequired") === true && State.flag("fullSurvey") === true &&
    State.flag("portraitSorted") === true && Investigation.encounter() === "restored" &&
    [0, 1, 2].every(i => State.flag("survey-case-west-" + i));
  const active = () => available() && (here(loft) || here(walk));
  const pending = () => available() && !complete() && !State.flag("finalOpen");
  const redraw = () => { Rooms.render(); Game.refreshHUD(); };
  const rigs = [[1, 2, 4], [2, 1, 5], [3, 2, 5], [2, 3, 6], [1, 3, 7], [3, 1, 6]];
  const story = "Mara lowered two people below the part the office copied. The child's sling has a shoe buckle sewn into it. The taller sling has a fresh handprint on the release edge.";
  const hints = [
    "The split yoke is beneath the loft hammock. Its padded heel is on the balance walk.",
    "Read the canvas tracing in the loft and the fixed rail mark on the balance walk. The square seam replaces the tracing's zero. Count the two loads from that mark.",
    "Set both jaws to the loads. Hold the felt brake before testing. If the catcher drops, unload the line behind the canvas screen in the loft.",
  ];

  function pattern() {
    const n = Math.trunc(Number(State.get().counts?.code)) || 0;
    const [stop, small, tall] = rigs[((n % rigs.length) + rigs.length) % rigs.length];
    return { stop, small, tall };
  }
  function objective() {
    if (!pending()) return null;
    if (!active()) return "Find Mara’s missing contact sleeve through the open loft passage in the West Bedroom";
    if (get("snag")) return "Unload the cradle behind the loft screen";
    if (get("lifted")) return "Take the contact sleeve under the raised cradle";
    if (!get("joined")) return "Find the two parts of Mara’s cradle yoke";
    return "Match the two canvas loads to the rail. Set the felt brake before testing";
  }
  const journal = () => complete() ? `<section class="investigation-journal"><h3>The Empty Hammocks</h3><p>${story}</p>
    <p>The impression sleeve fits the foldout on the West Bedroom chest. Mara's last mark points downhill, toward the old tram steps.</p></section>` : "";
  function showGuide(title, bodyHTML) {
    return Popups.open({title,bodyHTML,className:"work-panel",...Game.puzzleGuide({title,hints})});
  }
  function explainFolio() {
    showGuide("THE EMPTY FOLD", "<p>The West folio is missing its backing-board impression. A strip of hammock cloth snags on the open passage beside the register.</p>");
  }
  function collect(part) {
    if (!active() || get(part) || !here(part === "yoke" ? loft : walk)) return;
    set(part); AudioM.pickup(); Dialogue.clear(); redraw();
    Dialogue.say(part === "yoke" ? "A split lifting yoke. One end still has a seat for a padded heel." : "The felt heel fits the split yoke. The bare iron won't touch the rail.");
  }
  function drawing() {
    if (!active() || !here(loft)) return;
    set("canvas"); Dialogue.clear();
    const {small,tall} = pattern(), x = i => 61 + i * 44, adult = x(tall), child = x(small);
    showGuide("THE HANGING TRACING", `<div class="work-illustration"><svg viewBox="0 0 408 157" role="img" aria-labelledby="refuge-tracing-caption">
      <title id="refuge-tracing-caption">The small load is ${small} teeth from the square seam; the tall load is ${tall} teeth from it.</title>
      <path d="M20 14h364l-10 118-6 9H26Z" fill="#b69b70" stroke="#6c5739" stroke-width="4"/>
      <path d="M${x(0)} 112h308" stroke="#564936" stroke-width="3"/>
      ${Array.from({length:8},(_,i)=>`<path d="M${x(i)} 105v14" stroke="#533c2c" stroke-width="${i===0?4:2}"/>`).join("")}
      <path d="M${x(0)-9} 97h18v18h-18Z" fill="none" stroke="#624939" stroke-width="3"/>
      <g fill="#6d5940" stroke="#564633" stroke-width="2"><path d="M${child-8} 53q-8 26 3 30 14 5 12-13-1-23-15-17Z"/>
        <path d="M${adult-11} 29q-9 27 1 54 20 7 23-12V41q-2-19-24-12Z"/></g>
      <path d="M${child} 84v23m${adult-child} -23v23" fill="none" stroke="#4e3e2d" stroke-width="2" stroke-dasharray="3 3"/>
    </svg></div><p>The canvas starts at its <b>square seam</b>, not at the end of the rail.</p>
      <details><summary>Describe the tracing</summary><p data-refuge-span="${small},${tall}">From the square seam: small load ${small} teeth, tall load ${tall} teeth.</p></details>`);
  }
  function rail() {
    if (!active() || !here(walk)) return;
    set("rail"); Dialogue.clear();
    const {stop} = pattern();
    showGuide("THE RAIL STOP", `<p>The square seam hooks over tooth <b data-refuge-stop="${stop}">${stop}</b> on this fixed rail.</p><p>The two jaws follow the canvas marks from that seam.</p>`);
  }
  function brake() {
    if (!active() || !here(walk) || get("lifted")) return;
    if (get("snag")) return Dialogue.say("The catch won't release under load. The unloading strap is behind the loft screen.");
    const engaged = !get("brake");
    set("brake",engaged);
    AudioM.woodCatch(); redraw();
    Dialogue.say(engaged ? "The felt brake is pressed against the drum." : "The brake is off. The bare drum will ring.");
  }
  function unload() {
    if (!active() || !here(loft)) return;
    if (!get("snag")) return Dialogue.say("The screen hides the unloading strap from the walkway.");
    set("snag",false);set("brake",false);
    AudioM.woodCatch();redraw();
    Dialogue.say("The screen muffles the strap. The catcher lets go.");
  }
  function jam(handle, message) {
    set("snag");set("brake",false);
    Popups.close(handle); AudioM.dread(); redraw();
    Dialogue.say(message + " Unload it from behind the loft screen.");
  }
  function winch() {
    if (!active() || !here(walk) || get("lifted")) return;
    if (get("snag")) return Dialogue.say("The catcher is down. Unload the strap in the loft.");
    if (!get("yoke") || !get("heel")) return Dialogue.say("The drum needs its split yoke and padded heel.");
    Dialogue.clear();
    if (!get("joined")) {
      const handle = Popups.open({title:"THE CRADLE YOKE", bodyHTML:"<p>Fit the felt heel to the split end of the lifting yoke.</p>", ...Game.puzzleGuide({title:"The cradle yoke",hints}),
        buttons:[{label:"Fit the heel",cls:"primary",close:false,onClick() {
          if (!here(walk) || get("joined")) return;
          set("joined");Popups.close(handle);AudioM.woodCatch();redraw();winch();
        }},...Game.puzzleGuide({title:"The cradle yoke",hints}).buttons]});
      return;
    }
    if (!get("rail") || !get("canvas")) return showGuide("THE UNSET YOKE", "<p>The trial would tear the cloth. Read the loft tracing and the fixed rail stop first.</p>");
    const body = document.createElement("div");
    const picked = get("jaws");
    const safeValue = (value,dflt) => Number.isInteger(value) && value >= 1 && value <= 10 ? value : dflt;
    const {stop,small,tall} = pattern();
    body.className = "refuge-work";
    body.innerHTML = `<div class="refuge-rig" aria-hidden="true"></div>
      <form><div class="refuge-jaws">
        <div><label for="refuge-small">Small jaw</label><output for="refuge-small"></output><input id="refuge-small" type="range" name="small" min="1" max="10" value="${safeValue(picked?.[0],2)}"></div>
        <div><label for="refuge-tall">Tall jaw</label><output for="refuge-tall"></output><input id="refuge-tall" type="range" name="tall" min="1" max="10" value="${safeValue(picked?.[1],6)}"></div>
      </div><p class="refuge-brake">${get("brake") ? "Felt brake on" : "Brake off · bare drum"}</p>
      <button class="btn small primary" type="submit">Test the lift</button></form>`;
    const form = body.querySelector("form"), art = body.querySelector(".refuge-rig");
    const values = () => [Number(form.elements.small.value), Number(form.elements.tall.value)];
    const paint = () => {
      const [short,long] = values(), x = v => 18 + v * 31;
      for (const input of form.querySelectorAll("input")) {
        input.previousElementSibling.value = input.value;
        input.setAttribute("aria-valuetext","Tooth " + input.value);
      }
      art.innerHTML = `<svg viewBox="0 0 380 128">
        <path d="M49 64h279v20H49Z" fill="#766448" stroke="#423527" stroke-width="3"/>
        ${Array.from({length:10},(_,i)=>`<path d="M${x(i+1)} 72v16" stroke="#d8bd88" stroke-width="2"/><text x="${x(i+1)}" y="105" text-anchor="middle" fill="#ccb795" font-size="11">${i+1}</text>`).join("")}
        <path d="M${x(stop)-6} 69v13h12V69Z" fill="none" stroke="#2b2620" stroke-width="2"/>
        <path d="M${x(short)-7} 58v23h14V58" fill="none" stroke="#a6ba9d" stroke-width="6"/>
        <path d="M${x(long)-8} 42v39h16V42" fill="none" stroke="#c8a36c" stroke-width="6"/>
      </svg>`;
    };
    paint();
    form.addEventListener("input",paint);
    form.addEventListener("change",()=>set("jaws",values()));
    const handle = Popups.open({title:"THE LIFTING CRADLE",bodyEl:body,className:"work-panel",...Game.puzzleGuide({title:"The lifting cradle",hints})});
    form.addEventListener("submit",e=>{
      e.preventDefault();
      if (!here(walk) || get("snag") || get("lifted") || !get("joined") || !get("canvas") || !get("rail")) return;
      const [short,long] = values();
      set("jaws",[short,long]);
      if (!get("brake")) return jam(handle,"The drum rings. Something drops the catcher.");
      if (short !== stop + small || long !== stop + tall) return jam(handle,"The cradle tips, and the catcher drops.");
      set("lifted"); set("brake",false);
      Popups.close(handle);AudioM.discover();redraw();
      Dialogue.say("Both slings lift together. Mara's contact sleeve is underneath.");
    });
  }
  function take() {
    if (!active() || !here(walk) || !get("lifted")) return;
    Dialogue.clear();
    if (complete()) return showGuide("MARA’S CONTACT SLEEVE", `<p>${story}</p>`);
    set("filed");
    State.setCheckpoint("Mara got two people beneath the copied floor. Her contact sleeve fits the West folio.");
    AudioM.pickup();redraw();
    showGuide("MARA’S CONTACT SLEEVE", `<p>${story}</p><p>She marked the dry tram stairs for them and brought the contact sleeve back alone.</p>`);
  }
  const loftActions = {
    "refuge-west": () => { if (here(loft)) Rooms.goto("westbedroom"); },
    "refuge-walk": () => { if (here(loft)) Rooms.goto(walk); },
    "refuge-yoke": () => collect("yoke"),
    "refuge-canvas": drawing, "refuge-screen": unload,
  };
  const walkActions = {
    "refuge-loft": () => { if (here(walk)) Rooms.goto(loft); },
    "refuge-heel": () => collect("heel"), "refuge-rail": rail, "refuge-brake": brake,
    "refuge-winch": winch, "refuge-sleeve": take,
    "refuge-stair": () => { if (here(walk) && get("lifted")) Rooms.goto("westbedroom"); },
  };
  const enter = () => { if (here("westbedroom") && available()) Rooms.goto(loft); };
  return { available, active, pending, complete, objective, journal, hints, explainFolio, loftActions, walkActions, enter, has:get, pattern };
})();
