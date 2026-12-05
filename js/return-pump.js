/* Direct consequences of Mara's stop-strip, from the original pumped line. */
const PumpRoom = (() => {
  const R=ReturnPump, key="return-pump", room=()=>State.get().room;
  const fresh=()=>R.fresh(), state=()=>State.flag(key)||fresh(), seed=()=>State.get().counts.code;
  const enabled=()=>State.flag("returnPumpRequired")===true&&WeightRoom.available()&&WeightRoom.done();
  const owns=r=>r===R.PUMP, active=()=>enabled()&&owns(room());
  const done=()=>state().filed;
  const pending=()=>enabled()&&!done()&&!State.flag("finalOpen");
  const linked=(a,b)=>enabled()&&R.linked(state(),a,b);
  const listed=()=>enabled()?[R.PUMP]:[];
  const verdict="Mara drained a service crossing before the bell test. The wear comes from the far side, and the boot marks end at the Ledger, not at the recorder. At least one person made it off the copied route.";
  const lead=()=>state().primed?"Cross through the opened pump passage":state().bell?"Trace the feed through the Return Pump glass":"Check the live-feed stamp beneath the Bell Room bell";
  const objective=()=>pending()&&[R.PUMP,R.BELL,R.LEDGER].includes(room())?lead():null;
  const hints=["Check the bell’s blackened inlet stamp. In the pump room, take the handle and gasket, and trace its glass pipe bed.",
    "Set the marked inlet, then follow that same pipe through the glass to see how high it exits.",
    "Seat the gasket in the handle before drawing. If the pressure needle sticks, use the low bleed wheel in the room."];
  const receipt=()=>done()?`<p>${verdict}</p>`:"";
  const journal=()=>done()?`<section class="investigation-journal"><h3>The live crossing</h3>${receipt()}</section>`:"";

  const glyph=[
    '<circle r="8"/><path d="M-2 0h4"/>',
    '<path d="M-8-7v8q0 5 8 5v5m8-18v8q0 5-8 5"/>',
    '<path d="M-9 8 7-8m-3 16 5-5"/>'
  ];
  const mark=(i,x,y,ink="#e2c190")=>`<g transform="translate(${x} ${y})" stroke="${ink}" fill="none" stroke-width="2.8" stroke-linecap="round">${glyph[i]}</g>`;
  const yByHead=[103,71,39];
  const pipeColor=["#ebbf8d","#add1bc","#cf9fa9"];
  const pipePaths=(order)=>order.map((end,i)=>{
    const a=39+i*32,b=yByHead[end],m=83+i*35,d=`M45 ${a} H${m} Q${m+15} ${a} ${m+28} ${b} H230`;
    return `<path d="${d}" fill="none" stroke="#202222" stroke-width="12"/>
      <path d="${d}" fill="none" stroke="${pipeColor[i]}" stroke-width="5" stroke-dasharray="${["0","10 3","2 4"][i]}"/>${mark(i,26,a,pipeColor[i])}`;
  }).join("");
  // Same order, stroke patterns, and reading direction as the room fixture.
  // Real HTML buttons sit on the glass ends rather than under a separate diagram.
  const facePipes=()=>{
    const pathY=[80,48,16];
    return `<svg class="pump-pipes" viewBox="0 0 180 96" preserveAspectRatio="none" aria-hidden="true">
      ${R.evidence(seed()).order.map((end,i)=>{
        const from=16+i*32,to=pathY[end],bend=26+i*36;
        const path=`M0 ${from} H${bend} C${bend+17} ${from} ${bend+24} ${to} ${bend+43} ${to} H180`;
        return `<path d="${path}" fill="none" stroke="#202222" stroke-width="12" vector-effect="non-scaling-stroke"/>
          <path d="${path}" fill="none" stroke="${pipeColor[i]}" stroke-width="4" stroke-dasharray="${["0","10 3","2 4"][i]}" vector-effect="non-scaling-stroke"/>`;
      }).join("")}
    </svg>`;
  };
  const controlMark=(type,i)=>{
    if(type==="inlet")return `<svg viewBox="-13 -13 26 26" aria-hidden="true">${mark(i,0,0,"currentColor")}</svg>`;
    return `<svg viewBox="0 0 26 26" aria-hidden="true"><path d="${[0,1,2].slice(0,i+1).map(j=>`M6 ${19-j*6}h14`).join(" ")}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  };
  const leverArt=`<svg viewBox="0 0 58 36" aria-hidden="true"><path d="M11 26h34v7H11Z" fill="#1a1714" stroke="#8a7055" stroke-width="2"/>
    <path d="M34 25 47 11H23L14 4" fill="none" stroke="#33251e" stroke-linecap="round" stroke-linejoin="round" stroke-width="9"/>
    <path d="M34 24 47 10H23l-8-6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>
    <circle cx="34" cy="25" r="4" fill="#493325" stroke="#d2ac75" stroke-width="2"/></svg>`;
  const tell={
    handle:"Handle lifted.",gasket:"Gasket lifted.",fit:"The gasket seals the handle.",
    incomplete:"Check both ends of the live line and fit the draw handle first.",
    wrong:"Pressure climbs. Something strikes the other side of the hatch.",
    held:"The needle sticks. Use the low bleed wheel.",
    bled:"The needle drops. The fittings stay in place.",
    primed:"The water drops below the sill. The crossing is clear."
  };
  function action(id,value){
    if(!enabled())return "ignored";
    const s=state(), result=R.use(s,room(),id,value,seed());
    if(!["ignored","incomplete","held"].includes(result)||result==="held"&&id==="stroke")
      State.setFlag(key,s);
    if(["primed","filed"].includes(result))AudioM.discover();
    else if(["wrong","held"].includes(result))AudioM.error();
    else if(!["selected","ignored","read","incomplete"].includes(result))AudioM.woodCatch();
    return result;
  }
  function redraw(result){
    const id=document.activeElement?.dataset.hs;
    Rooms.render();Game.refreshHUD();
    const next={primed:"pump-cross",held:"pump-bleed",bled:"pump-work"}[result]||id;
    if(next)(document.querySelector(`#scene-holder .hotspot[data-hs="${next}"]`)||document.getElementById("stage")).focus({preventScroll:true});
    if(tell[result])RoomFeedback.show(tell[result]);
  }
  function inspectBell(){
    if(action("bell")!=="read")return;
    const {feed}=R.evidence(seed());
    Popups.open({title:"The bell’s live feed",className:"quiet-puzzle weight-panel",bodyHTML:`
      <p class="puzzle-glance">Only the scorched collar carried pressure.</p>
      <svg viewBox="0 0 282 98" class="weight-scale-art" role="img" aria-label="${R.names[feed]} stamped on a scorched collar">
       <path d="M44 28h194v44H44Z" fill="#786653" stroke="#332c28" stroke-width="4"/>
       <path d="M115 21h53v56h-53Z" fill="#262421" stroke="#a48460" stroke-width="5"/>${mark(feed,141,49)}
       <path d="M17 35h26m195 29h27" stroke="#554943" stroke-width="10"/>
      </svg><details><summary>Describe the stamp</summary><p data-pump-feed>${R.names[feed]}</p></details>`});
  }
  function bench(){
    if(!active()||state().primed)return;
    action("map");
    RoomFeedback.clear();
    const body=document.createElement("div");body.className="pump-workbench";
    const handle=Popups.open({title:"The glass pipe bed",bodyEl:body,className:"quiet-puzzle weight-panel pump-panel"});
    const port=(id,name,i,value)=>`<button type="button" class="pump-port" data-pump-op="${id}" data-pump-value="${i}" aria-label="${name}" aria-pressed="${i===value}">${controlMark(id,i)}</button>`;
    function paint(line="",focus){
      const s=state(), help=body.querySelector("details")?.open;
      const tip=!s.assembled?(s.parts===3?"Seat the gasket in the handle.":"Find the handle and its gasket."):
        !s.bell?"Check the scorched collar beneath the bell.":"Follow the scorched feed to its exit.";
      body.innerHTML=`<p class="puzzle-glance">${s.strikes===3?tell.held:tip}</p>
        <section class="pump-fixture" aria-label="Return Pump controls">
          <div class="pump-glass">
            <div class="pump-ports" role="group" aria-label="Inlet stamps">${R.names.map((n,i)=>port("inlet",n,i,s.inlet)).join("")}</div>
            ${facePipes()}
            <div class="pump-ports" role="group" aria-label="Exit heights (top to bottom)">${[2,1,0].map(i=>port("outlet",R.heads[i],i,s.outlet)).join("")}</div>
          </div>
          <div class="pump-base">
            <div class="pump-pressure" role="img" aria-label="${s.strikes} of 3 pressure strikes">${[0,1,2].map(i=>`<i aria-hidden="true" class="${i<s.strikes?"lit":""}"></i>`).join("")}</div>
            ${s.assembled||s.parts===3?`<button type="button" class="pump-lever" data-pump-op="${s.assembled?"stroke":"fit"}">${leverArt}<span>${s.assembled?"Draw pump":"Fit gasket"}</span></button>`:""}
          </div>
        </section>
        <details ${help?"open":""}><summary>Read each pipe</summary><ul>${R.evidence(seed()).order.map((v,i)=>`<li data-pump-route="${i}">${R.names[i]} runs to the ${R.heads[v].toLowerCase()}.</li>`).join("")}</ul>${!s.assembled?"<p>The loose handle and its gasket are both in the pump room.</p>":""}</details>
        <p class="weight-notice" role="status">${line}</p>`;
      if(focus)body.querySelector(focus)?.focus({preventScroll:true});
    }
    body.addEventListener("click",e=>{
      const b=e.target.closest("[data-pump-op]");
      if(!b)return;
      const id=b.dataset.pumpOp, value=Number(b.dataset.pumpValue);
      const result=action(id,value);
      if(result==="primed"||result==="held"){Popups.close(handle);redraw(result);return;}
      paint(tell[result]||"",id==="fit"?'[data-pump-op="stroke"]':`[data-pump-op="${id}"]${b.dataset.pumpValue!==undefined?`[data-pump-value="${value}"]`:""}`);
    });
    paint();
  }
  function crossing(){
    if(!linked(room(),R.BELL))return;
    if(action("file")==="filed"){
      State.setCheckpoint("Mara’s crossing · the tracks lead out of the trial.");
      State.logEvent("survey","Mara’s original return crossing used");
    }
    Rooms.goto(R.BELL);
  }

  function arch(id,x,y,w,h,opened){
    return `<g id="v_${id}" transform="translate(${x} ${y})">
      <path d="M0 ${h}V${w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${h}Z" fill="#1b1b21" stroke="#756258" stroke-width="9"/>
      ${opened?`<path d="M13 ${h} 43 ${h-82}h${w-87}l30 82Z" fill="#473c3c"/><path d="M19 ${h-5}h${w-38}m-${w-51} -30h${w-64}m-${w-83} -23h${w-102}" stroke="#9d8269" opacity=".75" stroke-width="4"/>`:
      `<path d="M8 ${h-85}q44 -12 85 0t${w-101} 0v85H8Z" fill="#354e50"/><path d="M20 ${h-61}h72m16 18h43m-118 21h63" stroke="#8aaba2" stroke-width="3"/>`}</g>`;
  }
  const ledgerEntry=hs=>enabled()?hs("pump-entry",783,463,203,176,"Enter the open Return Pump passage","v_pump-entry"):"";
  const ledgerArt=()=>enabled()?arch("pump-entry",796,472,172,156,true):"";
  const bellEntry=hs=>enabled()?`${hs("pump-stamp",405,463,160,99,"Inspect the scorched collar beneath the bell","v_pump-stamp")}
    ${state().primed?hs("pump-shortcut",1042,271,164,260,"Cross to the Return Pump","v_pump-shortcut"):""}`:"";
  const bellArt=()=>enabled()?`<g id="v_pump-stamp"><path d="M406 525h158v15H406Z" fill="#745c4b"/><path d="M454 501h54v55h-54Z" fill="#292528" stroke="#a9805c" stroke-width="4"/>${mark(R.evidence(seed()).feed,481,530)}</g>
    ${state().primed?arch("pump-shortcut",1054,285,133,230,true):""}`:"";

  function scene(hs) {
    const s=state();
    const silt=Array.from({length:68},(_,i)=>`<path d="M${111+i*119%1060} ${122+i*53%450}l${3+i%17} ${i%4-1}"/>`).join("");
    const worn=Array.from({length:41},(_,i)=>`<path d="M${424+i*71%337} ${443+i*13%92}l${1+i%11} ${i%3-1}"/>`).join("");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-pump-scene>
      <defs>
        <linearGradient id="pump-wall" x2="0%" y2="100%"><stop stop-color="#232827"/><stop offset=".47" stop-color="#56544a"/><stop offset="1" stop-color="#322b31"/></linearGradient>
        <linearGradient id="pump-floor" x2="0%" y2="100%"><stop stop-color="#403936"/><stop offset="1" stop-color="#24292d"/></linearGradient>
        <linearGradient id="pump-case"><stop stop-color="#3e3737"/><stop offset=".36" stop-color="#866a53"/><stop offset="1" stop-color="#423e40"/></linearGradient>
        <radialGradient id="pump-light"><stop stop-color="#deb387" stop-opacity=".35"/><stop offset="1" stop-color="#d6a675" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="layer-back">
        <rect width="1280" height="720" fill="#28262d"/>
        <path d="M109 70H1169v427H109Z" fill="url(#pump-wall)" stroke="#302a2e" stroke-width="12"/>
        <path d="M0 720 109 497h1060l111 223Z" fill="url(#pump-floor)"/>
        <path d="M100 540h1080M77 592h1126M38 655h1201m-838-158-139 223m378-223v223m238-223 136 223" fill="none" stroke="#222127" stroke-width="5"/>
        <path d="M111 152h1054m-1054 128h1054m-1054 129h1054" stroke="#252a29" stroke-width="5" opacity=".68"/>
        <g stroke="#987766" opacity=".26" fill="none">${silt}</g>
        <ellipse cx="605" cy="285" rx="549" ry="273" fill="url(#pump-light)"/>
        <path d="M608 10v108m-46 20 22-34h48l27 34Z" fill="#5b493c" stroke="#302b2b" stroke-width="6"/><path d="M569 139h83" stroke="#e0b285" stroke-width="4"/>
        <path d="M332 229q-13-35 16-35h480q41 0 41 48v154" stroke="#2a262a" stroke-width="27" fill="none"/>
        <path d="M332 229q-13-35 16-35h480q41 0 41 48v154" stroke="#7a5c48" stroke-width="17" fill="none"/>
        <path d="M360 192h434m75 59v117" stroke="#a58560" stroke-width="3" opacity=".63"/>
      </g>
      <g id="layer-mid">
        <path d="M429 533H771l46 49-419 30-43-39Z" fill="#202025" opacity=".64"/>
        <path d="M170 523 266 514l77 31-171 15Zm807 0 149-6 57 28-230 14Z" fill="#24242b" opacity=".7"/>
        <path d="M875 268q-6 74 13 111t8 85l-31-3q13-39 0-74t1-97Z" fill="#242b29" opacity=".49"/>
        ${arch("pump-back",137,254,170,255,true)}
        ${arch("pump-cross",952,247,202,270,s.primed)}
        <g id="v_pump-work"><path d="M396 432l64-182h307l36 182v112H396Z" fill="url(#pump-case)" stroke="#29272c" stroke-width="9"/>
         <path d="M432 422l46-151h275l22 151Z" fill="#242b2a" stroke="#a08b70" stroke-width="6"/>
         <g transform="translate(428 265) scale(1.32 1.12)" opacity=".77">${pipePaths(R.evidence(seed()).order)}</g>
         <path d="M488 278h241l-278 103 13-52Z" fill="#c4bda7" opacity=".07"/>
         <g fill="none" stroke="#c7a17f" opacity=".23">${worn}</g>
         <path d="M478 279l-12 29 4 17m271-55-13 24-17 7m-251 103 26-19 9-15" fill="none" stroke="#b1a097" stroke-width="1.5" opacity=".55"/>
         <path d="M402 437h394m-374 17h348" stroke="#bb9670" stroke-width="5" opacity=".7"/>
         <path d="M540 476h123v36H540Z" fill="#322c2d" stroke="#9b7659" stroke-width="4"/>
         ${[0,1,2].map(i=>`<path d="M${558+i*33} 485v16" stroke="${i<s.strikes?"#e89071":"#776557"}" stroke-width="7"/>`).join("")}
        </g>
        ${!(s.parts&1)?'<g id="v_pump-handle"><path d="M374 557l-39 40h42l36-40" stroke="#462c2b" stroke-width="16" fill="none"/><path d="M374 552l-39 40h42l36-40" stroke="#c0a082" stroke-width="8" fill="none" stroke-linecap="round"/></g>':""}
        ${!(s.parts&2)?'<g id="v_pump-gasket"><ellipse cx="866" cy="570" rx="31" ry="15" fill="none" stroke="#3b302c" stroke-width="13"/><path d="M842 563q26-18 49 0" stroke="#a08267" stroke-width="4" fill="none"/></g>':""}
        <g id="v_pump-bleed"><path d="M810 510h67v25h-67Z" fill="#785f4f" stroke="#373032" stroke-width="5"/><circle cx="886" cy="516" r="24" fill="#483c3c" stroke="#b48461" stroke-width="6"/><path d="M869 516h34m-17-16v32" stroke="#b48461" stroke-width="4"/></g>
        ${s.primed?'<path d="M1006 530q15-16 27-8t-3 17m25-31q13-14 25-6t-3 14" fill="#7d7368" opacity=".6" stroke="#9b8976" stroke-width="6"/>':""}
        ${s.strikes>=2?'<path d="M994 329q19-52 39-6l13 21-4 56h-59l-1-54Z" fill="#1b2024" opacity=".65"/><path d="M992 355h61" stroke="#a36f5c" stroke-width="4" opacity=".5"/>':""}
      </g>
      <g id="layer-front"></g>
      <g id="hotspots">
        ${hs("pump-back",129,244,185,265,"Return to the Ledger Recess","v_pump-back")}
        ${!s.primed&&s.strikes<3?hs("pump-work",398,248,394,282,"Inspect the pump’s glass pipe bed","v_pump-work"):""}
        ${s.primed?hs("pump-cross",945,241,215,277,"Take Mara’s drained crossing to the Bell Room","v_pump-cross"):""}
        ${!(s.parts&1)?hs("pump-handle",314,543,118,76,"Lift the loose iron handle","v_pump-handle"):""}
        ${!(s.parts&2)?hs("pump-gasket",811,548,111,64,"Take the leather gasket","v_pump-gasket"):""}
        ${s.strikes===3?hs("pump-bleed",826,473,104,72,"Open the low bleed wheel","v_pump-bleed"):""}
      </g>
    </svg>`;
  }

  const actions={"pump-back":()=>Rooms.goto(R.LEDGER),"pump-cross":crossing,"pump-work":bench,
    "pump-handle":()=>redraw(action("handle")),"pump-gasket":()=>redraw(action("gasket")),"pump-bleed":()=>redraw(action("bleed"))};
  const ledgerActions={"pump-entry":()=>Rooms.goto(R.PUMP)};
  const bellActions={"pump-stamp":inspectBell,"pump-shortcut":()=>Rooms.goto(R.PUMP)};
  return {owns,active,enabled,pending,done,listed,linked,scene,objective,lead,hints,receipt,journal,actions,ledgerActions,bellActions,
    ledgerArt,ledgerEntry,bellArt,bellEntry};
})();
