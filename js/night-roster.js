/* The clock reads the reverse of the wall record. The pictures were not meant to be a keypad. */
const NightRoster = (() => {
  const get = key => State.flag("roster-" + key);
  const put = (key,value=true) => State.setFlag("roster-" + key,value);
  const available = () => State.flag("fullSurvey") === true && State.flag("nightRosterRequired") === true && !State.flag("finalOpen");
  const done = () => get("filed") === true;
  const pending = () => available() && !done();
  const here = () => State.get().room === "nightroster";
  const variants = [[0,4,5,9,10,11,15], [0,1,2,6,5,9,13,14,15]];
  const words = ["Up", "Right", "Down", "Left"];
  const offsets = [-4,1,4,-1];
  const names = ["north", "east", "south", "west"];
  const seed = () => Math.abs(Number(State.get().counts?.code) || 0) % 8;
  const paths = () => {
    const code=seed();
    return variants[code%2].map(cell=>{
      let x=cell%4,y=Math.floor(cell/4);
      for(let i=0;i<(code>>1);i++) [x,y]=[3-y,x];
      return y*4+x;
    });
  };
  const mirrored = cell => Math.floor(cell/4)*4+3-cell%4;
  const coord = cell => "ABCD"[cell%4]+(1+Math.floor(cell/4));
  const progress = () => {
    const value=get("steps");
    return Number.isInteger(value)&&value>=0&&value<paths().length ? value : 0;
  };
  const trouble = () => Math.min(3,Math.max(0,Number(get("faults"))||0));
  const edge = () => seed()%2 ? "right" : "left";
  const hints = [
    "Take the brass pin shoe from the Study shelf and the soft card from the rack inside the roster alcove.",
    "The mural is the front face of the card. The punch reads its back. A reflected hand changes left and right; up and down stay the same. The clerk coordinates on the mural reflect left to right too.",
    "Find the punch's current square. Find its mirror on the front of the mural, then mirror the direction of the pictured hand. Advance once, and read the next clerk.",
  ];

  function studyArt() {
    if(!available())return "";
    return `<g id="v_roster-arch"><path d="M310 128h80v319h-80Z" fill="#201e18" stroke="#776550" stroke-width="5"/>
      <path d="M320 143h60v304h-60Z" fill="#36382a"/><path d="M325 266h48v4h-48Zm0 43h48v4h-48Z" fill="#8d7550"/>
      <path d="M319 441h63" stroke="#a2875c" stroke-width="4"/></g>
      ${pending()&&!get("shoe")?'<g id="v_roster-shoe" transform="translate(226 281)"><path d="M0 16h65l9 12H-9Z" fill="#6b5034"/><path d="M19 15V-2h8v9h18V-2h8v17Z" fill="#bba072" stroke="#594936" stroke-width="2"/></g>':""}`;
  }
  const studyHotspots=hs=>!available()?"":hs("roster-arch",311,133,75,312,"Enter the open roster alcove","v_roster-arch")+
    (pending()&&!get("shoe")?hs("roster-shoe",215,273,85,40,"Take the pin shoe off the shelf","v_roster-shoe"):"");
  function enter() {
    if (!available()||State.get().room!=="study") return;
    Rooms.goto("nightroster",get("visited")?null:"No door. Just a short hall full of silhouettes waiting to clock out.");
    put("visited");
  }
  function part(key) {
    const correctRoom=key==="shoe"?State.get().room==="study":here();
    if(!pending()||!correctRoom)return;
    if(!get(key)){put(key);AudioM.pickup();Rooms.render();Game.refreshHUD();}
    if(key==="shoe") Puzzles.paperPopup("THE PIN SHOE","<p>A blunt clamp with a stop at each end. The card goes into this shoe before you seat the carriage in the punch clock.</p>");
    else Puzzles.paperPopup("THE SOFT TIME CARD",`<p>One end of the card is already split. The <b data-roster-edge>${edge()}</b> edge must stay clear of the pin shoe.</p>
      <p>On its front: <i>Watch the hands.</i> On the back: <i>The clock reads this side. Turn the card left-to-right, not upside down.</i></p>`);
  }

  function mural(captions = true) {
    const path=paths();
    const cells=[],descriptions=[];
    for(let cell=0;cell<16;cell++){
      const x=54+74*(cell%4), y=44+62*Math.floor(cell/4);
      const idx=path.indexOf(mirrored(cell));
      const destination=path[idx+1];
      const direction=idx>=0&&idx<path.length-1?offsets.indexOf(mirrored(destination)-cell):-1;
      const [tx,ty]=[[0,-21],[25,0],[0,24],[-25,0]][direction]??[0,0];
      const fg=direction===-1?"#746a51":"#b19466";
      // Clock reads the back, so the drawn mural lives entirely in front coordinates.
      cells.push(`<g transform="translate(${x} ${y})"><rect x="-34" y="-27" width="68" height="55" fill="#383a2d" stroke="#695b43"/>
        <text x="-28" y="-10" fill="#dfcca5" font-family="monospace" font-size="11">${coord(cell)}</text>
        ${direction<0? (idx===path.length-1?'<path d="M-9-4V18H9V-4Z" fill="#887b57"/><path d="M-3 12h6" stroke="#dbc392" stroke-width="3"/>':'<path d="M-10 10h20" stroke="#65614c" stroke-width="2"/>'):
          `<path d="M-8 24l2-18h12l2 18Z" fill="${fg}"/><circle cy="-8" r="5" fill="${fg}"/>
            <path d="M0 6L${tx} ${ty}" stroke="${fg}" stroke-width="4" stroke-linecap="round"/>
            <rect x="${tx-3}" y="${ty-2}" width="6" height="5" rx="1" fill="#e1be86"/>`}</g>`);
      const description=direction<0?(idx===path.length-1?"end tray":"blank"):"hand points "+words[direction].toLowerCase();
      descriptions.push(`<li data-roster-cell="${coord(cell)}">${coord(cell)}: ${description}</li>`);
    }
    return `<svg viewBox="0 0 328 274" role="img" aria-label="Front of the relief workers’ mural" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="326" height="272" fill="#483d2d" stroke="#856c49" stroke-width="3"/>${cells.join("")}
      </svg>${captions ? `<details class="recorder-transcript"><summary>Describe mural cells</summary><ul>${descriptions.join("")}</ul></details>` : ""}`;
  }

  function clockArt() {
    const path=paths(), stamped=path.slice(0,progress()+1), where=path[progress()];
    const cells=[];
    for(let cell=0;cell<16;cell++){
      const x=52+72*(cell%4), y=40+59*Math.floor(cell/4);
      cells.push(`<g transform="translate(${x} ${y})"><rect x="-31" y="-26" width="62" height="52" fill="#9f865e" stroke="#52422f" stroke-width="2"/>
        <text x="-24" y="-8" font-family="monospace" font-size="14" fill="#281f19">${coord(cell)}</text>
        ${cell===where?'<rect x="-27" y="-23" width="54" height="45" fill="none" stroke="#34221c" stroke-width="5"/><path d="M0-10v28m-10-7h20" stroke="#3c2b22" stroke-width="4"/>':stamped.includes(cell)?'<circle cy="9" r="7" fill="#3c3225"/>':""}</g>`);
    }
    return `<svg viewBox="0 0 320 258" role="img" aria-label="Back of the time card, punch at ${coord(where)}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="320" height="258" fill="#513e2d"/>${cells.join("")}</svg>`;
  }

  function scene(hs) {
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="roster-light"><stop stop-color="#cba673" stop-opacity=".35"/><stop offset="1" stop-color="#cba673" stop-opacity="0"/></radialGradient></defs>
      <g id="layer-back"><rect width="1280" height="720" fill="#26271f"/><path d="M94 67h1090v425H94Z" fill="#4a4234"/>
        <path d="M0 720 94 493h1090l96 227Z" fill="#42362a"/><path d="M0 614h1280M42 548h1197m-1160-53h1118M451 495 326 720m449-225 105 225" stroke="#302820" stroke-width="6"/>
        <ellipse cx="646" cy="306" rx="462" ry="356" fill="url(#roster-light)"/>
        <path d="M637 0v97m-43 20 12-24h62l14 24Z" fill="#4f3d28" stroke="#271f18" stroke-width="5"/>
        <path d="M598 118h80" stroke="#d4b487" stroke-width="8"/>
        <path d="M94 101h1090M96 478h1088" stroke="#6a5440" stroke-width="8" opacity=".65"/>
        <path d="M107 158h61m-21 251h62m-115 35h116m617-299h54m208 294h60m-758 148h106m-343-9h124m492 59h152" stroke="#80735c" stroke-width="3" opacity=".19"/>
        <path d="M352 717l145-140 245 0 142 140Zm53-15 108-108h214l99 108Z" fill="#2c3025" fill-rule="evenodd" opacity=".72"/>
        <path d="M507 601h223m-253 32h274m-304 34h343m-379 32h418" stroke="#6d5841" stroke-width="4" opacity=".46"/>
      </g>
      <g id="layer-mid"><g id="v_roster-back"><path d="M126 174h181v347H126Z" fill="#24251d" stroke="#706049" stroke-width="8"/>
        <path d="M141 184h148v329H141Z" fill="#494537"/><path d="M137 519h161" stroke="#9a8463" stroke-width="6"/></g>
        <g id="v_roster-mural"><path d="M383 143h414v210H383Z" fill="#2d3025" stroke="#80694c" stroke-width="8"/>
          ${mural(false).replace("<svg ","<svg x='397' y='148' width='387' height='200' preserveAspectRatio='none' ")}</g>
        <g id="v_roster-card"><path d="M914 171h168v247H914Z" fill="#6a5239" stroke="#28221b" stroke-width="7"/>
          <path d="M923 216h150v24H923Zm0 59h150v24H923Zm0 58h150v24H923Z" fill="#3c3124"/>
          ${get("card")?"":'<path d="M994 206l52 6v47l-52-5Z" fill="#bba274" stroke="#524430" stroke-width="2"/>'}</g>
        <g id="v_roster-clock"><path d="M465 447h336l48 44H418Z" fill="#765536" stroke="#3b2d21" stroke-width="6"/>
          <path d="M420 490h428v20H420Zm22 16h20v93h-20Zm375 0h20v93h-20Z" fill="#4b3627"/>
          <path d="M553 447v-48q0-64 79-64t79 64v48Z" fill="#565649" stroke="#302b20" stroke-width="8"/>
          <circle cx="630" cy="384" r="31" fill="#a88e65" stroke="#544533" stroke-width="4"/>
          <path d="M630 364v20l17 4" stroke="#4a3c2b" stroke-width="6"/>
          <path d="M630 356v4m0 50v4m-29-30h4m50 0h4m-49-20 4 4m35 35 4 4m0-43-4 4m-35 35-4 4" fill="none" stroke="#514130" stroke-width="2"/>
          <path d="M560 418q38-11 68-8 39 2 72 9M566 432h125" fill="none" stroke="#2a2720" stroke-width="7"/><rect x="695" y="421" width="36" height="12" rx="3" fill="#a48a5f"/></g>
        ${SurveyHandoff.rosterArt()}
        ${NameSidingRoom.homeArt()}
        ${PressureArchive.pageArt("reference")}
      </g><g id="layer-front"></g><g id="hotspots">
        ${SurveyHandoff.rosterSpot(hs)}
        ${NameSidingRoom.homeSpot(hs)}
        ${PressureArchive.pageSpot("reference",hs)}
        ${hs("roster-back",119,167,194,371,"Return to the Study","v_roster-back")}
        ${hs("roster-mural",371,138,434,211,"Inspect the relief workers’ mural","v_roster-mural")}
        ${hs("roster-clock",470,361,329,132,"Work the time punch","v_roster-clock")}
        ${pending()?hs("roster-card",907,160,181,258,"Inspect the time-card rack","v_roster-card"):""}
      </g></svg>`;
  }

  function inspectMural() {
    if(!here()||!available())return;
    if(pending()) put("mural");
    Popups.open({title:"THE FRONT OF THE TIME CARD",className:"work-panel quiet-puzzle",
      bodyHTML:`<div class="work-illustration roster-mural">${mural()}</div><details><summary>Help</summary><p>The hands point to the next station. You see the mural from the front and the punched card from the back: left and right trade places.</p></details>`});
  }

  function open() {
    if(!here()||!available())return;
    if(done())return receipt();
    if(!get("card")||!get("shoe"))return Puzzles.paperPopup("THE EMPTY PUNCH CRADLE","<p>Find the time card and the brass shoe.</p><details><summary>Help</summary><p>The card is in this room. The brass shoe is on the Study shelf.</p></details>");
    const panel=document.createElement("div");
    panel.className="survey-workbench roster-work";
    panel.dataset.rosterWork="";
    panel.innerHTML='<p class="puzzle-glance"></p><div data-roster-view></div><p role="status" class="recorder-feedback"></p>';
    const view=panel.querySelector("[data-roster-view]"),status=panel.querySelector("[role=status]");
    let overlay=false;
    const button=(id,text,glyph="")=>`<button type="button" class="btn small ${glyph?"puzzle-glyph-control":""}" aria-label="${text}" title="${text}" data-roster-act="${id}">${glyph||text}</button>`;
    const cut = edge()==="left" ? "M58 44l17 8-17 9" : "M204 44l-17 8 17 9";
    const mountingCard = `<svg class="puzzle-part-plate" viewBox="0 0 260 110" role="img" aria-label="The time card has a split ${edge()} edge.">
      <path d="M20 93V62h31v18h160V62h29v31Z" fill="#8d6b49" stroke="#2b2019" stroke-width="4"/>
      <path d="M58 26h146v51H58Z" fill="#bca786" stroke="#685340" stroke-width="4"/>
      <path d="${cut}" fill="#584332" stroke="#49382d" stroke-width="3"/><path d="M108 35h42m-31 13h23" stroke="#77624c" stroke-width="3"/>
    </svg>`;
    function draw(){
      panel.querySelector(".puzzle-glance").textContent = !get("assembled") ? "Check which edge can pass the pins." :
        trouble()===3 ? "Lift the pins to free the card." : !get("mural") ? "Look for the mural before punching." : "The mural and card face opposite ways.";
      if(!get("assembled")){
        view.innerHTML=`${mountingCard}<label>Free edge <select name="roster-edge"><option value="">Choose</option><option value="left">Left</option><option value="right">Right</option></select></label> ${button("fit","Mount the card")}`;
        return;
      }
      if(trouble()===3){
        view.innerHTML=`<div class="puzzle-alert">${QuietPuzzleArt.faultTicks(3,"Mis-punches","data-roster-faults")}${button("reset","Lift the punch pins")}</div>
        <details><summary>Help</summary><p>Lifting the pins keeps every correct impression.</p></details>`;
        return;
      }
      const where=paths()[progress()];
      view.innerHTML=`<div class="roster-views"><section aria-label="Back of card"><h3 class="puzzle-voice">Back of card</h3>
        <div class="work-illustration">${clockArt()}</div><b class="puzzle-voice" data-roster-position>${coord(where)}</b></section>
        ${overlay?'<section class="roster-mural" aria-label="Front of mural"><h3 class="puzzle-voice">Front of mural</h3><div class="work-illustration">'+mural()+'</div></section>':""}
        </div><div class="roster-controls puzzle-control-row">${get("mural")?button("overlay",overlay?"Hide mural":"Compare mural"):""}
        ${words.map((text,i)=>button("move-"+i,text+" ("+names[i]+")", QuietPuzzleArt.compass(i))).join("")}
        ${QuietPuzzleArt.faultTicks(trouble(),"Mis-punches","data-roster-faults")}</div>`;
    }
    panel.addEventListener("click",evt=>{
      const id=evt.target.closest("[data-roster-act]")?.dataset.rosterAct;
      if(!id||!here()||!pending())return;
      let focus=id;
      if(id==="fit"&&!get("assembled")){
        if(view.querySelector("select").value!==edge()){status.textContent="The pin pinches the split. The card won’t travel.";return;}
        put("assembled");AudioM.woodCatch();
        status.textContent="Card fitted.";
        focus=get("mural")?"overlay":"move-0";
      }else if(trouble()===3){
        if(id!=="reset")return;
        put("faults",0);status.textContent="Pins clear.";
        focus="move-0";
      }else if(id==="overlay"&&get("assembled")&&get("mural")){
        overlay=!overlay;status.textContent="";
      }else if(id.startsWith("move-")&&get("assembled")){
        if(!get("mural")){status.textContent="No impression made. Read the mural first.";return;}
        const index=Number(id.slice(5)), path=paths(), n=progress();
        if(!Number.isInteger(index)||index<0||index>=4)return;
        const from=path[n], to=path[n+1];
        if((index===1&&from%4===3)||(index===3&&from%4===0)||from+offsets[index]!==to){
          put("faults",trouble()+1);AudioM.error();
          status.textContent=trouble()===3?"Pins seized.":"The pin catches.";
          if(trouble()===3)focus="reset";
        }else{
          put("steps",n+1);AudioM.woodCatch();
          if(n+1===path.length-1){
            put("filed");put("faults",0);AudioM.discover();Popups.close(handle);Rooms.render();Game.refreshHUD();
            State.setCheckpoint("The original relief roster clocks the clerk out before the fifth impression.");
            receipt();return;
          }
          status.textContent="";
        }
      }else return;
      draw();view.querySelector(`[data-roster-act="${focus}"]`)?.focus({preventScroll:true});
    });
    draw();
    const title="THE SHIFT IMPRESSION";
    const handle=Popups.open({title,bodyEl:panel,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title,hints})});
  }
  function receipt(){
    Puzzles.paperPopup("THE RELIEF ROSTER","<p>The real clerk clocked out before the fifth impression. Nobody was there to approve the Training feed. The machine logged its own test under a name that had already left.</p><p>Keep this beside Mara’s office recording.</p>");
  }
  const objective=()=>pending()&&here()?"Follow the mirrored relief round at the punch clock":null;
  const actions={"handoff-entry":()=>SurveyHandoff.enter(),"roster-back":()=>Rooms.goto("study"),"roster-card":()=>part("card"),"roster-mural":inspectMural,"roster-clock":open};
  return { available, pending, done, objective, scene, actions, enter, studyArt, studyHotspots, shoe:()=>part("shoe") };
})();
