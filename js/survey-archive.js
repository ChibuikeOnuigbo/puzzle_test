/* The archive's clearance jig, reverses and foldout service route. */
const SurveyArchive = (() => {
  function sort({ art, controls, respond, finish }) {
    const stock = [
      { id: "sea", title: "Sea", gross: 152, frame: 0, tone: "#657b78" },
      { id: "trace", title: "Rain", gross: 265, frame: 80, tone: "#6d665e" },
      { id: "dawn", title: "Dawn", gross: 210, frame: 80, tone: "#9c7861" },
      { id: "rain", title: "Rain", gross: 265, frame: 80, tone: "#6d665e" },
    ];
    const shift = (Number(State.get().counts?.code) || 0) % stock.length;
    const leaves = stock.slice(shift).concat(stock.slice(0, shift));
    const assigned = { copy: "", light: "", heavy: "" };
    let chosen = leaves[0], reverse = false, stripped = false;
    controls.innerHTML = `<div class="work-options" aria-label="Tracings on the desk">${leaves.map((leaf, i) =>
      `<button type="button" class="btn small" data-leaf="${leaf.id}" aria-pressed="false">Leaf ${"ABCD"[i]} · ${leaf.title}</button>`).join("")}</div>
      <div class="work-options"><button type="button" class="btn small" data-reverse-leaf>Turn this leaf over</button>
      <button type="button" class="btn small" data-unframe>Lift the frame</button></div>
      <div class="work-options">${[["light", "Lightest"], ["heavy", "Heaviest"], ["copy", "Quarantine duplicate"]].map(([key, label]) =>
      `<button type="button" class="btn small" data-sorting-slot="${key}">${label}</button>`).join("")}</div>
      <p class="work-reading" data-sorting-log></p><button type="button" class="btn small primary" data-commit-sort>Seal the two originals</button>`;
    const name = id => "ABCD"[leaves.findIndex(leaf => leaf.id === id)] || "—";
    const frame = controls.querySelector("[data-unframe]");
    const flip = controls.querySelector("[data-reverse-leaf]");
    function draw() {
      const ink = chosen.id === "trace";
      const hasFrame = chosen.frame && !stripped;
      const reading = chosen.gross - (stripped ? chosen.frame : 0);
      controls.querySelectorAll("[data-leaf]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.leaf === chosen.id)));
      frame.disabled = !chosen.frame;
      frame.textContent = stripped ? "Fit the frame" : "Lift the frame";
      flip.textContent = reverse ? "Show the face" : "Turn this leaf over";
      controls.querySelector("[data-sorting-log]").textContent = `Lightest ${name(assigned.light)} · Heaviest ${name(assigned.heavy)} · Quarantine ${name(assigned.copy)}`;
      art.innerHTML = `<svg viewBox="0 0 660 219" role="img" aria-label="Leaf ${name(chosen.id)}, ${chosen.title}. Scale reading ${reading} grams. ${reverse
        ? ink ? "The marks on the back are smooth ink circles." : "The back has two pressed ridges."
        : "Viewing the face of the tracing."}">
        <defs><linearGradient id="archive-leaf" x2=".6" y2="1"><stop stop-color="#ddc59e"/><stop offset="1" stop-color="#a78964"/></linearGradient></defs>
        <rect width="660" height="219" fill="#483629"/><path d="M5 54h651m-650 130h650" stroke="#654b35"/>
        <path d="M90 35h360l13 155H68Z" fill="#2a211b" opacity=".7"/>
        ${hasFrame ? `<path d="M79 30h379l8 155H66Z" fill="#594834" stroke="#89744e" stroke-width="3"/>` : ""}
        <path d="M98 44h346l8 125H89Z" fill="url(#archive-leaf)" stroke="#9b8059"/>
        ${reverse ? `<text x="265" y="79" text-anchor="middle" font-family="Georgia" fill="#634b36" font-size="18">${ink ? "Ink on the reverse" : "Pressure rises through the reverse"}</text>
          ${[230, 292].map(x => `<circle cx="${x}" cy="119" r="14" fill="${ink ? "#665342" : "#9b7956"}" stroke="${ink ? "#604c39" : "#e9cea0"}" stroke-width="3"/>
          ${ink ? "" : `<circle cx="${x - 2}" cy="116" r="8" fill="#ddbe8d" stroke="#b6976d"/>`}`).join("")}`
          : `<path d="M104 52h333v83H103Z" fill="${chosen.tone}" opacity=".69"/>
          <path d="M106 125 161 104l21 11 72-35 38 24 52-10 50 27 41-14M111 115l44-4 22 6 22-15" stroke="#e2ccb1" stroke-width="2" fill="none" opacity=".8"/>
          <text x="264" y="155" text-anchor="middle" font-family="Georgia" fill="#574032" font-size="16">${chosen.title} · Archive leaf ${name(chosen.id)}</text>`}
        <path d="M488 71h132l9 79H483Z" fill="#363b32" stroke="#222720" stroke-width="3"/>
        <rect x="494" y="90" width="121" height="36" rx="4" fill="#b7ab7d" stroke="#797358"/>
        <text x="554" y="113" text-anchor="middle" font-family="monospace" fill="#3d3927" font-size="22">${reading} g</text>
        <path d="M484 150h146" stroke="#6d6d53" stroke-width="3"/>
      </svg>`;
    }
    controls.querySelectorAll("[data-leaf]").forEach(button => button.addEventListener("click", () => {
      chosen = leaves.find(leaf => leaf.id === button.dataset.leaf);
      reverse = false;
      stripped = false;
      AudioM.open();
      draw();
    }));
    flip.addEventListener("click", () => { reverse = !reverse; AudioM.open(); draw(); });
    frame.addEventListener("click", () => { stripped = !stripped; AudioM.woodCatch(); draw(); });
    controls.querySelectorAll("[data-sorting-slot]").forEach(button => button.addEventListener("click", () => {
      const slot = button.dataset.sortingSlot;
      if (slot === "copy" && !reverse) return respond("Check the reverse of this leaf before marking it as a copy.");
      if (slot !== "copy" && chosen.frame && !stripped) return respond("Lift the frame to weigh the tracing on its own.");
      for (const key of Object.keys(assigned)) if (assigned[key] === chosen.id) assigned[key] = "";
      assigned[slot] = chosen.id;
      AudioM.woodCatch();
      draw();
    }));
    controls.querySelector("[data-commit-sort]").addEventListener("click", () => {
      if (!SkyArchive.filed()) return respond("Match the three skies in the routing tray before sealing the archive leaves.", true);
      if (assigned.copy !== "trace") return respond("Two rain leaves carry the same weight. Quarantine the one with ink circles on its reverse.", true);
      if (assigned.light !== "dawn" || assigned.heavy !== "rain") return respond("Compare genuine paper outside its frame. The rain duplicate has the same weight as the original.", true);
      finish();
    });
    draw();
  }

  // The original wall sketch and the loose room stamps use the same silhouettes.
  const stairs = [
    { label:"Service Passage", shape:"M1 22h28M3 20h7v-5h7v-5h7V5h5" },
    { label:"Linen Room", shape:"M2 8h27v17H2Zm0 8h27m-24 4h11m-4-8h14" },
    { label:"Back Landing", shape:"M2 5h27v20H2Zm4 17h19M7 22v-9m6 9v-9m6 9v-9m5 9v-9M5 12h21" },
  ];
  function stamp(n,x=0,y=0) {
    return `<path transform="translate(${x} ${y})" d="${stairs[n].shape}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function stairMap(placed, clue=false) {
    const positions = [[74,120],[150,77],[228,37]];
    const chain = placed.map(i => stairs[i].label).join(", ");
    return `<svg ${clue ? 'data-archive-map-clue' : 'data-archive-map'} viewBox="0 0 350 180" role="img"
      aria-label="Return path from Staff Door through ${chain || 'three empty seats'} to the upstairs corridor.">
      <path d="M7 8 338 5l6 160-29 9L10 171Z" fill="${clue?'#484941':'#39332b'}" stroke="#8a7a60" stroke-width="2"/>
      <path d="M22 146H64v-17h39V111h37V88h39V69h39V48h39V30h41" fill="none" stroke="#d4aa72" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M21 143v-22h12v22Z M293 30V13h15v17Z" fill="#4e4435" stroke="#d7c8a1" stroke-width="1.5"/>
      <path d="M22 155h37m243-108h27" stroke="#8b816a" stroke-width="1"/>
      <text x="17" y="166" fill="#e1cfa5" font-family="Georgia" font-size="12">Staff Door</text>
      <text x="286" y="60" fill="#e1cfa5" font-family="Georgia" font-size="12">Upstairs</text>
      ${positions.map(([x,y],i)=>`<g transform="translate(${x} ${y})" color="#decda6">
        <rect x="-7" y="-8" width="44" height="41" rx="2" fill="${placed[i]===undefined?'#242722':'#514535'}" stroke="#a39369"/>
        ${placed[i]===undefined ? '<circle cx="15" cy="13" r="2" fill="#a39369"/>' : stamp(placed[i])}
      </g>`).join("")}
    </svg>`;
  }
  const stairClue = () => stairMap([0,1,2],true);
  function visualRoute({art,controls,respond,finish}) {
    const placed=[];
    controls.innerHTML=`<div class="archive-stair-stamps" role="group" aria-label="Room stamps">${[2,0,1].map(i=>
      `<button class="btn small" type="button" data-route-tag="${i}" aria-label="${stairs[i].label}" title="${stairs[i].label}"><svg viewBox="0 0 30 30" aria-hidden="true">${stamp(i)}</svg></button>`).join("")}
      <button class="btn small" type="button" data-reset-route>Undo</button>
      <button class="btn small primary" type="button" data-approve-route>Stamp route</button>
    </div>`;
    const options=[...controls.querySelectorAll("[data-route-tag]")],undo=controls.querySelector("[data-reset-route]"),approve=controls.querySelector("[data-approve-route]");
    function draw() {
      art.innerHTML=stairMap(placed);
      options.forEach(button=>button.disabled=placed.includes(Number(button.dataset.routeTag)));
      undo.disabled=!placed.length;
      approve.disabled=placed.length!==3;
    }
    options.forEach(button=>button.addEventListener("click",()=>{
      placed.push(Number(button.dataset.routeTag)); AudioM.woodCatch(); draw();
      (options.find(button=>!button.disabled)||approve).focus({preventScroll:true});
    }));
    undo.addEventListener("click",()=>{const last=placed.pop(); draw(); options.find(button=>Number(button.dataset.routeTag)===last)?.focus({preventScroll:true});});
    approve.addEventListener("click",()=>{
      if(placed.join()!=="0,1,2")return respond("Those stamps don’t follow the stair.",true);
      finish();
    });
    draw();
  }

  function route({ art, controls, respond, finish }) {
    if(State.flag("archiveReturnMap"))return visualRoute({art,controls,respond,finish});
    const labels = ["Service Passage", "Linen Room", "Back Landing"];
    const placed = [];
    controls.innerHTML = `<div class="work-options">
      ${[2, 0, 1].map(i => `<button type="button" class="btn small" data-route-tag="${i}">${labels[i]}</button>`).join("")}
      <button type="button" class="btn small" data-reset-route>Clear route</button></div>
      <button class="btn small primary" type="button" data-approve-route>Stamp the return route</button>`;
    function draw() {
      controls.querySelectorAll("[data-route-tag]").forEach(button => button.disabled = placed.includes(Number(button.dataset.routeTag)));
      art.innerHTML = `<svg viewBox="0 0 660 190" role="img" aria-label="Route from the Staff Door through ${placed.map(i => labels[i]).join(", ") || "unplaced stages"} to the upstairs corridor.">
        <path d="M10 8h640v169l-29 7H18Z" fill="#cab48b" stroke="#8e734e"/>
        <text x="330" y="38" text-anchor="middle" fill="#51432f" font-family="Georgia" font-size="22">Return together · stairs and hatches</text>
        <path d="M59 104h545" fill="none" stroke="#685b42" stroke-width="2" stroke-dasharray="4 4"/>
        ${[0, 1, 2].map((_, i) => `<g transform="translate(${129 + 136 * i},78)">
          <path d="M0 0h126v55H0Z" fill="${placed[i] === undefined ? "#b6a279" : "#d9c49c"}" stroke="#7f6849"/>
          <text x="63" y="32" text-anchor="middle" font-family="Georgia" fill="#4d3f30" font-size="14">${labels[placed[i]] || "—"}</text>
        </g>`).join("")}
        <text x="66" y="87" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Staff</text>
        <text x="66" y="123" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Door</text>
        <text x="596" y="87" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Upstairs</text>
        <text x="596" y="123" text-anchor="middle" font-family="Georgia" fill="#59452f" font-size="14">Corridor</text>
        <path d="M542 132q-26 39-54 23" fill="none" stroke="#86513d" stroke-width="2"/><text x="453" y="158" fill="#86513d" font-family="Georgia" font-size="15">M.</text>
      </svg>`;
    }
    controls.querySelectorAll("[data-route-tag]").forEach(button => button.addEventListener("click", () => {
      placed.push(Number(button.dataset.routeTag)); AudioM.woodCatch(); draw();
    }));
    controls.querySelector("[data-reset-route]").addEventListener("click", () => { placed.length = 0; draw(); });
    controls.querySelector("[data-approve-route]").addEventListener("click", () => {
      if (placed.join() !== "0,1,2") return respond("Read the serving board. Start with the Staff Door and follow the stair up to the hatch.", true);
      finish();
    });
    draw();
  }

  return Object.assign(context => [ArchiveClearanceArt.setup, sort, route][context.index](context), {stairClue});
})();
