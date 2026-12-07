/* Sightlines belong to the living watcher, not to the repeating clerk film. */
const OfficeGallery = (() => {
  const room = "officegallery", k = "office-gallery";
  const blank = () => ({ parts: 0, tool: false, position: 0, bank: 0, pulse: false, attention: 0, held: false, filed: false });
  const saved = () => State.flag(k) || blank();
  const here = () => State.get().room === room;
  const available = () => State.flag("officeGalleryRequired") === true && State.flag("fullSurvey") === true && State.flag("handoff-filed") === true;
  const pending = () => available() && !saved().filed && !State.flag("finalOpen");
  const done = () => saved().filed;
  const n = () => Math.abs(Number(State.get().counts.code) || 0);
  const parts = ["Lift the black vane", "Lift the spring shoe"];
  const positions = ["Left", "Middle", "Right"];
  const symbols = ["Ring", "Rake", "Fork"];
  const badge = [
    '<circle r="11"/>', '<path d="M-10-10h20m-20 10h20m-20 10h20"/>', '<path d="M-11-10V0L0 7V-10m0 17L11 0v-10m-11 17v6"/>',
  ];
  const witness = "The training clerk crossed the same tile twice without leaving a new trace. The brass attendance roller never moved. The office had replayed a person, not recorded one.";
  const plan = (position, bank) => ({
    target: (n() % 3 + position * (1 + n() % 2)) % 3,
    projected: (bank + n() + position) % 3,
    // Only banking the real lamp into the felt return narrows its cone enough to cross.
    safe: bank === (n() % 3 + position * (1 + n() % 2)) % 3 ? (n() + 1 + position) % 3 : -1,
  });
  const save = (s, line, sound) => {
    State.setFlag(k, s);
    Rooms.render();
    showStatus(line || "");
    if (sound) AudioM[sound]();
    Game.refreshHUD();
  };
  const glyph = (i, x, y, scale = 1, color = "#dfbe83") => `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${badge[i]}</g>`;
  const objective = () => pending() && here() ? "Follow the real light from cover" : null;
  const canCross = s => s.position < 2 && s.tool && s.pulse && !s.held;
  const read = s => plan(s.position, s.bank);
  const mark = (id, text) => `<button class="btn small" type="button" data-gallery-action="${id}">${text}</button>`;

  const galleryOpening={x:777,y:206,width:128,height:285};
  function entry(hs) {
    return available()?RoomArt.doorHit(hs,"office-gallery",galleryOpening,"Enter the open Watch Gallery"):"";
  }
  function entryArt() {
    return available()?`<g data-wall-frame="766,195,150,296">${RoomArt.threshold("office-gallery",galleryOpening,{arch:false,leaf:false,stone:"#736050",receiving:"officegallery"})}</g>`:"";
  }
  const returnOpening={x:176,y:166,width:148,height:295};
  function returnFrame(s) {
    const trace=available()&&s.position===0&&!s.held?"handoff":null;
    return `<g data-wall-frame="165,155,170,306">${RoomArt.threshold("gallery-back",returnOpening,{arch:false,leaf:false,stone:"#77645b",receiving:trace})}</g>`;
  }

  const xs = [330, 640, 950];
  function returnLabel(s) {
    return s.position === 2 ? "Step back to the desk" : s.position === 1 ? "Return behind the screen" : "Return to the Transfer Landing";
  }
  function scene(hs) {
    const corner=typeof CornerDepositionRoom!=="undefined"?CornerDepositionRoom.entry(hs):{art:"",hit:""};
    const s = saved(), p = read(s);
    const viewY = s.position === 2 ? -74 : s.position === 1 ? -24 : 0;
    const lit = i => s.pulse && !s.filed && (p.safe !== i || !s.tool);
    const beams = xs.map((x, i) => !lit(i) ? "" : `<path d="M${s.position === 1 ? 776 : 507} 228L${x-123} 628h246Z" fill="url(#og-beam)" opacity="${s.held ? ".86" : ".56"}" data-office-watched="${i}"/>`).join("");
    const ghostX = xs[p.projected];
    const scratches = Array.from({length:39},(_,i) => {
      const x=32+(i*159)%1202,y=151+(i*79)%440;
      return `<path d="M${x} ${y}l${i%6+7} 1m-5 2h${i%5+2}" fill="none" stroke="#947261" opacity=".16"/>`;
    }).join("");
    const panels = ["<path d='M26 242h107v343H26Z' fill='url(#og-felt)' stroke='#30262a' stroke-width='12'/><path d='M33 240v358m92-357v345' stroke='#aa8762' stroke-width='5'/><path d='M49 253q13 54 0 110v214m26-324v328m28-348q10 111-1 151v201' stroke='#947974' opacity='.34' stroke-width='6'/>",
      "<path d='M0 584h335L267 688H0Z' fill='#4b3531' stroke='#1b161a' stroke-width='9'/><path d='M0 605h301m-301 24h262' stroke='#886457' stroke-width='5' opacity='.5'/>",
      "<path d='M0 684h430v36H0Z' fill='#271d21' stroke='#523538' stroke-width='6'/>"][s.position];
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="118,77,1164,461">
      <defs>
        <linearGradient id="og-wall" x2="0%" y2="100%"><stop stop-color="#26262a"/><stop offset=".53" stop-color="#52443c"/><stop offset="1" stop-color="#2e2a2c"/></linearGradient>
        <linearGradient id="og-floor" x2="0%" y2="100%"><stop stop-color="#423835"/><stop offset="1" stop-color="#211c22"/></linearGradient>
        <linearGradient id="og-beam" x2="0%" y2="100%"><stop stop-color="#e9bf78" stop-opacity=".64"/><stop offset="1" stop-color="#d2a45e" stop-opacity=".11"/></linearGradient>
        <linearGradient id="og-felt"><stop stop-color="#453641"/><stop offset=".35" stop-color="#6b4b4b"/><stop offset=".63" stop-color="#4e3b46"/><stop offset="1" stop-color="#2e2730"/></linearGradient>
        <radialGradient id="og-glow"><stop stop-color="#e6b480" stop-opacity=".35"/><stop offset="1" stop-color="#aa795f" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="layer-back">
        <path d="M0 0h1280v720H0Z" fill="#221b21"/><path d="M118 77h1046v384H118Z" fill="url(#og-wall)" stroke="#211a1d" stroke-width="10"/>
        <path d="M0 720 118 461h1046l116 259Z" fill="url(#og-floor)"/>
        <path d="M0 40 118 77v384L0 720Zm1280 0-116 77v384l116 259Z" fill="#2c2428"/>
        <path d="M118 365h1046v93H118Z" fill="#35282a"/><path d="M118 371h1046M118 453h1046" stroke="#6a5043" stroke-width="7"/>
        <path d="M90 524h1101M51 605h1179M8 700h1260M334 460 240 720m227-260-64 260m393-260 64 260m84-260 94 260" fill="none" stroke="#251d22" stroke-width="4"/>
        <ellipse cx="707" cy="253" rx="560" ry="285" fill="url(#og-glow)"/>${scratches}
        <path d="M382 130h521v186H382Z" fill="#272829" stroke="#635350" stroke-width="9"/>
        <path d="M400 140h485v160H400Z" fill="#465056" opacity=".64"/><path d="M414 158h458m-458 18h458m-458 16h458m-458 19h458m-458 18h458m-458 23h458m-458 20h458" opacity=".25" stroke="#759097"/>
        <path d="M642 30v60m-56 7 19-15h74l15 15Z" fill="#6c5143" stroke="#34262b" stroke-width="5"/>
      </g>
      <g id="layer-mid" data-gallery-position="${s.position}">
        <g data-gallery-film transform="translate(${365+p.projected*116} 0)" opacity="${s.filed ? ".16" : ".68"}">
          ${!Settings.get("reducedMotion") && !s.filed ? '<animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;17 0;38 0;38 0;0 0" keyTimes="0;.22;.45;.86;1" dur="2.1s" calcMode="discrete" repeatCount="indefinite"/>' : ""}
          <path d="M80 167q-15-14-29 0l-5 24 9 10-15 17-7 30 19 7 1 29h10l4-38 17-20-2-21-6-14 4-24Zm-12 79 16 17 7-4-6-20" fill="#a2ada2"/>
          <path d="M73 171q-16-8-23 3m1 63h20" stroke="#c9cec8" stroke-width="2" opacity=".45"/>
        </g>
        <g data-gallery-lens transform="translate(${s.position === 1 ? 776 : 507} ${219+viewY})">
          <path data-gallery-lamp-mount d="M0 ${76-(219+viewY)}V-66" stroke="#252129" stroke-width="8" fill="none"/>
          <path d="M-18-69H16v29h-34Z" fill="#3c3032" stroke="#252129" stroke-width="6"/>
          <path d="M-75-43 16-57l52 24v38l-52 14-91-16Z" fill="#50413a" stroke="#272124" stroke-width="7"/>
          <path d="M-18-44h61l16 10-13 26h-64Z" fill="#806852"/>
          <ellipse cx="19" cy="5" rx="29" ry="10" fill="${s.pulse && !s.filed ? "#f1c47c" : "#5d4939"}" stroke="#201c22" stroke-width="4"/>
        </g>
        ${beams}
        <g transform="translate(${s.held ? 693 : ghostX+68} ${s.held ? 488 : 478})" data-gallery-watcher>
          <ellipse cx="0" cy="24" rx="${s.held ? 80 : 47}" ry="15" fill="#19161d" opacity=".87"/>
          <path d="M5-165q-13-14-34 1l-6 24 7 27-21 25-12 90 22 9 13-45 1 55 17 1 13-61 12 58 19 2-1-81 14 44 13-7-14-88-26-28 5-26-9-15Z" fill="#211c22" stroke="#554147" stroke-width="4"/>
          <path d="M-27-151q11-6 33-5l7 12-6 23-11 8-17-10Z" fill="#b5a18c" opacity=".78"/>
          <path d="m-20-144 7 1m11-1 9-2m-22 19q9 6 18-1m-6-19-6 14 8 1" stroke="#493944" fill="none" stroke-width="2.4"/>
          <path d="M-31-75l21 12 25-10m-27-18h4m-8 34h4m-6 22h4" fill="none" stroke="#78625c" opacity=".5" stroke-width="4"/>
        </g>
        ${returnFrame(s)}
        <g id="v_gallery-visor">${FurnitureArt.table("office-visor-stand",{x:1037,y:532,w:151,depth:45,splay:20,apron:12,floor:648,material:"oak",style:"workshop"})}
        ${!(s.parts&1)?'<path d="M1064 556h51l18 11h-76Z" fill="#372a32" stroke="#b29c7d" stroke-width="3"/>':""}
        ${!(s.parts&2)?'<path d="M1150 580l20-11 12 4-9 17Z" fill="#b58967" stroke="#372a2b" stroke-width="3"/>':""}
        ${s.tool ? '<path d="M1080 555h67v39h-67Z" fill="#716058" stroke="#b59571" stroke-width="4"/>' : ""}
        </g>
        ${PressureArchive.entryArt()}
        ${PressureArchive.pageArt("letter")}
        ${StillLifeWorkshop.markArt("scar")}
        ${s.position===2? `<g id="v_gallery-roller" data-gallery-filed="${s.filed}"${s.filed?' transform="translate(-59 0)"':""}><path d="M805 211h230v218H805Z" fill="#40353a" stroke="#231c24" stroke-width="6"/>
        <path d="M830 252h178v43H830Z" fill="#554638" stroke="#957353" stroke-width="6"/><path d="M849 262h140v24H849Z" fill="#aa8567"/>
        <path d="M852 269h131m-131 5h131m-131 5h131" stroke="#665045" stroke-width="2" opacity=".65"/>
        ${s.filed?"":'<path d="M850 305h135v79H850Z" fill="#cfb387" stroke="#8b6a53" stroke-width="4"/><path d="M867 332h101m-101 10h101m-101 10h101" stroke="#625043" stroke-width="3" stroke-dasharray="3 4"/>'}</g>`:""}
        ${xs.map((x,i)=>`<g id="v_gallery-lane-${i}"><path d="M${x-100} 597H${x+100}l-5 61h-190Z" fill="${lit(i)?"#865d43":"#4b4d4d"}" stroke="${lit(i)?"#d7ac78":"#8c8782"}" stroke-width="4"/>
          ${glyph(i,x,623,1.2,"#f0cc9c")}<path d="M${x-29} 646h58" stroke="${lit(i)?"#f0ba7f":"#b9b8ad"}" stroke-width="${lit(i)?4:2}"/></g>`).join("")}
        ${corner.art}${FootstepWitnessRoom.entryArt()}<g id="v_gallery-cover">${panels}</g>
      </g>
      <g id="layer-front"></g><g id="hotspots">${corner.hit}${FootstepWitnessRoom.entrySpot(hs)}
        ${RoomArt.doorHit(hs,"gallery-back",returnOpening,returnLabel(s))}
        ${PressureArchive.entrySpot(hs)}
        ${PressureArchive.pageSpot("letter",hs)}
        ${StillLifeWorkshop.markSpots(hs,"scar")}
        ${s.held? hs("gallery-cover",8,496,226,164,"Duck completely behind cover","v_gallery-cover") : ""}
        ${!s.filed && !s.held && s.position < 2 ? hs("gallery-visor",1030,530,207,131,"Inspect the loose lamp parts","v_gallery-visor") : ""}
        ${canCross(s)? xs.map((x,i)=>hs("gallery-lane-"+i,x-91,592,182,75,"Cross "+positions[i].toLowerCase()+" · "+(lit(i)?"in the beam":"shadow"),"v_gallery-lane-"+i)).join(""):""}
        ${s.position===2&&!s.filed? hs("gallery-roller",800,205,238,233,"Lift the original attendance strip","v_gallery-roller"):""}
      </g>
      <g aria-hidden="true" data-gallery-alert="${s.attention}">${Array.from({length:s.attention},(_,i)=>`<path d="M${91+i*14} 546l-8 35" stroke="#b87060" stroke-width="5"/>`).join("")}</g>
    </svg>`;
  }

  function showStatus(line) {
    const stage = document.getElementById("stage");
    let live = stage.querySelector(".office-gallery-state");
    if (!live) {
      live = document.createElement("span");
      live.className = "office-gallery-state";
      live.setAttribute("role", "status");
      live.setAttribute("aria-live", "polite");
      stage.append(live);
    }
    live.textContent = line;
  }
  function bench() {
    if (!here() || !pending()) return;
    const s=saved();
    if (s.position>=2||s.held) return;
    const body=document.createElement("div");
    body.className="office-gallery-bench";
    const handle=Popups.open({title:"The service light",bodyEl:body,className:"quiet-puzzle office-gallery-panel"});
    function redraw(focus) {
      const sight=read(s);
      const wasHelp=body.querySelector("details")?.open;
      body.innerHTML=`<p class="puzzle-glance">${s.tool?"Watch what the real lamp leaves in shadow.":"Look for two pieces that fit under the lamp."}</p><svg viewBox="0 0 420 160" role="img" aria-label="Three sockets and a felt return at ${symbols[sight.target]}.">
        <path d="M14 104 72 68h278l56 36v35H14Z" fill="#4d3e37" stroke="#262125" stroke-width="6"/>
        <path d="M31 113h358" stroke="#8c6c57" stroke-width="4"/>
        <path d="M174 74V29h69v45Z" fill="#615048" stroke="#262125" stroke-width="4"/>
        ${s.tool?'<path d="M160 82h100v12H160Z" fill="#76695c" stroke="#bf9c70" stroke-width="2"/>':""}
        ${xs.map((_,i)=>`<path d="M${94+i*116} 101v33m-22-2h44" stroke="${i===sight.target?"#b79b77":"#755d50"}" stroke-width="${i===sight.target?7:3}"/>${glyph(i,94+i*116,119,.8)}`).join("")}
        <path data-gallery-return="${sight.target}" d="M${66+sight.target*116} 148h54" stroke="#a88b70" stroke-width="6" stroke-dasharray="2 3"/>
      </svg>
      <div>${s.tool?["0","1","2"].map((key,i)=>`<button type="button" class="btn small puzzle-glyph-control" data-gallery-action="${key}" aria-pressed="${s.bank===i}" aria-label="${symbols[i]} socket" title="${symbols[i]} socket"><svg viewBox="-15 -15 30 30" class="puzzle-icon" aria-hidden="true">${glyph(i,0,0,.91,"currentColor")}</svg></button>`).join("")
        : parts.map((name,i)=>s.parts&(1<<i)?"":mark("part"+i,name)).join("")+(s.parts===3?mark("join","Fit the vane"):"")}</div>
      ${s.tool?mark("test","Test the light"):""}
      <details${wasHelp?" open":""}><summary>Help</summary><p>Fit the vane and shoe. Aim the real light into the socket with the dotted felt strip underneath it, then test. Only the lamp throws a shadow across the floor: the clerk on the screen cannot see you. Cross the unlit tread. Test again from the desk.</p></details>`;
      if (focus) (body.querySelector(`[data-gallery-action="${focus}"]`) || body.querySelector("[data-gallery-action]"))?.focus({preventScroll:true});
    }
    body.addEventListener("click",e=>{
      const op=e.target.closest("[data-gallery-action]")?.dataset.galleryAction;
      if(op==="part0"||op==="part1"){s.parts|=op==="part0"?1:2;AudioM.pickup();}
      else if(op==="join"&&s.parts===3){s.tool=true;AudioM.woodCatch();}
      else if(["0","1","2"].includes(op)&&s.tool){s.bank=Number(op);s.pulse=false;AudioM.woodCatch();}
      else if(op==="test"&&s.tool){s.pulse=true;Popups.close(handle);save(s,["Left","Middle","Right"].map((lane,i)=>lane+(read(s).safe===i?" in shadow":" watched")).join(". "),"woodCatch");return;}
      else return;
      State.setFlag(k,s);redraw(op);
    });
    redraw();
  }

  function cross(lane) {
    if (!here() || !pending()) return;
    const s=saved();
    if (!canCross(s)) return;
    if(read(s).safe!==lane){
      s.attention=Math.min(s.attention+1,3);
      s.held=s.attention===3;
      save(s,s.held?"Caught. Duck completely behind cover.":"The watcher turns toward your cover.","error");
      return;
    }
    s.position++;s.pulse=false;
    save(s,s.position===1?"Below the desk. The lamp has turned.":"Behind the watcher at the attendance roller.","woodCatch");
  }
  function cover() {
    if (!here() || !pending()) return;
    const s=saved();if(!s.held)return;
    s.held=false;s.attention=0;s.pulse=false;
    save(s,"The watcher has passed the edge of your cover.","woodCatch");
  }
  function back() {
    if (!here()) return;
    const s=saved();
    if (s.held) { cover();return; }
    if (s.position > 0 && !s.filed) {
      s.position--;s.pulse=false;save(s,"Back behind cover.");return;
    }
    Rooms.goto("handoff");
  }
  function record() {
    if (!here() || !pending()) return;
    const s=saved();if (s.position!==2||s.filed) return;
    s.filed=true;s.pulse=false;State.setFlag(k,s);
    State.setCheckpoint("Original attendance strip · the copied clerk made no mark.");
    State.logEvent("survey","Original attendance strip kept");
    Rooms.render();Game.refreshHUD();AudioM.unlock();showStatus("Attendance strip kept.");
  }
  function journal() {
    return done() ? `<section class="investigation-journal"><h3>Attendance strip</h3><p>${witness}</p></section>` : "";
  }
  const enter=()=> {if(available() && State.get().room==="handoff") Rooms.goto(room);};
  const actions={"gallery-back":back,"gallery-visor":bench,"gallery-cover":cover,"gallery-roller":record,
    "gallery-lane-0":()=>cross(0),"gallery-lane-1":()=>cross(1),"gallery-lane-2":()=>cross(2)};
  return {scene,actions,entry,entryArt,enter,available,pending,objective,done,journal};
})();
