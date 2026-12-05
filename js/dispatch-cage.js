/* The cage preserves the record of a delivery that the street never saw. */
const DispatchCage = (() => {
  const known = key => State.flag("cage-" + key) === true;
  const set = (key, value = true) => State.setFlag("cage-" + key, value);
  const available = () => State.flag("fullSurvey") === true && State.flag("dispatchCageRequired") === true
    && State.flag("service-wing-filed") === true;
  const done = () => known("filed");
  const pending = () => available() && !done() && !State.flag("finalOpen");
  const inRoom = () => State.get().room === "dispatchcage";
  const seed = () => (Number(State.get().counts?.code) || 0) % 4;
  const clipEdge = () => seed() % 2 ? "right" : "left";
  const positions = ["I", "II", "III", "IV"];
  const correct = () => (seed() + 2) % 4;
  const wheel = () => {
    const value = State.flag("cage-wheel");
    return Number.isInteger(value) && value >= 0 && value < positions.length ? value : (correct()+2)%4;
  };
  const distance = () => Number(State.flag("cage-proximity")) || 0;
  const near = ["At the far grille.", "A foot at the first floor seam.", "At the bench. One more action will let it reach me."];
  const objective = () => !pending() ? null : !inRoom() ? "Find the Dispatch Cage off the Linen Room"
    : !known("frame") || !known("carbon") ? "Find the gate strip and press frame in the Dispatch Cage"
    : "Recover the original address at the cage press";
  const recorderMessage = () => "<p>The original outside record is still held in the Dispatch Cage off the Linen Room. Restore it before comparing the receiver’s copy.</p>";
  const hints = [
    "The slit in the frame must leave the carbon's cut edge uncovered.",
    "Light the work, then read the two tracks. At the working stop, a single unbroken line will join the upper and lower ink.",
    "Shine the lamp at the watcher to stop it. While it is lit, pull the safety chain to drive it back. Then return the beam to your work.",
  ];

  function enter() {
    const room = State.get().room;
    if (!available() || (room !== "linenroom" && !(room === "hallway" && done()))) return;
    AudioM.creakDoor();
    Rooms.goto("dispatchcage", State.flag("visited_dispatchcage") ? null :
      "The lamp lights an empty press. Something behind the far grille has the shape of a clerk waiting for the next shift.");
  }
  function exit(room) {
    if (!inRoom() || !(room === "linenroom" || (room === "hallway" && done()))) return;
    AudioM.creakDoor();
    Rooms.goto(room);
  }

  function part(key) {
    if (!inRoom() || !available()) return;
    if (!known(key)) { set(key); AudioM.pickup(); Rooms.render(); Game.refreshHUD(); }
    if (key === "frame") Puzzles.paperPopup("THE DISPATCH PRESS FRAME", "<p>An empty brass frame with a sliding jaw. The old instructions are stamped into it: <em>Leave the cut edge clear. Two broken strokes must meet to make one unbroken line.</em></p>");
    else Puzzles.paperPopup("THE GATE CARBON", `<p>A black carbon folded into three leaves. Only one side has a notch: the <b data-carbon-edge>${clipEdge()}</b> edge. The upper ink is fixed; turning the press moves the lower half.</p>`);
  }
  function figure(x,y,scale,lit = false) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${lit ? "#343535" : "#181918"}">
      <ellipse cy="112" rx="32" ry="7" fill="#171615" opacity=".85"/>
      <path d="M-25 93l4-47-7 36-7 0 4-45q3-12 18-17l4-11h18l4 11q13 6 17 20l4 42-8 3-8-38 4 46-9 17H4l-4-7-6 7h-12Z"/>
      <path d="M-10 13q-8-4-7-15l3-11 12-8 13 5 6 12q2 14-6 19l-10 4Z" fill="${lit ? "#998b72" : "#242423"}"/>
      <path d="M-10 0l7 2m6 0 7-2" stroke="${lit ? "#211d19" : "#6d4b3f"}" stroke-width="2"/>
    </g>`;
  }
  function linenArt() {
    if (!available()) return "";
    return `<g id="v_cage-entry"><path d="M878 188h78v272h-78Z" fill="#292923" stroke="#5e5646" stroke-width="5"/>
      <path d="M888 199h55v253h-55Z" fill="#605644"/><path d="M899 217v220m33-220v220" stroke="#3d332b" stroke-width="3"/>
      <path d="M898 316h36" stroke="#3f392d" stroke-width="6"/><circle cx="928" cy="349" r="5" fill="#baa276"/></g>`;
  }
  const linenSpots = () => available() ? [["cage-entry",866,187,94,265,"Enter the Dispatch Cage"]] : [];
  function hallwayArt() {
    return available() && done() ? `<g id="v_cage-shortcut"><path d="M800 268h89v222h-89Z" fill="#33281f" stroke="#6c5039" stroke-width="6"/>
      <path d="M810 280h65v198h-65Z" fill="#66513b"/><path d="M815 479h57" stroke="#a38453" stroke-width="6"/>
      <circle cx="825" cy="405" r="5" fill="#d1b17b"/></g>` : "";
  }
  function hallwayHotspot(hs) {
    return available() && done() ? hs("cage-shortcut",796,269,94,222,"Enter the Dispatch Cage shortcut","v_cage-shortcut") : "";
  }

  function scene(hs) {
    const pressed = done();
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="cage-lamp"><stop stop-color="#bd8e51" stop-opacity=".40"/><stop offset="1" stop-color="#bd8e51" stop-opacity="0"/></radialGradient></defs>
      <g id="layer-back"><path d="M0 0H1280V720H0Z" fill="#211e19"/>
        <path d="M98 70h1080v442H98Z" fill="#3e3830"/>
        <path d="M0 720l98-209h1080l102 209Z" fill="#352c22"/>
        <path d="M98 511h1080m-1110 62h1136M30 648h1215M462 511 395 720m366-209 75 209" stroke="#29211b" stroke-width="4"/>
        <ellipse cx="551" cy="378" rx="430" ry="357" fill="url(#cage-lamp)"/>
        <path d="M577 0v120m-45 15 16-29h59l15 29Z" fill="#3d3021" stroke="#251e16" stroke-width="5"/>
        <path d="M535 137h84" stroke="#edbd76" stroke-width="8"/>
      </g>
      <g id="layer-mid">
        <g id="v_cage-linen"><path d="M144 178h163v339H144Z" fill="#2a211a" stroke="#937351" stroke-width="7"/>
          <path d="M157 190h140v324H157Z" fill="#543d2b"/><path d="M182 225h87v211h-87Z" fill="#614832" stroke="#34281f" stroke-width="5"/>
          <path d="M158 508h140" stroke="#a3845e" stroke-width="6"/><circle cx="275" cy="364" r="8" fill="#a2874d"/></g>
        <g id="v_cage-frame"><path d="M364 200h166v170H364Z" fill="#513f2e" stroke="#252019" stroke-width="6"/>
          <path d="M381 221h131v23H381ZM381 300h131v20H381Z" fill="#7a5f42"/>
          ${known("frame") ? "" : '<path d="M395 253h91v43h-91Zm12 10h67v24h-67Z" fill="#c39d60" fill-rule="evenodd" stroke="#aa7e48" stroke-width="2"/>'}</g>
        <g id="v_cage-press">
          <ellipse cx="594" cy="596" rx="261" ry="33" fill="#181410" opacity=".76"/>
          <path d="M342 448h487l59 41H312Z" fill="#745540" stroke="#402d22" stroke-width="5"/>
          <path d="M313 489h575v24H313Zm43 24h20v92h-20Zm468 0h20v92h-20Z" fill="#513b29"/>
          <path d="M498 436h200v-63h-44v-39H547v37h-49Z" fill="#686052" stroke="#30281f" stroke-width="6"/>
          <circle cx="615" cy="346" r="29" fill="#49392b" stroke="#a48254" stroke-width="8"/>
          <path d="M593 328l44 32m-43 3 43-35" stroke="#a48254" stroke-width="4"/></g>
        <g id="v_cage-carbon"><path d="M755 196h75v147h-75Z" fill="#534433" stroke="#272018" stroke-width="7"/>
          <path d="M765 214h54v78h-54Z" fill="#80745a"/>
          ${known("carbon") ? "" : '<path d="M773 233l40-3 1 53-40 5Z" fill="#988567" stroke="#504231"/>'}</g>
        <g id="v_cage-hall"><path d="M928 174h202v345H928Z" fill="#2a2a23" stroke="#4b4337" stroke-width="6"/>
          ${pressed ? '<path d="M950 497V206h155v291Z" fill="#5b4c38"/><path d="M950 497h155" stroke="#ab8959" stroke-width="7"/>' :
            '<path d="M956 186v322m31-322v322m34-322v322m34-322v322m34-322v322m30-322v322M937 441h190" stroke="#565246" stroke-width="6"/>'}
          ${pressed ? "" : figure(1025,322,1+Math.min(distance(),2)*.13)}</g>
        ${MarginRoom.homeArt()}
      </g><g id="layer-front"></g>
      <g id="hotspots">
        ${MarginRoom.homeSpot(hs)}
        ${hs("cage-linen",139,170,180,351,"Return to the Linen Room","v_cage-linen")}
        ${hs("cage-frame",355,196,180,177,"Inspect the brass press frame","v_cage-frame")}
        ${hs("cage-carbon",735,182,103,164,"Look in the small dispatch pocket","v_cage-carbon")}
        ${hs("cage-press",422,338,303,155,"Inspect the dispatch press","v_cage-press")}
        ${pressed ? hs("cage-hall",916,168,221,352,"Take the shortcut to the Hallway","v_cage-hall") : ""}
      </g></svg>`;
  }

  function press() {
    if (!inRoom() || !available()) return;
    if (done()) return Puzzles.paperPopup("THE FIRST DISPATCH", "<p>Mara kept a copy of the gate record before the street could erase the address. The shortcut stays open.</p>");
    if (!known("frame") || !known("carbon")) return Puzzles.paperPopup("THE EMPTY PRESS", "<p>There should be a brass frame on the rack and a carbon in the dispatch pocket.</p>");

    const body = document.createElement("div");
    body.className = "survey-workbench cage-panel";
    body.dataset.cagePress = "";
    body.innerHTML = '<div data-cage-view></div><p role="status"></p>';
    const view = body.querySelector("[data-cage-view]");
    const status = body.querySelector("[role=status]");
    let lit = "watcher";
    const tell = () => positions[correct()];
    function draw() {
      if (!known("assembled")) {
        view.innerHTML = `<p>Fit the carbon into the brass frame. Leave its notch uncovered.</p>
          <label>Uncovered edge <select name="cage-edge"><option value="">Choose an edge</option><option>left</option><option>right</option></select></label>
          <button class="btn small" type="button" data-cage-fit>Seat the carbon</button>`;
        return;
      }
      if (known("caught")) {
        view.innerHTML = `<p>The clerk caught the press handle. The safety catch holds the cage open. Pull back to the grille and run the press again.</p>
          <button class="btn small primary" type="button" data-cage-recover>Pull the safety catch</button>`;
        return;
      }
      const watching = lit === "watcher";
      // The upper ink is static. Only one lower stroke reaches its seam without a gap.
      const paper = positions.map((n,i) => {
        const end = i === correct() ? 84 : (i < correct() ? 66 : 109);
        return `<g transform="translate(${82+92*i},0)"><text y="30" fill="#543e2a">${n}</text>
          <path d="M0 39v45M${end-84} 85q0 17 0 31" fill="none" stroke="#58402e" stroke-width="5"/>
          <path d="M-23 84h46" fill="none" stroke="#9a8163" stroke-width="1.5" opacity=".7"/>
          ${wheel()===i ? '<path d="M-10 127h20" stroke="#855341" stroke-width="4"/>' : ""}</g>`;
      }).join("");
      view.innerHTML = `<div data-cage-art>${watching ?
        `<svg viewBox="0 0 430 139" aria-hidden="true"><path d="M0 0h430v139H0Z" fill="#2b261c"/>
          <path d="M166 0h124l73 138H91Z" fill="#62513a"/>${figure(223,40,Math.min(.9,.56+distance()*.14),true)}</svg>` :
        `<svg viewBox="0 0 430 139" role="img" aria-label="At stop ${tell()}, the ink joins at the seam. The dial is at ${positions[wheel()]}." >
          <path d="M2 8h426v126H2Z" fill="#c1a983"/><g text-anchor="middle" font-family="Georgia" font-size="19">${paper}</g></svg>`}</div>
        <p>${watching ? "The lamp holds the clerk still. " : "The lamp is on the work. "}<span data-cage-distance>${near[distance()]}</span></p>
        <div class="work-options">
          <button class="btn small" type="button" data-cage-beam>${watching ? "Light the carbon" : "Light the clerk"}</button>
          ${watching ? '<button class="btn small" type="button" data-cage-chain>Pull the safety chain</button>' :
            `<button class="btn small" type="button" data-cage-wheel="-1">Turn back</button>
             <button class="btn small" type="button" data-cage-wheel="1">Turn forward</button>
             <button class="btn small primary" type="button" data-cage-file>Make the impression</button>`}
        </div>${watching ? "" : `<p>Press stop: <b data-cage-stop>${positions[wheel()]}</b></p>`}`;
    }
    function expend() {
      if (distance() < 2) { set("proximity", distance()+1); return true; }
      set("caught"); AudioM.dread(); return false;
    }
    body.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button || !inRoom() || !available() || done()) return;
      let focus = "";
      if (button.hasAttribute("data-cage-fit")) {
        if (view.querySelector("select").value !== clipEdge()) {
          status.textContent = "The frame covers the carbon's notch. Turn the fitting over.";
          return;
        }
        set("assembled"); AudioM.discover(); status.textContent = "The two parts click into one press.";
        focus = "[data-cage-beam]";
      } else if (button.hasAttribute("data-cage-recover")) {
        if (!known("caught")) return;
        set("caught", false); set("proximity", 0); lit = "watcher";
        status.textContent = "The clerk is back at the grille. Your parts and press setting are intact.";
        focus = "[data-cage-beam]";
      } else if (known("caught") || !known("assembled")) return;
      else if (button.hasAttribute("data-cage-beam")) {
        lit = lit === "watcher" ? "bench" : "watcher";
        status.textContent = "";
        focus = "[data-cage-beam]";
      } else if (button.hasAttribute("data-cage-chain") && lit === "watcher") {
        if (distance()) { set("proximity", 0); AudioM.woodCatch(); }
        status.textContent = "The safety bar pushes the clerk back, away from the press.";
        focus = "[data-cage-chain]";
      } else if (lit === "bench" && button.hasAttribute("data-cage-wheel")) {
        const step = Number(button.dataset.cageWheel);
        if (expend()) {
          set("wheel",(wheel()+step+4)%4); AudioM.woodCatch();
          status.textContent = "The press moves. So does the clerk.";
          focus = `[data-cage-wheel="${step}"]`;
        }
      } else if (lit === "bench" && button.hasAttribute("data-cage-file")) {
        if (expend() && wheel() === correct()) {
          set("filed"); set("proximity",0);
          Popups.close(handle); Rooms.render(); Game.refreshHUD();
          State.setCheckpoint("Mara’s first dispatch preserves gate 17 and the cage shortcut is open.");
          AudioM.discover();
          Puzzles.paperPopup("THE FIRST DISPATCH", "<p>The two strokes meet. The printed address is 17, and the street copy is dated before the fifth impression. Mara filed the address before the machine ever had a chance to eat it.</p><p>The press releases the grille into the Hallway. The basement is right beyond it.</p>");
          return;
        }
        if (!known("caught")) { status.textContent = "The ink breaks at the seam. Compare the stops before pressing again."; AudioM.error(); focus="[data-cage-file]"; }
      } else return;
      if (known("caught")) { status.textContent = ""; focus = "[data-cage-recover]"; }
      draw(); if (focus) view.querySelector(focus)?.focus({preventScroll:true});
    });
    draw();
    const title = "THE DISPATCH PRESS";
    const handle = Popups.open({title,bodyEl:body,className:"work-panel",...Game.puzzleGuide({title,hints})});
  }

  const actions = {
    "cage-linen": () => exit("linenroom"), "cage-hall": () => exit("hallway"),
    "mo-enter": () => MarginRoom.actions["mo-enter"](),
    "cage-frame": () => part("frame"), "cage-carbon": () => part("carbon"), "cage-press": press,
  };
  return { available, pending, done, objective, recorderMessage, enter, linenArt, linenSpots, hallwayArt, hallwayHotspot, actions, scene };
})();
