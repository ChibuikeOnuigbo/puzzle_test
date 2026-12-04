/* Act I: a hand-built sight card proves which way the service door really opens. */
const ServiceWing = (() => {
  const scope = () => State.flag("fullSurvey") === true && State.flag("serviceWingRequired") === true;
  const active = () => scope() && State.flag("act2") && !State.flag("finalOpen");
  const has = k => State.flag("service-wing-" + k) === true;
  const put = k => State.setFlag("service-wing-" + k);
  const done = () => has("filed");
  const pending = () => active() && !done();
  const phase = () => ["rubbing","mask"].every(has) ? has("crossed") ? "receipt"
    : has("joined") ? "routes" : "join" : "parts";
  const seed = () => (Number(State.get().counts?.code) || 0) % 4;
  const attempts = () => Number(State.flag("service-wing-attempts")) || 0;
  const directions = ["top","right","bottom","left"];
  const pairs = [
    ["left", "single then pair"], ["right", "pair then single"],
    ["right", "single then pair"], ["left", "pair then single"],
  ];
  const hints = [
    "Check the underside of the serving trolley and the pad under the Linen Room iron.",
    "Bend neither piece. Turn the cutout until its V and round holes both meet their anchors.",
    "After the chime, check each door’s worn sill and knock against its frame. A copy can imitate one tell but not both.",
  ];
  const objective = () => !pending() ? null : !has("rubbing") ? "Check beneath the Service Passage trolley"
    : !has("mask") ? "Look under the Linen Room iron"
    : has("crossed") ? "Read Mara’s folded service receipt in the Linen Room"
    : "Check the narrow service hatch beside the serving board";
  function recorderMessage() {
    put("started");
    return `<p>The receiver has no original service receipt to trace. It can play the cameras, but it cannot compare the outside record without Mara’s service route.</p>
      <p>Start in the Service Passage behind the Dining Room. ${objective() || ""}.</p>`;
  }

  function capture(kind) {
    if (!pending() || has(kind)) return false;
    const isRubbing = kind === "rubbing";
    if (State.get().room !== (isRubbing ? "servicepassage" : "linenroom")) return false;
    put("started");
    put(kind);
    AudioM.pickup();
    Game.refreshHUD();
    Puzzles.paperPopup(isRubbing ? "UNDER THE TROLLEY" : "BENEATH THE IRON", isRubbing
      ? `<p>A soot rubbing stuck to the wood. It shows the old door’s sill and two marks cut into the mounting frame.</p>
         <p>The V stamp sits at the <strong data-service-v>${directions[seed()]}</strong> edge. The round stamp sits at the <strong data-service-round>${directions[(seed()+1)%4]}</strong> edge.</p>`
      : `<p>A black card cut into a stencil, hidden between the iron and its pad. It has a V notch and a round pinhole.</p>
         <p>Mara penciled on the back: “Both marks must sit on their stamps. Read the true sill and knock through the windows.”</p>`);
    return true;
  }

  function art() {
    if (!pending() || has("crossed")) return "";
    return `<g id="v_service-proof">
      <path d="M631 228h67v233h-67Z" fill="#2a231d" stroke="#403129" stroke-width="7"/>
      <path d="M640 240h48v209h-48Z" fill="#493529" stroke="#29221c" stroke-width="3"/>
      <path d="M645 260h37m-37 5h37m-37 5h37" stroke="#786245"/>
      <path d="M675 343h12v9h-12Z" fill="#896940"/><path d="M639 449h53" stroke="#987b59"/>
      <path d="M642 409q12-1 16 20" fill="none" stroke="#88785b" opacity=".5"/>
    </g>`;
  }
  function receiptArt() {
    return pending() && has("crossed") ? `<g id="v_service-receipt">
      <path d="M892 316l57-3 2 47-57 7Z" fill="#b09b74" stroke="#51432f" stroke-width="3"/>
      <path d="M899 333l35-3m-33 9 32-3m-31 8 22-2" stroke="#735f43" stroke-width="1.6"/>
      <path d="M947 316q9 20-4 43" fill="none" stroke="#5f4a34"/>
    </g>` : "";
  }
  const spots = () => pending() && !has("crossed") ? [["service-proof",625,222,78,240,"Inspect the narrow service hatch"]] : [];
  const receiptSpots = () => pending() && has("crossed") ? [["service-receipt",884,306,77,67,"Unfold Mara’s service receipt"]] : [];
  function receipt() {
    if (!pending() || !has("crossed") || State.get().room !== "linenroom") return;
    put("filed");
    const hasCage = State.flag("dispatchCageRequired") === true;
    State.setCheckpoint(hasCage ? "Mara’s service receipt shows where the original street dispatch is kept." : "Mara’s receipt confirms the real service crossing.");
    AudioM.discover();
    Rooms.render(); Game.refreshHUD();
    Puzzles.paperPopup("MARA’S SERVICE RECEIPT", `<p>I checked the one door that leaves a mark when it opens. The other two only look like ways out.</p><p>${hasCage ? "The genuine route leads to the Dispatch Cage. Take the original there before you trust the recorder’s view of the street." : "The real service threshold leaves two traces. I filed both before the recorder came on."}</p><p class="dim">Mara Hale · evening round</p>`);
  }
  const wrap = (title, node, options = {}) => Popups.open({ title, bodyEl: node, className: "work-panel",
    ...Game.puzzleGuide({ title, hints }), ...options });
  const panel = () => Object.assign(document.createElement("div"), { className: "survey-workbench service-wing-panel" });

  function join() {
    const body = panel();
    body.dataset.serviceJoin = "";
    let turn = 0;
    body.innerHTML = `<p>Fit the pinholes to both stamps. Then look through the two small windows.</p>
      <div data-service-diagram></div>
      <div class="work-options"><button class="btn small" type="button" data-turn-mask>Turn stencil a quarter</button>
      <button class="btn small primary" type="button" data-fit-mask>Fit on the rubbing</button></div><p role="status"></p>`;
    const status = body.querySelector("[role=status]");
    const artSlot = body.querySelector("[data-service-diagram]");
    const marks = [[0,-56],[56,0],[0,56],[-56,0]];
    const draw = () => {
      const [x,y] = marks[seed()], [a,b] = marks[(seed()+1)%4];
      artSlot.innerHTML = `<svg viewBox="0 0 430 183" role="img"
        aria-label="Rubbing V stamp ${directions[seed()]}, round stamp ${directions[(seed()+1)%4]}. Stencil V notch ${directions[turn]}, round hole ${directions[(turn+1)%4]}.">
        <rect width="430" height="183" fill="#2c231a"/>
        <g transform="translate(108 88)">
          <path d="M-70-68H70V70H-70Z" fill="#b7a27b" stroke="#71593e" stroke-width="3"/>
          <path d="M-37 35h74m-60-70v68m45-68v68" stroke="#7b684e" stroke-width="3" fill="none"/>
          <path d="M${x-6} ${y-4}l6 9 6-9" stroke="#403124" stroke-width="3" fill="none"/>
          <circle cx="${a}" cy="${b}" r="5" fill="#403124"/>
        </g><g transform="translate(321 88) rotate(${90*turn})">
          <path d="M-65-64h56l9 12 9-12h56v128H-65Z" fill="#636658" stroke="#929980" stroke-width="3"/>
          <circle cx="55" cy="0" r="6" fill="#241e19"/>
          <path d="M-37-30h24v60h-24Zm43 16h29v27H6Z" fill="#201b16" stroke="#9b9477"/>
        </g></svg>`;
    };
    body.querySelector("[data-turn-mask]").addEventListener("click", () => {
      turn = (turn + 1) % 4; status.textContent = ""; draw(); AudioM.woodCatch();
    });
    body.querySelector("[data-fit-mask]").addEventListener("click", () => {
      if (!pending() || phase() !== "join" || State.get().room !== "servicepassage") return;
      if (turn !== seed()) { status.textContent = "At least one of the holes misses its stamp. Try turning the stencil."; return; }
      put("joined"); AudioM.discover(); Popups.close(handle); hatch();
    });
    const handle = wrap("THE SERVICE SIGHT CARD", body);
    draw();
  }

  function choices(attempt = attempts()) {
    const [wear, knock] = pairs[seed()];
    const other = wear === "left" ? "right" : "left";
    const opposite = knock === "single then pair" ? "pair then single" : "single then pair";
    const ordered = [{ wear, knock, live: true }, { wear, knock: opposite }, { wear: other, knock }];
    const rotate = (seed() + attempt) % 3;
    return ordered.slice(rotate).concat(ordered.slice(0, rotate));
  }
  function knockDoor(pattern) {
    const order = pattern === "single then pair" ? [0,.32,.46] : [0,.14,.46];
    for (const delay of order) AudioM.knockShort(delay);
  }
  function showRoutes() {
    const body = panel();
    const routes = choices();
    const [wear, knock] = pairs[seed()];
    const sills = new Set(), sounds = new Set();
    const knownBoth = n => sills.has(n) && sounds.has(n);
    let selected = 0;
    body.dataset.serviceRoutes = "";
    body.innerHTML = `<p>The latch plate flips from <b>LET’S PLAY</b> to <b>ESCAPE :)</b>. Two copies rise out of the wall.</p>
      <details><summary>Open the sight card</summary><p>Wear: <b data-card-wear>${wear}</b> side. Return tap: <b data-card-knock>${knock}</b>.</p></details>
      <div data-service-door-picture></div>
      <div class="work-options">${routes.map((_,i) => `<button type="button" class="btn small" data-service-door="${i}" aria-pressed="false">Door ${i+1}</button>`).join("")}</div>
      <div class="work-options">
        <button type="button" class="btn small" data-service-sill>Inspect the sill</button>
        <button type="button" class="btn small" data-service-knock>Tap the jamb</button>
        <button type="button" class="btn small primary" data-service-cross>Lift the latch and cross</button>
      </div><p data-service-evidence aria-live="polite"></p><p role="status"></p>`;
    const status = body.querySelector("[role=status]");
    const evidence = body.querySelector("[data-service-evidence]");
    const picture = body.querySelector("[data-service-door-picture]");
    const buttons = [...body.querySelectorAll("[data-service-door]")];
    function draw() {
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i===selected)));
      const d = routes[selected];
      evidence.textContent = [sills.has(selected) && `The ${d.wear} side of the sill is worn.`,
        sounds.has(selected) && `The jamb answers: ${d.knock}.`].filter(Boolean).join(" ");
      picture.innerHTML = `<svg viewBox="0 0 430 146" aria-hidden="true"><path d="M0 0h430v146H0Z" fill="#221b16"/>
        ${routes.map((door,i) => `<g transform="translate(${52+i*134} 13)"><path d="M0 0h58v113H0Z" fill="${i===selected?"#645040":"#47372d"}" stroke="#31261d" stroke-width="6"/>
        <path d="M6 106h46" fill="none" stroke="#95785a" stroke-width="4"/>
        ${sills.has(i) ? `<path d="M${door.wear === "left" ? 7 : 35} 109h15" stroke="#ccb07a" stroke-width="3"/>` : ""}
        <circle cx="48" cy="57" r="3" fill="#a38654"/></g>`).join("")}</svg>`;
    }
    buttons.forEach((btn,i) => btn.addEventListener("click", () => { selected=i; status.textContent=""; draw(); }));
    body.querySelector("[data-service-sill]").addEventListener("click", () => { sills.add(selected); draw(); });
    body.querySelector("[data-service-knock]").addEventListener("click", () => { sounds.add(selected); knockDoor(routes[selected].knock); draw(); });
    body.querySelector("[data-service-cross]").addEventListener("click", () => {
      if (!pending() || phase() !== "routes" || State.get().room !== "servicepassage") return;
      if (!knownBoth(selected)) { status.textContent = "Check both the sill and the return tap before crossing."; return; }
      Popups.close(handle);
      if (!routes[selected].live) {
        State.setFlag("service-wing-attempts", attempts() + 1);
        put("void");
        AudioM.error();
        recovery();
        return;
      }
      put("crossed");
      State.setCheckpoint("Crossed the true service door into the Linen Room.");
      AudioM.creakDoor();
      Rooms.goto("linenroom", "The Linen Room holds its shape. A folded receipt hangs where the false doors had no wall.");
    });
    const handle = wrap("ESCAPE :)",body);
    draw();
  }

  function recovery() {
    const body = panel();
    body.dataset.serviceVoid = "";
    body.innerHTML = `<div data-service-door-picture><svg viewBox="0 0 430 146" role="img" aria-label="A black gap where the copied door stood; a pale tether runs to the real jamb.">
      <path d="M0 0h430v146H0Z" fill="#171513"/><path d="M98 2h222v143H98Z" fill="#211d18"/>
      <path d="M131 146V12h105v134Z" fill="#0a0b0a"/><path d="M249 5h10v141h-10Z" fill="#473727"/>
      <path d="M247 54q19 6 14 17-12 15 0 24 21 14 56 16" stroke="#ad966b" fill="none" stroke-width="3"/>
      <path d="M245 52l10 0m-7 6 10-3" stroke="#d4b981" stroke-width="2"/>
      </svg></div><p>The false door shuts. The jamb is gone, but the tether still leads to the real passage.</p>
      <button class="btn small primary" type="button" data-service-retreat>Follow the tether back</button>`;
    body.querySelector("button").addEventListener("click", () => {
      if (!pending() || !has("void") || State.get().room !== "servicepassage") return;
      State.setFlag("service-wing-void", false);
      Popups.close(handle); AudioM.woodCatch(); hatch();
    });
    const handle = wrap("THE DELETED ROOM",body);
  }

  function hatch() {
    if (!pending() || State.get().room !== "servicepassage") return;
    if (has("void")) return recovery();
    if (phase() === "parts") return Puzzles.paperPopup("THE SERVICE HATCH", `<p>Two shallow slots. One takes a rubbing; the other takes a stencil.</p><p>${objective()}.</p>`);
    if (phase() === "join") return join();
    if (phase() !== "routes") return;
    Popups.open({ title: "LET’S PLAY", bodyHTML: "<p>The sight card fits over the old latch. When the service chime rings, the room will show you three ways out.</p>",
      buttons: [{ label: "Ring the service chime", cls: "primary", onClick(handle) { Popups.close(handle); AudioM.receiverCall(); showRoutes(); } }] });
  }
  return { pending, objective, recorderMessage, capture, art, spots, receiptArt, receiptSpots, receipt, hatch };
})();
