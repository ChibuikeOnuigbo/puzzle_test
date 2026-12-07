/* The street's independent optical wayfinding test. No gate to the main route. */
const LanternCut = (() => {
  const prefix = "lantern-cut-";
  const rooms = ["lanterncut", "waitingroom", "tramsteps"];
  const get = key => State.flag(prefix + key);
  const set = (key, value = true) => State.setFlag(prefix + key, value);
  const here = room => State.get().room === room;
  const enabled = () => State.flag("fullSurvey") === true && State.flag("lanternCutEnabled") === true;
  const available = () => enabled() && SluiceEscape.done() && !State.flag("finalOpen");
  const active = () => enabled() && rooms.includes(State.get().room);
  const complete = () => get("proof") === true;
  const pressure = () => Math.min(3, Math.max(0, Math.trunc(Number(get("pressure"))) || 0));
  const evidence = "Mara used a hooded lamp to mark the old tram steps. A child’s two footprints and an adult’s handprint continue beyond the office camera’s last frame. She got at least two people past the copied street; the master never recorded their departure.";
  const hints = [
    "Bring the folding hood from the street breaker and the smoked slide from the waiting room bench.",
    "At the waiting room lantern, fit the hood and slide. Note the image is read from behind. Turn the view to compare the notch on the street side.",
    "Find the same profile and notch at a crossing. Stay under the stone awning to let the watcher pass before you step out.",
  ];
  const marks = { Fork: "M-13 11V-1l-7-8m7 8 7-8", Eye: "M-24 1q11-19 22 0-11 16-22 0Zm11-3v6",
    Step: "M-24 10h5V4h4V-4h4V4h4v6h5" };
  const other = face => face === "left" ? "right" : "left";
  function layout() {
    const n = ((Number(State.get().counts?.code) || 0) % 12 + 12) % 12;
    const profiles = ["Fork", "Eye", "Step"];
    const profile = profiles[Math.floor(n/4)];
    const face = n % 2 ? "right" : "left";
    const shift = n % 3;
    const entries = [
      { profile, face, safe: true },
      { profile, face: other(face), safe: false },
      { profile: profiles[(profiles.indexOf(profile)+1)%3], face, safe: false },
    ];
    return { profile, face, entries: entries.map((_, i) => entries[(i+3-shift)%3]) };
  }
  const redraw = () => { Rooms.render(); Game.refreshHUD(); };
  const objective = () => !active() || complete() ? null : here("tramsteps") ? "Look beyond the last frame"
    : pressure() >= 3 ? "Get under the stone awning"
    : !get("hood") || !get("slide") ? "Find the two parts of Mara’s lantern"
    : !get("corrected") ? "Fit the lantern and turn the image"
    : "Match the mark on the street side";
  const journal = () => complete() ? `<section class="investigation-journal"><h3>Beyond the Last Lamp</h3><p>${evidence}</p></section>` : "";

  function panel(title, body, buttons = []) {
    return Popups.open({title, bodyHTML: body, className:"work-panel",
      guide: {title, hints},
      buttons: [...buttons, ...Game.puzzleGuide({title,hints}).buttons],
    });
  }
  function collect(key) {
    const isHood = key === "hood";
    if (!active() || !here(isHood ? "lanterncut" : "waitingroom") || (isHood && pressure() === 3) || get(key)) return;
    set(key);
    AudioM.pickup(); redraw();
    panel(isHood ? "THE FOLDING HOOD" : "THE SMOKED SLIDE", isHood
      ? "<p>A hinged tin hood with a groove for glass. It would keep a flame from showing in the street.</p>"
      : "<p>A thin glass slide. Mara scratched an arrow on the rear edge: <em>Turn me to face the street.</em></p>");
  }
  function mark(profile, face) {
    // The plaque's profile stays recognizable from either face; the nick does not.
    const d = marks[profile], transform = face === "right" ? ' transform="translate(-26 0) scale(-1 1)"' : "";
    return `<g${transform}><rect x="-43" y="-25" width="60" height="50" rx="6" fill="#978462" stroke="#4f4433" stroke-width="3"/>
      <path d="${d}" fill="none" stroke="#29241d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-34 -17v11" stroke="#30261d" stroke-width="5" stroke-linecap="round"/></g>`;
  }
  function markView(profile, face, description) {
    return `<svg class="lantern-cut-mark" viewBox="-63 -40 100 80" role="img" aria-label="${profile} profile, nick on the ${face}">
      <rect x="-63" y="-40" width="100" height="80" fill="#211f1a"/>${mark(profile, face)}</svg>
      <p>${description} ${profile} profile. Nick on the <b>${face}</b>.</p>`;
  }
  function lamp() {
    if (!active() || !here("waitingroom")) return;
    if (!get("hood") || !get("slide")) return Dialogue.say("The lantern needs its hood and slide.");
    if (!get("built")) {
      let dialog;
      dialog = panel("THE WAITING ROOM LANTERN",
        "<p>The smoked slide fits into the folding hood. Together they can show the old route without lighting the room.</p>",
        [{label:"Fit hood and slide", cls:"primary", close:false, onClick() {
          if (!here("waitingroom") || get("built")) return;
          set("built"); AudioM.woodCatch(); Popups.close(dialog); redraw(); lamp();
        }}]);
      return;
    }
    const {profile,face} = layout();
    const body = document.createElement("div");
    function paint(front) {
      body.innerHTML = markView(profile, front ? face : other(face), front ? "Street-facing image." : "Back of the slide.");
      const flip = document.createElement("button");
      flip.className = "btn small"; flip.type = "button";
      flip.textContent = front ? "View from behind" : "Turn toward the street";
      flip.addEventListener("click", () => {
        if (!front) { set("corrected"); AudioM.click(); }
        paint(!front);
        body.querySelector("button")?.focus();
      });
      body.append(flip);
    }
    paint(get("corrected") === true);
    Popups.open({title:"MARA’S LANTERN", bodyEl:body, className:"work-panel", ...Game.puzzleGuide({title:"Mara’s lantern",hints})});
  }
  function remedy() {
    if (!active() || !here("lanterncut")) return;
    set("pressure",0);
    set("covered");
    AudioM.woodCatch(); redraw();
    Dialogue.say(complete() ? "The awning still keeps the light off me." : "The light passes the awning. Its back is to the crossing.");
  }
  function disturb(note) {
    const next = Math.min(pressure()+1,3);
    set("covered",false);
    set("pressure",next);
    AudioM.dread(); redraw();
    Dialogue.say(next === 3 ? "The light pins the crossing. Get beneath the awning." : note);
  }
  function inspectCrossings() {
    if (!active() || !here("lanterncut")) return;
    set("observed");
    const names = ["Brick stair","Middle footway","Iron bridge"];
    panel("THE CROSSING MARKS", `<div class="lantern-cut-plates">${layout().entries.map((entry,i)=>`<div><h3>${names[i]}</h3>${markView(entry.profile,entry.face,"")}</div>`).join("")}</div>`);
  }
  function cross(i) {
    if (!active() || !here("lanterncut")) return;
    const safe = layout().entries[i].safe;
    if (complete()) return safe ? Rooms.goto("tramsteps") : Dialogue.say("That path curves back. The marked crossing is still open.");
    if (pressure() >= 3) return Dialogue.say("The crossing is lit. Use the stone awning.");
    if (!get("observed") || !get("corrected")) return Dialogue.say("Compare the crossing marks with Mara’s lantern first.");
    if (!safe) return disturb("The marks don’t line up. A light turns toward me.");
    if (!get("covered")) return disturb("The watcher has this crossing. The awning can break its sightline.");
    set("covered",false);
    Rooms.goto("tramsteps", "The lamp can't follow past the last post.");
  }
  function readFootprints() {
    if (!active() || !here("tramsteps")) return;
    const first = !complete();
    const dialog = panel("BEYOND THE LAST LAMP", `<p>${evidence}</p><p>Under both prints, in Mara’s hand: <i>Walk home. There’s no time to write you back in.</i></p>`,
      first ? [{label:"Record the tracks", cls:"primary", onClick() {
        if (complete() || !here("tramsteps")) return;
        set("proof"); State.setCheckpoint("Mara’s path continues past the street camera. Two people left footprints on the tram steps.");
        AudioM.pickup(); redraw();
      }}] : []);
    return dialog;
  }
  function porchArt() {
    if (!available()) return "";
    return `<g id="v_lantern-out"><path d="M1038 691l40-92 134-89 48 4-124 108-5 70Z" fill="#4e5c60" opacity=".7"/>
      <path d="M1100 671l13-65 121-90m-151 81 50 5m-70 33 63 5" fill="none" stroke="#a5aa90" opacity=".43" stroke-width="3"/>
      <path d="M1196 589v-112m-5 29 11 6m-16-37q10-12 20 0v15h-20Z" fill="#958360" stroke="#342a23" stroke-width="4"/>
      <path d="M1190 479h12v8h-12Z" fill="#cbaa6d"/></g>`;
  }
  const porchHotspot = hs => available() ? hs("lantern-out",1065,601,189,87,"Follow the streetlamp down the Lantern Cut","v_lantern-out") : "";
  const enter = () => { if (here("porch") && available()) Rooms.goto("lanterncut","One lamp is still burning."); };
  const leaveStreet = room => {
    if (!active() || !here("lanterncut")) return;
    if (get("covered")) set("covered", false);
    Rooms.goto(room);
  };
  const streetActions = {
    "cut-porch": () => leaveStreet("porch"),
    "cut-wait": () => leaveStreet("waitingroom"),
    "cut-hood": () => collect("hood"),
    "cut-cover": remedy,
    "cut-marks": inspectCrossings,
    "cut-cross-0": () => cross(0), "cut-cross-1": () => cross(1), "cut-cross-2": () => cross(2),
  };
  const waitingActions = {
    "cut-street": () => { if (here("waitingroom")) Rooms.goto("lanterncut"); },
    "cut-slide": () => collect("slide"), "cut-lamp": lamp,
  };
  const tramActions = { "cut-back": () => { if (here("tramsteps")) Rooms.goto("lanterncut"); }, "cut-tracks": readFootprints };
  return { layout, active, available, complete, objective, journal, hints, pressure, mark,
    has: get, porchArt, porchHotspot, enter, streetActions, waitingActions, tramActions };
})();
