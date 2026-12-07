/* A sound-driven campaign chase. Looking and pausing do not advance the Collector. */
const CollectorRun=(()=>{
  const key="collector-run", passage="collectorpassage", stair="collectorstair";
  const get=()=>State.flag(key), here=()=>State.get().room;
  const available=()=>State.flag("collectorRunRequired")===true&&(!!get()||State.flag("collector-run-armed")===true);
  const active=()=>available()&&!get()?.finished&&[passage,stair].includes(here());
  const put=values=>State.setFlag(key,{...get(),...values});
  // A low reach from the duct is outside the search line. On a loud approach
  // the shadow crosses the shelf until the player takes cover and lets it pass.
  const shelfWatched=s=>!!s&&!s.baffle&&!s.lured&&s.alert>0;
  const far=()=>Math.abs(Number(State.get().counts?.code)||0)%2?"right":"left";
  const say=line=>{Dialogue.clear();Dialogue.say(line);};
  const status=()=>{
    const s=get();
    if(!s)return "";
    if(s.caught)return "The Collector closes the route. The nearest cover still holds.";
    if(s.baffle)return "The baffle holds. The figure is on the other side.";
    if(s.lured)return "The Collector is behind the brick turn. Lower the baffle.";
    if(s.hidden===here())return "The cover breaks its line of sight. It searches the exposed aisle.";
    return ["The aisle is clear.","It scrapes along the far jamb.","Its shadow is on the rail. Another loud move would give you away."][s.alert];
  };
  const objective=()=>active()?(get().caught?"Return to the nearest cover":get().baffle?"Climb the ladder or return to the soft seam":
    get().lured?"Lower the padded baffle":here()===stair?!get().clapper?
      (shelfWatched(get())?"Use the cabinet until the shelf clears":"Recover the clapper from the low shelf"):
      "Trace the bell lines and divert the Collector":"Find the felt and cross to the Bell Stair"):null;
  function move(dest,values){
    Dialogue.clear();State.get().flags[key]={...get(),...values};State.setRoom(dest);
    Rooms.render();Game.refreshHUD();
  }
  function start(){
    if(!available()||get()||here()!=="childroom"||Investigation.encounter()!=="clear")return false;
    move(passage,{alert:1,hidden:"",caught:false,route:""});AudioM.footsteps(2);
    say("The wallpaper lets me through, but this corridor is not the one I came in by. Its joints click after mine.");return true;
  }
  function recovery(){
    Popups.open({title:"THE COLLECTOR FINDS THE SOUND",bodyHTML:"<p>The house folds the aisle back to the nearest cover. Your parts, route drawing and clues are still here.</p>",
      buttons:[{label:"Return to cover",cls:"primary",onClick(handle){
        Popups.close(handle);put({alert:0,caught:false,hidden:here()});Rooms.render();Game.refreshHUD();
        say("The footsteps pass the opening without turning. I still have the parts.");
      }}]});
  }
  const safe=()=>{
    if(!active())return false;
    if(get().caught){recovery();return false;}
    return true;
  };
  function noise(reason){
    const alert=Math.min(3,get().alert+1);
    put({alert,caught:alert===3,hidden:""});Rooms.render();Game.refreshHUD();AudioM.footsteps(alert);
    if(alert===3)recovery();else say(reason+" "+status());
  }
  function hide(room){
    if(!safe()||here()!==room)return;
    put({hidden:room});Rooms.render();
    Popups.open({title:room===passage?"BEHIND THE LINEN SCREEN":"UNDER THE CABINET",bodyHTML:`<p>${status()}</p><p>${room===passage?
      "Two narrow feet stop on the other side of the cloth, pointed at the grating.":"The solid cabinet plinth hides your feet while a long shadow crosses the stair."}</p>`,
      buttons:[{label:"Let it pass the opening",cls:"primary",onClick(handle){
        Popups.close(handle);put({alert:0,hidden:room,[room===passage?"screenUsed":"cabinetUsed"]:true});
        Rooms.render();Game.refreshHUD();AudioM.footsteps(2);say("It checks the railing instead. I can move again.");
      }}]});
  }
  function take(key,title,body){
    if(!safe()||get()[key])return;
    put({[key]:true});AudioM.pickup();Rooms.render();Puzzles.paperPopup(title,`<p>${body}</p>`);
  }
  function reachClapper(){
    if(!safe()||here()!==stair||get().clapper)return;
    if(shelfWatched(get())){
      AudioM.footsteps(Math.min(2,get().alert));
      say("Its shadow covers the shelf. I can wait behind the cabinet.");
      return;
    }
    take("clapper","THE LOOSE CLAPPER","The plain heel seats into the mount. Felt belongs across the round striking face.");
  }
  function cross(kind){
    if(!safe())return;
    const s=get();
    if(here()===stair){
      move(passage,{hidden:"",alert:s.baffle?0:s.alert});
      say(s.baffle?"The return duct is quiet. The soft seam has appeared beyond the screen.":"The duct brings me to the linen screen again.");
      return;
    }
    if(kind==="grate"&&!s.baffle){
      if(s.alert>=2){noise("The iron grating rings.");return;}
      move(stair,{alert:s.alert+1,hidden:"",route:"grate"});
      AudioM.woodCatch();say("The grate puts me on the exposed step. "+status());
    }else{
      move(stair,{hidden:"",route:s.baffle?s.route:"duct"});
      say(s.baffle?"The baffle still holds.":"The duct puts me behind the cabinet without rattling the grate.");
    }
  }
  function drawing(){
    const l=far()==="left";
    const pipe=(x,end,bend)=>`M${x} 48v39C${x} ${bend} ${end} ${bend} ${end} 212v36`;
    const p=pipe(l?120:480,480,l?122:172), q=pipe(l?480:120,120,l?171:124);
    return `<div class="work-illustration"><svg viewBox="0 0 600 292" role="img" aria-label="Section of the bell pipes and the two places they sound">
      <rect x="16" y="8" width="568" height="276" fill="#b79e75" stroke="#604a39" stroke-width="5"/>
      <g fill="#513d30" font-family="Georgia" font-size="17" text-anchor="middle">
        <text x="120" y="39">Left mouth</text><text x="480" y="39">Right mouth</text>
        <text x="120" y="272">Near stair</text><text x="480" y="272">Behind the brick turn</text></g>
      <path d="${q}" fill="none" stroke="#555247" stroke-width="8"/>
      <path d="${p}" fill="none" stroke="#b79e75" stroke-width="15"/>
      <path d="${p}" fill="none" stroke="#745042" stroke-width="7"/>
      </svg></div><details class="work-records"><summary>Describe both lines</summary>
        <p data-bell-mouth="left">Left mouth: ${l?"behind the brick turn":"near stair"}.</p>
        <p data-bell-mouth="right">Right mouth: ${l?"near stair":"behind the brick turn"}.</p></details>`;
  }
  function plan(){
    if(!safe())return;
    put({plan:true});
    Puzzles.paperPopup("THE TWO BELL LINES","<p>Where pipes cross, one passes over the other without joining. Mara’s note reads: <b>Send the knock behind the brick turn, away from the stair.</b></p>"+drawing());
  }
  // The fitted heel is deliberately narrow and keyed. The felt only
  // belongs on the broad round face that actually meets the bell.
  function clapperBench(){
    return `<div class="collector-clapper-bench">
      <svg viewBox="0 0 600 290" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="collector-bench-iron" x2=".8" y2="1"><stop stop-color="#ba9a69"/><stop offset=".3" stop-color="#756955"/><stop offset=".78" stop-color="#514638"/><stop offset="1" stop-color="#30291e"/></linearGradient>
          <linearGradient id="collector-bench-top" x2="0" y2="1"><stop stop-color="#5d4b37"/><stop offset="1" stop-color="#32271e"/></linearGradient>
        </defs>
        <rect x="5" y="5" width="590" height="280" rx="8" fill="url(#collector-bench-top)" stroke="#9b7f55" stroke-width="4"/>
        <path d="M15 46h570m-570 37h570m-570 85h570m-570 66h570M38 264q116-14 190-2t160 0m-362-56 112-4m231 52 177-2" fill="none" stroke="#2c2218" stroke-width="3" opacity=".52"/>
        <ellipse cx="296" cy="168" rx="239" ry="23" fill="#211912" opacity=".6"/>
        <path d="M167 108l184-5 75 11 7 46-90 9-174-5Z" fill="url(#collector-bench-iron)" stroke="#332b20" stroke-width="5"/>
        <path d="M171 112l174-3 66 8m-230 40 174 6 48-6" fill="none" stroke="#cfaf7c" stroke-width="3" opacity=".48"/>
        <g data-clapper-face="heel">
          <path d="M91 110h19V98h58v14h15v51h-15v15h-58v-17H91Z" fill="url(#collector-bench-iron)" stroke="#312820" stroke-width="5"/>
          <path d="M100 120h66m-66 30h66m-37-49v72" fill="none" stroke="#d9bc89" stroke-width="3" opacity=".42"/>
        </g>
        <g data-clapper-face="strike">
          <path d="M420 115q-2-25 29-38l28 1q29 5 33 59t-32 62l-29-1q-29-11-29-38Z" fill="url(#collector-bench-iron)" stroke="#2a241c" stroke-width="5"/>
          <ellipse cx="475" cy="139" rx="38" ry="60" fill="#7e6b50" stroke="#a48762" stroke-width="4"/>
          <path d="M456 103q-16 29-8 62m46-60q16 37-4 61" fill="none" stroke="#dcbc88" stroke-width="3" opacity=".58"/>
          <ellipse cx="472" cy="141" rx="12" ry="33" fill="#b79a6d" opacity=".21"/>
        </g>
        <path d="M366 209q43-19 97 6l34 29-129 15-50-29Z" fill="#84745c" stroke="#382e24" stroke-width="4"/>
        <path d="M367 219q40-13 89 3l19 16-110 11-30-19Z" fill="none" stroke="#c3aa7e" stroke-width="2" stroke-dasharray="3 5"/>
      </svg>
      <button type="button" class="clapper-pad" data-collector-act="heel" aria-label="Fit the felt on the square mounting heel" title="Square mounting heel"></button>
      <button type="button" class="clapper-pad" data-collector-act="strike" aria-label="Fit the felt on the round striking face" title="Round striking face"></button>
    </div>`;
  }
  function pullRings(){
    return `<div class="collector-pull-rings" role="group" aria-label="The two bell lines">
      <svg viewBox="0 0 520 182" aria-hidden="true" focusable="false">
        <path d="M8 6h504v167H8Z" fill="#362f26" stroke="#745b44" stroke-width="5"/>
        <path d="M18 32h484m-484 41h484m-484 42h484m-484 44h484" stroke="#2b251e" stroke-width="3"/>
        <path d="M141 0v62m238-62v62" fill="none" stroke="#ab9065" stroke-width="5"/>
        <path d="M224 54q34-21 72 0l13 54h-98Z" fill="#8d704c" stroke="#372b20" stroke-width="5"/>
        <path d="M218 101h84" stroke="#c4a777" stroke-width="4"/>
        <path d="M260 104v23m-13 1q4-10 13-9 9-1 13 9l-2 6h-21Z" fill="#b49a75" stroke="#584937" stroke-width="4"/>
        <path d="M251 130q9 6 18-1" fill="none" stroke="#e6c58f" stroke-width="3" stroke-dasharray="2 2"/>
      </svg>
      <button type="button" class="collector-ring collector-ring-left" data-collector-act="left" aria-label="Pull the left line"><span aria-hidden="true"></span></button>
      <button type="button" class="collector-ring collector-ring-right" data-collector-act="right" aria-label="Pull the right line"><span aria-hidden="true"></span></button>
    </div>`;
  }
  function work(){
    if(!safe())return;
    if(get().lured)return Puzzles.paperPopup("THE FAR BELL","<p>The sound has gone down the far line. Pull the padded baffle lever before you leave.</p>");
    if(!get().felt||!get().clapper)return Puzzles.paperPopup("THE UNLINED BELL","<p>A strip of felt hangs off the linen screen. The loose clapper sits on the low shelf beside the cabinet. Bare metal would ring down both lines.</p>");
    const title="THE BELL IN THE WALL",panel=document.createElement("div");
    panel.className="survey-workbench";panel.dataset.collectorBell="";
    panel.innerHTML='<div data-collector-view></div><p role="status" class="work-response"></p>';
    const view=panel.querySelector("[data-collector-view]"),result=panel.querySelector("[role=status]");
    function draw(){
      if(!get().fit){
        view.innerHTML=clapperBench();
        return;
      }
      view.innerHTML=(get().plan?drawing():"")+pullRings();
    }
    const handle=Popups.open({title,bodyEl:panel,className:"work-panel",...Game.puzzleGuide({title,hints:[
      "Find the felt on the linen screen and the clapper on the cabinet. Pad the striking face.",
      "Trace to the far side of the brick turn, not to the stair.",
      "Lower the baffle when the Collector follows the bell. Take the ladder, or the duct and soft seam."]})});
    draw();
    panel.addEventListener("click",e=>{
      const act=e.target.closest("[data-collector-act]")?.dataset.collectorAct;
      if(!act||!active()||here()!==stair||get().caught||get().lured)return;
      result.textContent="";
      if((act==="heel"||act==="strike")&&!get().fit){
        if(act==="heel"){result.textContent="The felt catches on the mount. The square heel has to stay bare.";AudioM.error();return;}
        put({fit:true});AudioM.woodCatch();draw();view.querySelector("button").focus();return;
      }
      if(!get().fit||!["left","right"].includes(act))return;
      if(!get().plan){result.textContent="Read the section drawing before committing a knock.";return;}
      Popups.close(handle);
      if(act!==far()){noise("The near rail answers. It knows where the knock came from.");return;}
      put({lured:true,hidden:"",alert:0});Rooms.render();Game.refreshHUD();AudioM.footsteps(3);
      say("The distant bell shakes the far wall. Its shadow crosses toward the brick turn.");
    });
  }
  function drop(){
    if(!safe())return;
    if(!get().lured){noise("The loose baffle bangs against the rail.");return;}
    if(!get().baffle){put({baffle:true});RoomArt.trigger("collector-baffle");AudioM.woodCatch();Rooms.render();Game.refreshHUD();}
    say("The felt catches the baffle. It rattles the far grate instead. The ladder and the soft seam are clear.");
  }
  const evidence="Mara marked a quiet way for the witness to leave. The Collector kept searching for a sound inside an already empty room; the next copy removed the doorway.";
  function escape(way){
    if(!safe())return;
    if(!get().baffle){
      if(get().lured)say("The bell is holding it for now. Drop the baffle before crossing the opening.");
      else noise("The unprotected exit scrapes. It turns back.");
      return;
    }
    State.get().flags[key]={...get(),finished:true,exit:way,hidden:""};
    Investigation.finishCollector(evidence);
  }
  const artStatus=(second)=>{
    const d=get()||{alert:0};
    const retreat=RoomArt.consume("collector-lure-shadow");
    if(d.baffle||(d.lured&&!retreat))return "";
    const x=(second?[1060,995,873,737]:[1145,1125,873,737])[d.alert]||737;
    const y=[384,398,427,455][d.alert]||455, z=[.63,.82,1.03,1.28][d.alert]||1.28;
    return `<g id="${retreat?"collector-retreat":"collector-shadow"}" transform="translate(${retreat?880:x} ${y})" aria-hidden="true">
      ${retreat?'<animateTransform attributeName="transform" type="translate" dur=".54s" values="880 410;960 386;1007 370" fill="freeze"/><animate attributeName="opacity" dur=".54s" values=".85;.70;0" fill="freeze"/>':""}
      <g transform="scale(${z})">
      <path d="M-90 114q65-25 181 1L66 141H-60Z" fill="#181713" opacity=".79"/>
      <path d="M-36 107q9-88 6-139l15-35 9-27 33 4 11 30 17 69-9 103-20 2-9-67-14 69-17 2-7-80-7 78Z" fill="#1c211d"/>
      <path d="M-30-42l-18 45-25 68 8 8 16-21 21-60m75-24 12 34 4 56 8 3 7-23-7-65-20-35" fill="none" stroke="#38362e" stroke-width="10"/>
      <path d="M3-81l18-2 13 16-12 24-10 9-15-16-3-12Z" fill="#87745e"/><path d="M4-67l9 1m9-3 7-2m-17 16 10-2" stroke="#3b352a" stroke-width="4"/></g></g>`;
  };
  function shell(stair,art,spots){
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="collect-wood" x2="0%" y2="100%"><stop stop-color="#7e5e42"/><stop offset="1" stop-color="#392a21"/></linearGradient>
    <radialGradient id="collect-light"><stop stop-color="#c7a377" stop-opacity=".46"/><stop offset="1" stop-color="#c7a377" stop-opacity="0"/></radialGradient></defs>
    <g id="layer-back"><rect width="1280" height="720" fill="#262721"/><path d="M125 84h1040v447H125Z" fill="${stair?"#403d33":"#4c4538"}"/>
    <path d="M0 720l125-201h1040l115 201Z" fill="#3d3025"/><path d="M125 99h1040m-1040 404h1040M88 578h1112M40 650h1204m-867-130-100 200m422-200 20 200m258-200 99 200" fill="none" stroke="#29251d" stroke-width="6"/>
    ${Array.from({length:9},(_,i)=>`<path d="M126 ${132+i*42}h1039" stroke="#292a21" stroke-width="3" opacity=".32"/>`).join("")}
    <rect x="130" y="76" width="1038" height="578" fill="url(#collect-light)"/><path d="M573 0v113m-35 15 13-24h46l14 24Z" fill="#4a3828" stroke="#28211b" stroke-width="5"/><path d="M543 129h65" stroke="#d7b17a" stroke-width="7"/>
    <path d="M225 509q296-30 511 58-125 43-484 7Z" fill="#241e17" opacity=".57"/></g>
    <g id="layer-mid">${artStatus(stair)}${art}</g><g id="layer-front"><desc>${status()}</desc></g><g id="hotspots">${spots}</g></svg>`;
  }
  const opening=(id,x,y,w,h,art)=>`<g id="v_${id}"><path d="M${x} ${y+h}V${y+28}q0-28 28-28h${w-56}q28 0 28 28v${h-28}Z" fill="#22251e" stroke="#796951" stroke-width="8"/>${art}</g>`;
  function passageScene(hs){
    const s=get()||{};
    return shell(false,`
      ${opening("collector-grate",926,165,167,346,`<g data-door-leaf><path d="M940 178h139v327H940Z" fill="#434538" stroke="#252821" stroke-width="6"/>
        ${Array.from({length:7},(_,i)=>`<path d="M${951+i*19} 196v291" stroke="#817760" stroke-width="8"/>`).join("")}
        ${RoomArt.doorCaption("BELL STAIR",1009,225,{width:82})}</g>`)}
      <g id="v_collector-screen"><path d="M289 165v367m263-367v367m-278-351h294" stroke="#493729" stroke-width="14"/>
        <path d="M303 185q123 14 239 0v278q-58 11-99-8-74 25-141 14Z" fill="#6b5748" stroke="#342921" stroke-width="5"/>
        <path d="M327 194q-17 146-6 268m59-266q12 141 0 261m66-260q-13 129-1 243m52-245q14 141 6 251" fill="none" stroke="#a18a6c" stroke-width="4" opacity=".55"/></g>
      ${s.felt?"":'<g id="v_collector-felt"><path d="M530 323l37 8-5 66-29-8Z" fill="#a18a6d" stroke="#483628" stroke-width="3"/><path d="M538 347l20 6m-20 13 18 5" stroke="#d1b18b" stroke-width="2"/></g>'}
      ${opening("collector-duct",665,451,161,103,'<path d="M680 500h131v42H680Z" fill="#171a15"/><path d="M685 537h120" stroke="#8c7e60" stroke-width="4"/>')}
      ${opening("collector-seam",117,251,106,267,`<path d="M130 284q39-19 80 3v218h-80Z" fill="${s.baffle?"#736c50":"#484439"}"/><path d="M169 284l-9 73 11 52-9 92" fill="none" stroke="${s.baffle?"#dcc38d":"#302c24"}" stroke-width="5"/>`)}`,
      hs("collector-screen",277,159,244,370,"Hide behind the linen screen","v_collector-screen")+
      (s.felt?"":hs("collector-felt",521,312,59,99,"Take the hanging felt strip","v_collector-felt"))+
      hs("collector-grate",920,155,183,364,"Open the loud grating to the Bell Stair","v_collector-grate")+
      hs("collector-duct",656,440,180,122,"Crawl quietly through the low duct","v_collector-duct")+
      hs("collector-seam",107,240,125,287,"Try the soft seam in the plaster","v_collector-seam"));
  }
  function stairScene(hs){
    const s=get()||{};
    return shell(true,`
      ${opening("collector-back",135,437,144,104,'<path d="M149 488h116v43H149Z" fill="#181b16"/><path d="M155 527h104" stroke="#907d5f" stroke-width="4"/>')}
      <g id="v_collector-cabinet"><path d="M299 259h194v252H299Z" fill="url(#collect-wood)" stroke="#2c251d" stroke-width="9"/>
        <path d="M311 279h170v69H311Zm0 82h170v46H311Z" fill="#765b3f" stroke="#4e3a2a" stroke-width="4"/>
        <path d="M376 314h33m-33 71h33" stroke="#bb9c71" stroke-width="4"/><path d="M310 427h172v73H310Z" fill="#1e2119"/><path d="M310 429h172" stroke="#9e805e" stroke-width="4"/></g>
      <g data-collector-shelf="${shelfWatched(s)?"watched":"clear"}">
        <path d="M517 371h120v100H517Z" fill="#1e201a" stroke="#292118" stroke-width="7"/>
        <path d="M526 379h101v64H526Z" fill="#313027" stroke="#514331" stroke-width="2"/>
        <path d="M515 446h124l10 16H509Z" fill="#796447" stroke="#302719" stroke-width="3"/>
        <path d="M509 461h140v10H509Z" fill="#4b3b2c" stroke="#2a231b" stroke-width="2"/>
        <path d="M517 469h14l-8 20Zm114 0h12l-9 20Z" fill="#544833" stroke="#2b261f" stroke-width="2"/>
        <path d="M540 451h20m42 2h27" fill="none" stroke="#b49c74" stroke-width="1.2" opacity=".54"/>
        <path d="M581 389m-11 0h22v16h-22z" fill="#615237" stroke="#3b3324" stroke-width="1"/>
      </g>
      ${s.clapper?"":`<g id="v_collector-clapper">
        <ellipse cx="579" cy="447" rx="24" ry="5" fill="#100f0c" opacity=".72"/>
        <path d="M561 441l18-29 10 3-11 26Z" fill="#98764b" stroke="#4e3d29" stroke-width="3"/>
        <path d="M552 444q8-14 23-10l15 9-10 6-19 1Z" fill="#b29a70" stroke="#55442e" stroke-width="3"/>
        <path d="M563 440l10-2 9 5" fill="none" stroke="#d0b88c" stroke-width="1.3"/>
      </g>`}
      ${shelfWatched(s)?`<g aria-hidden="true" data-collector-shelf-shadow="" pointer-events="none">
        <path d="M633 380l8 29-55 56h-42l29-30 25-46Z" fill="#0b100f" opacity=".65"/>
        <path d="M635 398l-28 32 13 31h-13l-23-28 12-24Z" fill="#0b100f" opacity=".5"/>
      </g>`:""}
      <g id="v_collector-plan"><path d="M522 165h160v139H522Z" fill="#805f40" stroke="#30271e" stroke-width="7"/><path d="M534 178h136v113H534Z" fill="#a88b63"/><path d="M550 194v20l102 28v30m0-78v21l-102 30v27" fill="none" stroke="#5a4b39" stroke-width="4"/></g>
      <g id="v_collector-bell"><path d="M676 314h111v124H676Z" fill="#465342" stroke="#282821" stroke-width="7"/>
        <path d="M691 352q37-44 78 0l8 24h-96Z" fill="#8b7754" stroke="#372d20" stroke-width="4"/><path d="M705 372v57m51-57v57" stroke="#bbac86" stroke-width="4"/></g>
      <g id="v_collector-baffle"><path d="M809 166h146v301H809Z" fill="#282d23" stroke="#6c5740" stroke-width="8"/>
        <clipPath id="collector-baffle-aperture"><rect x="818" y="170" width="128" height="294"/></clipPath>
        <g clip-path="url(#collector-baffle-aperture)"><g data-door-leaf transform="translate(0 ${s.baffle?0:-118})">${RoomArt.consume("collector-baffle")?'<animateTransform attributeName="transform" type="translate" values="0 -118;0 2;0 0" keyTimes="0;.84;1" dur=".34s" fill="freeze"/>':""}<path d="M822 247h123v217H822Z" fill="#444d3f" stroke="#272b23" stroke-width="6"/>
          <path d="M831 277h103m-103 23h103m-103 123h103" stroke="#73745d" stroke-width="5"/>${RoomArt.doorCaption("BAFFLE",883,315,{width:72})}</g></g>
        <path d="M925 435l48 77 12-7-41-75" fill="#80664a" stroke="#352b22" stroke-width="5"/></g>
      ${opening("collector-ladder",1026,154,169,364,`<path d="M1049 506l24-293m95 293-12-293${Array.from({length:8},(_,i)=>`M${1073-i*2} ${219+i*37}h${83+i*3}`).join("")}" fill="none" stroke="#9c8563" stroke-width="7"/>`)}`,
      hs("collector-back",125,428,165,122,"Crawl back to the Linen Passage","v_collector-back")+
      hs("collector-cabinet",293,267,206,250,"Hide under the cabinet’s solid plinth","v_collector-cabinet")+
      (s.clapper?"":hs("collector-clapper",526,403,104,58,"Reach for the clapper on the low shelf","v_collector-clapper"))+
      hs("collector-plan",513,157,176,153,"Inspect the section drawing of the bell pipes","v_collector-plan")+
      hs("collector-bell",667,304,127,142,"Work the padded bell","v_collector-bell")+
      hs("collector-baffle",803,161,178,367,"Lower the padded baffle lever","v_collector-baffle")+
      hs("collector-ladder",1017,146,186,380,"Climb the ladder to the upstairs corridor","v_collector-ladder"));
  }
  const passageActions={
    "collector-screen":()=>hide(passage),"collector-felt":()=>take("felt","THE FELT STRIP","One face bears the curve of a clapper. It is cut to keep a bell’s metal from ringing."),
    "collector-grate":()=>cross("grate"),"collector-duct":()=>cross("duct"),"collector-seam":()=>escape("seam")
  };
  const stairActions={
    "collector-back":()=>cross("duct"),"collector-cabinet":()=>hide(stair),"collector-clapper":reachClapper,
    "collector-plan":plan,"collector-bell":work,"collector-baffle":drop,"collector-ladder":()=>escape("ladder")
  };
  const journal=()=>get()?.finished?`<section class="investigation-journal"><h3>The Collector’s round</h3><p>${evidence}</p></section>`:"";
  const hints=()=>!active()?null:here()===passage?[
    "The screen blocks the Collector’s view. The felt hangs off its frame.",
    "The grate makes noise; the low duct lets you reach the Bell Stair quietly.",
    "The soft seam opens once the Collector is diverted and the baffle is down."
  ]:[
    "Look at the low shelf beside the cabinet. If the Collector’s shadow covers it, shelter behind the plinth and let it pass.",
    "Pad the clapper’s striking face and trace which pipe sounds behind the brick turn.",
    "Lower the baffle after the lure. Climb the ladder or head back through the duct to the soft seam."
  ];
  return {available,active,start,objective,journal,hints,status,passageScene,stairScene,passageActions,stairActions};
})();
