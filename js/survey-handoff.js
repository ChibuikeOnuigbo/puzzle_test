/* A carbon copies ink. A folded wrapper also keeps the direction of the blow. */
const SurveyHandoff = (() => {
  const get = key => State.flag("handoff-" + key);
  const put = (key, value=true) => State.setFlag("handoff-" + key,value);
  const done = () => get("filed")===true;
  const available = () => State.flag("surveyHandoffRequired")===true && Survey.enabled() &&
    (done() || (NightRoster.done() && State.flag("report-line") && !State.flag("finalOpen")));
  const pending = () => available() && !done();
  const inRoom = () => State.get().room==="handoff";
  const faults = () => Number(get("faults")) || 0;
  const marks=["left","middle","right"];
  const mirror = col => 2-col;
  const slots = ["Upper","Middle","Lower"];
  function spec() {
    const seed=Math.abs(Number(State.get().counts?.code)||0)%6;
    const correct=seed%3, fold=correct, burst=(fold+(seed<3?1:2))%3;
    const original=[mirror(fold),mirror(burst)];
    const copies=[original,[original[0],original[0]],[mirror(original[0]),mirror(original[1])]];
    return {correct, fold, burst, copies:slots.map((_,i)=>copies[(i-correct+3)%3])};
  }

  const clue = () => {
    const {fold,burst}=spec();
    return `<div class="work-illustration">${stamp([fold,burst],"Front of the shift impression",true)}</div>
      <details><summary>Read the rubbing</summary><p data-handoff-source="${fold},${burst}">On the front: crease ${marks[fold]}, pin ${marks[burst]}.</p>
      <p>Match the crease and pin on the same face. The lift carries the printed side down with the header upright, so left and right trade places.</p>
      ${CampaignWing.complete() ? "<p>The Ash Annex foil shows that the back kept its dents after the printed stair vanished.</p>" : "<p>The signed wrapper kept its ridge after the ink flaked off.</p>"}</details>`;
  };

  function stamp([crease,pin],label,front=false) {
    const x=col=>167+116*col;
    return `<svg viewBox="0 0 570 218" role="img" aria-label="${label}: split crease at ${marks[crease]}, deep pin dent at ${marks[pin]}" xmlns="http://www.w3.org/2000/svg">
      <path d="M60 19h452l-13 180H60l10-17-10-20Z" fill="${front?"#b89c75":"#9c866d"}" stroke="#423226" stroke-width="5"/>
      ${front?'<path d="M89 51h383m-376 10h361m-372 6h83m241-5h29" stroke="#6c5541" opacity=".72" stroke-width="3"/>':
        '<path d="M91 48h383m-384 5h383" stroke="#beaa8a" opacity=".48" stroke-width="1.8"/>'}
      <path d="M274 43l11-13 11 13Z" fill="${front?"#594432":"none"}" stroke="#594432" stroke-width="2.2"/>
      <path d="M109 153h357" stroke="#877259" stroke-width="2" stroke-dasharray="3 8"/>
      <path d="M${x(crease)-18} 80q20 9 5 34l20 23-6 31m20-59-14 20" stroke="#715b46" stroke-width="5" fill="none"/>
      <circle cx="${x(pin)}" cy="153" r="10" fill="#553e2f" stroke="#d6bc94" stroke-width="4"/>
      <path d="M110 183h62m223 0h70" stroke="#6e5842" opacity=".65" stroke-width="3"/>
      </svg>`;
  }

  const cap=(label,x,y,w)=>RoomArt.doorCaption(label,x,y,{width:w});
  function stair(id,x,y,label,open=true) {
    const risers=Array.from({length:5},(_,i)=>`<path d="M${x+22+i*5} ${y+212-i*24}h${135-i*10}" stroke="#957d5c" opacity=".6" stroke-width="4"/>`).join("");
    return `<g id="v_${id}"><path d="M${x} ${y+230}V${y+24}q0-24 25-24h125q25 0 25 24v206Z" fill="#20201b" stroke="#78674f" stroke-width="8"/>
      ${open ? risers : `<g data-door-leaf><path d="M${x+10} ${y+220}V${y+20}h155v200Z" fill="#44443a" stroke="#28251d" stroke-width="5"/>
      <path d="M${x+26} ${y+78}h120m-120 16h120m-120 16h120m-120 16h120" stroke="#7a6c55" stroke-width="4"/><circle cx="${x+143}" cy="${y+170}" r="6" fill="#ac885d"/>${cap(label,x+87,y+48,104)}</g>`}
      </g>`;
  }
  const rosterArt=()=>available()?stair("handoff-entry",1098,279,""):"";
  const rosterSpot=hs=>available()?hs("handoff-entry",1093,274,184,239,"Enter the open Transfer Landing","v_handoff-entry"):"";
  const basementArt=()=>done()&&State.flag("basementPower") ?
    BasementArt.opening({id:"handoff-lift-return",x:161,y:598,w:159,h:51,label:"TRANSFER"}):"";
  const basementSpot=hs=>done()&&State.flag("basementPower") ?hs("handoff-lift-return",155,576,169,102,"Climb the unlocked Transfer Landing stair","v_handoff-lift-return"):"";

  function scene(hs) {
    const plate=UnfiredPlateRoom.entry(hs);
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="115,121,1153,491">
      <defs>
        <radialGradient id="handoff-lamp" cx=".48" cy=".28" r=".48"><stop stop-color="#d6ae79" stop-opacity=".51"/><stop offset="1" stop-color="#d6ae79" stop-opacity="0"/></radialGradient>
        <linearGradient id="handoff-wall" x2="0" y2="1"><stop stop-color="#565045"/><stop offset=".57" stop-color="#68604b"/><stop offset="1" stop-color="#3c392f"/></linearGradient>
        <linearGradient id="handoff-iron" x2="1" y2="1"><stop stop-color="#595d51"/><stop offset=".33" stop-color="#7f7862"/><stop offset=".65" stop-color="#474940"/><stop offset="1" stop-color="#2c2e28"/></linearGradient>
      </defs>
      <g id="layer-back">
        <path d="M0 0h1280v720H0Z" fill="#282822"/>
        <path d="M115 121h1038v370H115Z" fill="url(#handoff-wall)"/>
        <path d="M0 720 115 491h1038l127 229Z" fill="#3d3127"/>
        <path d="M0 648h1280M54 589h1158M81 543h1114m-720-52-55 229m373-229 100 229" fill="none" stroke="#2d271f" stroke-width="5"/>
        ${Array.from({length:9},(_,i)=>`<path d="M115 ${139+i*38}h1038" stroke="#272921" opacity=".52" stroke-width="3"/>`).join("")}
        <path d="M115 121h1038v430H115Z" fill="url(#handoff-lamp)"/>
        <path d="M115 479h1038v13H115Z" fill="#29271f" stroke="#81735b" stroke-width="3"/>
        ${Settings.get("quality")!=="low"?Array.from({length:58},(_,i)=>{
          const x=128+(137*i)%1007,y=145+(37*i)%327;
          return `<path d="M${x} ${y}q${16+i%21} -2 ${27+i%32} 1" stroke="#b9a483" opacity=".${i%2?12:21}" stroke-width="1" fill="none"/>`;
        }).join(""):""}
        <path d="M466 546q142-15 324-2l43 19q-156 26-381 4l-40-10Z" fill="#201b17" opacity=".57"/>
        <path d="M328 453q81-3 147 1l-12 12q-77 2-147-4Z" fill="#262018" opacity=".7"/>
        <path d="M556 0v112m-35 18 11-24h49l11 24Z" fill="#3b3328" stroke="#28221c" stroke-width="5"/>
        <path d="M527 131h58" stroke="#d5b37f" stroke-width="7"/>
        <path d="M900 2v124h207v100" fill="none" stroke="#322a22" stroke-width="14"/>
      </g>
      <g id="layer-mid">
        ${stair("handoff-back",139,256,"ROSTER")}
        ${stair("handoff-down",949,256,"LIFT STAIR",done())}
        <g id="v_handoff-rubbing" transform="translate(102 -76)"><path d="M377 205h131v145H377Z" fill="#534436" stroke="#2c251c" stroke-width="9"/>
          <path d="M391 221h102l-8 83-83 18Z" fill="#a38c6c" stroke="#352c21" stroke-width="3"/>
          <path d="M404 241h76m-70 14h56m-38 27 12 13-2 13m22-24h9" stroke="#5d4e3c" stroke-width="3" fill="none"/></g>
        <g id="v_handoff-press" transform="translate(-54 0)"><path d="M509 383h266l42 42H476Z" fill="#725b42" stroke="#2d251d" stroke-width="6"/>
          <path d="M487 427h315v36H487Zm25 34h22v85h-22Zm243 0h22v85h-22Z" fill="#423328"/>
          <path d="M564 382v-33q4-67 80-69 72 2 76 69v35" fill="url(#handoff-iron)" stroke="#292720" stroke-width="8"/>
          <path d="M589 353h115m-103 13h92" stroke="#292722" stroke-width="6"/>
          <path d="M573 344q10-48 67-57m63 72h-64M538 405q91-10 182-3m-226 37h298" stroke="#ada080" stroke-width="2" opacity=".55" fill="none"/>
          <path d="M506 442q97 3 135-2m-107 9q117-6 197-2m-207-31q66-7 145-4m9-4q32-3 63 2" stroke="#a07f5b" stroke-width="2" opacity=".42" fill="none"/>
          <circle cx="579" cy="344" r="4" fill="#312d24" stroke="#9d8a69" stroke-width="2"/><circle cx="709" cy="344" r="4" fill="#312d24" stroke="#9d8a69" stroke-width="2"/>
          <path d="M645 306l52-41 21 2" fill="none" stroke="#a08058" stroke-width="9"/></g>
        <g id="v_handoff-carrier" transform="translate(156 30) scale(.53 1)"><path d="M348 405h103l26 29H329Zm-13 30h138v17H335Z" fill="#664d36" stroke="#36271f" stroke-width="4"/>
          ${get("carrier")?'':'<path d="M357 411h62l11 17h-84Z" fill="#7e785e" stroke="#bda67d" stroke-width="4"/>'}</g>
        <g id="v_handoff-tape" transform="translate(-453 -67)"><path d="M785 220h127v137H785Z" fill="#40362b" stroke="#28231d" stroke-width="7"/>
          <path d="M800 256h97m-97 37h97m-97 38h97" stroke="#725c43" stroke-width="7"/>
          ${get("tape")?'':'<path d="M823 264l52-5v28l-52 4Z" fill="#a99672"/><path d="M853 267l11-12 11 10" fill="none" stroke="#524132" stroke-width="3"/>'}</g>
        <g id="v_handoff-weight" transform="translate(-91 -3)"><path d="M831 414v112" stroke="#292720" stroke-width="7" stroke-dasharray="7 4"/>
          <path d="M819 492h26l12 37h-50Z" fill="#676052" stroke="#27251f" stroke-width="6"/></g>
        ${faults() && !done() ? `<g aria-hidden="true" opacity=".88"><path d="M${[0,1079,1056,1023][faults()]} 398v-89q10-40 28-44 24 5 29 44v89Z" fill="#181919"/>
          <path d="M${[0,1087,1064,1031][faults()]} 332q15-6 38 0" stroke="#94735d" stroke-width="3"/></g>`:""}
        ${StreetIndex.landingArt()}
        ${OfficeGallery.entryArt()}
        ${PressureArchive.pageArt("statements")}
        ${HoistRoom.homeArt()}
        ${plate.art}
      </g><g id="layer-front"></g><g id="hotspots">
        ${StreetIndex.landingSpots(hs)}
        ${OfficeGallery.entry(hs)}
        ${PressureArchive.pageSpot("statements",hs)}
        ${HoistRoom.homeSpot(hs)}
        ${plate.hit}
        ${hs("handoff-back",135,252,182,238,"Return to the Night Roster","v_handoff-back")}
        ${done()?hs("handoff-down",945,252,183,241,"Take the unlocked stair to the basement","v_handoff-down"):""}
        ${hs("handoff-rubbing",480,125,135,139,"Read the original wrapper rubbing","v_handoff-rubbing")}
        ${hs("handoff-press",445,267,298,200,"Inspect the parcel lift and press","v_handoff-press")}
        ${!get("carrier")?hs("handoff-carrier",325,427,91,60,"Take the empty spring carrier","v_handoff-carrier"):""}
        ${!get("tape")?hs("handoff-tape",326,148,140,146,"Take the loose transfer tape","v_handoff-tape"):""}
        ${faults()===3?hs("handoff-weight",710,470,61,70,"Drop the counterweight to clear the jam","v_handoff-weight"):""}
      </g></svg>`;
  }

  function receipt() {
    Puzzles.paperPopup("THE UNSIGNED HANDOFF","<p>The genuine parcel still has the clerk’s original wrapper. Inside, the receipt has no signature at all. Her clock-out was real. The machine made the fifth impression under her name after she left.</p><p>The lift’s counterweight has raised the staff stair gate. It leads back down to the basement recorder.</p>");
  }
  function journal() {
    if(!get("read")&&!done())return "";
    return `<section class="investigation-journal"><h3>The Transfer Landing</h3><p>${done()?"The genuine wrapper held an unsigned receipt. The machine, not the clerk, signed the fifth impression. The staff stair now runs both ways.":"The original wrapper’s pressure marks survive from the front. The parcel lift shows the back; keep the header upright as you compare them."}</p></section>`;
  }
  function part(key,title,body) {
    if(!pending()||!inRoom()||get(key))return;
    put(key); AudioM.pickup(); Rooms.render();
    Puzzles.paperPopup(title,body);
  }

  function press() {
    if(!inRoom()||!available())return;
    if(done())return receipt();
    if(faults()===3)return Popups.open({title:"THE LIFT IS HELD",className:"quiet-puzzle work-panel",
      bodyHTML:`<div class="puzzle-alert">${QuietPuzzleArt.faultTicks(3,"Copies at the shutter")}<p>Lift jammed. Pull the counterweight beside the cabinet.</p></div>
      <details><summary>Help</summary><p>The counterweight releases the paper without clearing your evidence.</p></details>`});
    if(!get("tape")||!get("carrier"))return Puzzles.paperPopup("THE EMPTY TRANSFER LIFT","<p>The carrier is on the small left shelf. The thin transfer tape is tucked into the rack on the right. The lift cannot take a pressure reading without both.</p>");
    const panel=document.createElement("div");
    panel.className="survey-workbench";
    panel.dataset.handoffWork="";
    panel.innerHTML='<p class="puzzle-glance"></p><div data-handoff-view></div><p class="work-response" role="status"></p>';
    const view=panel.querySelector("[data-handoff-view]"), status=panel.querySelector("[role=status]");
    const {copies,correct}=spec();
    let slot=-1, front=false;
    const btn=(key,text,icon="",attrs="")=>`<button class="btn small ${icon?"puzzle-glyph-control":""}" type="button"
      data-handoff-act="${key}" aria-label="${text}" title="${text}" ${attrs}>${icon||text}</button>`;
    const face=()=>get("tape-face")==="wax"?"wax":"felt";
    function draw() {
      panel.querySelector(".puzzle-glance").textContent = !get("fit") ? "Which side of the tape will leave a mark?" :
        !get("read") ? "Find the original rubbing by the press." : "Compare the crease and pin on the same face.";
      if(!get("fit")) {
        view.innerHTML=`<div class="transfer-tape-work" role="group" aria-label="Transfer tape and spring carrier">
          <button type="button" data-handoff-act="turn-tape" aria-label="Turn the transfer tape. ${face()==="wax"?"Wax":"Felt"} facing the paper.">${HandoffTapeArt.draw(face(),Settings.get("quality"))}</button>
          <button type="button" data-handoff-act="fit" aria-label="Lower the spring to mount the tape">${HandoffTapeArt.clamp}</button>
        </div>`;
        return;
      }
      const shape=slot<0?null:copies[slot].map(p=>front?mirror(p):p);
      view.innerHTML=`<div class="work-options puzzle-control-row" role="group" aria-label="Parcel trays">${slots.map((name,i)=>
          btn("slot-"+i,name+" parcel",QuietPuzzleArt.tray(i),`aria-pressed="${slot===i}"`)).join("")}${QuietPuzzleArt.faultTicks(faults(),"Copies at the shutter")}</div>
        ${shape?`<div class="work-illustration">${stamp(shape,front?"Printed front":"Back of the wrapper",front)}</div>
        <span class="puzzle-voice" data-handoff-impression="${shape.join(",")}">${front?"Front":"Back"}: crease ${marks[shape[0]]}, pin ${marks[shape[1]]}.</span>`:""}
        <div class="work-options puzzle-control-row">${shape?btn("flip",front?"Turn to the back":"Turn to the front",QuietPuzzleArt.reverse()):""} ${btn("send","Send parcel face-down")}</div>
        ${get("read")?`<details class="work-records"><summary>Original rubbing</summary>${clue()}</details>`:""}`;
    }
    const title="THE PARCEL LIFT";
    const handle=Popups.open({title,bodyEl:panel,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title,hints:[
      "Take the tape and carrier from the left shelf and right rack. Read the original rubbing next to the press.",
      "Turn a wrapper like a book. Left and right trade places, but the header stays at the top.",
      "Find the wrapper whose crease and pin both match the roster rubbing on the same face. Put its printed side down before you send it."]})});
    draw();
    panel.addEventListener("click",e=>{
      const act=e.target.closest("[data-handoff-act]")?.dataset.handoffAct;
      if(!act||!inRoom()||!pending())return;
      if(act==="turn-tape"&&!get("fit")){
        put("tape-face",face()==="felt"?"wax":"felt");
        status.textContent="";AudioM.woodCatch();draw();
        const turn=view.querySelector('[data-handoff-act="turn-tape"]');
        turn.focus({preventScroll:true});
        if(!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)
          turn.querySelector("svg")?.animate([{transform:"scaleY(.32)"},{transform:"scaleY(1)"}],{duration:235,easing:"cubic-bezier(.23,.73,.36,1)"});
        return;
      }
      if(act==="fit" && !get("fit")){
        if(face()!=="wax"){status.textContent="The felt leaves no pressure trace. Turn the tape over.";return;}
        put("fit");status.textContent="";AudioM.woodCatch();draw();view.querySelector("button")?.focus({preventScroll:true});return;
      }
      if(!get("fit"))return;
      status.textContent="";
      if(act.startsWith("slot-")){slot=Number(act.slice(5));front=false;}
      else if(act==="flip"&&slot>=0){front=!front;}
      else if(act==="send"){
        if(!get("read")){status.textContent="Check the original rubbing on the wall before sending anything.";return;}
        if(slot<0||front){status.textContent="Set a parcel printed face down in the tray. Keep its header upright.";return;}
        if(slot!==correct){
          put("faults",faults()+1);
          Rooms.render();AudioM.error();
          if(faults()===3){
            Popups.close(handle);press();return;
          }
          status.textContent=faults()===1?"An unfamiliar hand.":"It reaches through. One more jams the lift.";
        }else{
          put("faults",0);put("filed");AudioM.discover();Popups.close(handle);Rooms.render();Game.refreshHUD();
          State.setCheckpoint("Recovered the unsigned handoff. The basement staff stair is open.");
          receipt();return;
        }
      }else return;
      draw();view.querySelector(`[data-handoff-act="${act}"]`)?.focus({preventScroll:true});
    });
  }

  const actions={
    ...StreetIndex.landingActions,
    "office-gallery": OfficeGallery.enter,
    "handoff-back":()=>Rooms.goto("nightroster"),
    "handoff-down":()=>{if(done())Rooms.goto("basement");},
    "handoff-rubbing":()=>{if(!available()||!inRoom())return;put("read");Popups.open({title:"THE ORIGINAL WRAPPER RUBBING",className:"work-panel quiet-puzzle",bodyHTML:clue()});},
    "handoff-carrier":()=>part("carrier","THE SPRING CARRIER","<p>One spring is wider. It holds the tape’s printed header upright against the parcel.</p>"),
    "handoff-tape":()=>part("tape","THE TRANSFER TAPE","<p>Felt on one side, soft dark wax on the other. The wax records dents and creases.</p>"),
    "handoff-press":press,
    "handoff-weight":()=>{if(!inRoom()||faults()!==3)return;put("faults",0);AudioM.woodCatch();Rooms.render();Dialogue.say("The counterweight drops. The second clerk pulls back into the dark.");},
  };
  const enter = () => {if(available()&&State.get().room==="nightroster")Rooms.goto("handoff");};
  const climb = () => {if(done()&&State.get().room==="basement")Rooms.goto("handoff");};
  return {available,pending,done,scene,actions,enter,climb,rosterArt,rosterSpot,basementArt,basementSpot,journal};
})();
