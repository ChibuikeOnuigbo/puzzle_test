/* The house can copy a notch; it cannot copy how the wood split. */
"use strict";
const SplitTallyRoom = (() => {
  const home="linenroom", store="tallyshelf", room="tallybench", key="split-tally";
  const here=()=>State.get().room;
  const owns=r=>r===store||r===room;
  const offered=()=>State.flag("fullSurvey")===true && State.flag("entered")===true;
  // Keep the original route open on return, even after the story's ending.
  const reachable=()=>offered()||owns(here());
  const linked=(a,b)=>reachable()&&([home,room].includes(a)&&b===store||a===store&&[home,room].includes(b));
  const listed=()=>reachable()?[store,room]:[];
  const edition=()=>SplitTally.edition(State.get().counts.code);
  const {reflected,mismatch}=SplitTally;
  function read(){
    const s=State.flag(key);
    return {
      carried:s?.carried===true,
      foil:Number.isInteger(s?.foil)&&s.foil>=0&&s.foil<=2?s.foil:null,
      turned:s?.turned===true, fitted:s?.fitted===true, kept:s?.kept===true,
    };
  }
  function go(dest) {
    if(!linked(here(),dest)||Popups.count()||Rooms.transitioning())return;
    AudioM.creakDoor();
    Rooms.goto(dest);
  }
  function take(){
    if(here()!==store||!reachable())return;
    const s=read();
    if(s.carried){ RoomFeedback.show("I already have Mara’s half.");return; }
    State.setFlag(key,{...s,carried:true});
    AudioM.woodCatch();Rooms.render();Game.refreshHUD();
    RoomFeedback.show("One half. The split is still rough.");
  }
  function change(action,n) {
    if(here()!==room||Popups.count()||Rooms.transitioning())return;
    const s=read(),e=edition();
    if(action==="select"){
      if(s.fitted||s.foil===n||!Number.isInteger(n)||n<0||n>2)return;
      s.foil=n;s.turned=e.foils[n].turn;
      AudioM.woodCatch();
    }else if(action==="turn"){
      if(s.fitted||s.foil===null) return;
      s.turned=!s.turned;AudioM.woodCatch();
    }else if(action==="clamp"){
      if(s.fitted)return;
      if(!s.carried){RoomFeedback.show("Mara’s half is still in the shelf room.");return;}
      if(s.foil===null){RoomFeedback.show("There’s no other half on the bench.");return;}
      const failures=mismatch(e.stock,reflected(e.foils[s.foil],s.turned));
      if(failures.edge||failures.grain){
        AudioM.error();
        RoomFeedback.show(failures.edge?"The cut edges don’t meet.":"The cuts meet, but the dark grain jumps.");
        return;
      }
      s.fitted=true;AudioM.unlock();
    }else if(action==="drawer"){
      if(!s.fitted||s.kept)return;
      s.kept=true;AudioM.discover();
      State.logEvent("survey","Matched the two halves of Mara’s linen tally");
    }
    State.setFlag(key,s);
    Rooms.render();Game.refreshHUD();
    if(action==="clamp")RoomFeedback.show("The grain joins. The drawer comes loose.");
    if(action==="drawer")Puzzles.paperPopup("THE LINEN TALLY","<p>Mara Hale and the caretaker each kept half. Together, the two halves prove the linen made it to No. 17. The office only ever filed its own copy.</p>");
  }
  function number(x){return Math.round(x);}
  function piece(f,side) {
    const top=side==="stock",sign=top?-1:1,x=f.grain;
    const seam=f.slots.map((p,i)=>`H${p-5}l5 ${-(f.heights[i]*3+3)} 5 ${f.heights[i]*3+3}`).join(" ");
    return `<path d="M0 0${seam}H200v${sign*31}H0Z" fill="${top?"#8e6e4d":"#a17c52"}" stroke="#3f3022" stroke-width="2"/>
      <path d="M2 ${sign*27}q36 ${sign*-9} 67 ${sign*-1}t67 0 62 0M3 ${sign*18}h35m53 2h69" fill="none" stroke="#694c33" opacity=".78"/>
      <path d="M${x-5} 0q5 ${sign*21} 10 0" fill="#422d22" stroke="#c69b64" stroke-width="1"/>
      <path d="M2 ${sign*2}H198" fill="none" stroke="#c7a272" opacity=".4" stroke-width=".9"/>`;
  }
  function tell(f) {return `Cuts from the left: ${f.slots.map(number).join(", ")}. Depths: ${f.heights.join(", ")}. Dark grain at ${number(f.grain)}.`;}
  const entryArt=()=>offered()?'<g id="v_tally-entry"><path d="M246 533l119 4 28 55-154-4Z" fill="#4b3d2a" stroke="#241c13" stroke-width="4"/><path d="M256 538l104 4 20 44-135-4Z" fill="#342b1f" stroke="#896744" stroke-width="2"/><path d="M287 553h28q9 0 9 7t-8 8h-28" fill="none" stroke="#c0a279" stroke-width="3"/></g>':"";
  const entrySpots=()=>offered()?[["tally-entry",231,522,155,76,"Lift the panel beneath the linen rack","v_tally-entry"]]:[];
  function door(x,y,id){
    return `<g id="v_${id}"><path d="M${x-7} ${y-7}h118v255h-118Z" fill="#4d4334" stroke="#786448" stroke-width="3"/>
      <path d="M${x} ${y}h104v241h-104Z" fill="#171816"/><path d="M${x} ${y}l37 58v150l-37 33m104-241-29 57v151l29 33" fill="#2e2b24"/>
      <path d="M${x+37} ${y+208}h38l29 33h-104Z" fill="#443b2b"/></g>`;
  }
  function scene(hs){
    const s=read(),e=edition(),bench=here()===room;
    const exit=door(140,239,"tally-back");
    const other=bench?"":door(1033,238,"tally-forward");
    const shelf=bench?"":`<g id="v_tally-stock">
      <path d="M386 268h481v188H386Z" fill="#292622" stroke="#5d4933" stroke-width="12"/>
      <path d="M396 355h459m-459 68h459" stroke="#705437" stroke-width="7"/>
      <path d="M418 287h75v54h-75Zm291 4h108v52H709Z" fill="#6c6252" opacity=".7"/>
      ${s.carried?'<path d="M548 383h198" stroke="#a69c7f" stroke-dasharray="8 5" opacity=".8"/>':`<g transform="translate(543 387) scale(1.04)">${piece(e.stock,"stock")}</g>`}
      <title>${s.carried?"Empty shelf":"Mara’s half. "+tell(e.stock)}</title></g>`;
    const current=s.foil===null?null:reflected(e.foils[s.foil],s.turned);
    const station=bench?`<g>
      <path d="M353 233h573l45 281H310Z" fill="#493d2d" stroke="#272118" stroke-width="9"/>
      <path d="M353 238h573l21 198H334Z" fill="#796044" stroke="#a68c66" stroke-width="2"/>
      <path d="M350 257h565m-574 32h582m-586 31h589m-598 33h601m-606 36h615" stroke="#53422f" opacity=".75"/>
      <path d="M372 514v83m522-83v83" stroke="#433727" stroke-width="18"/>
      <path d="M401 333h472v89H401Z" fill="#3d3326" stroke="#b39262" stroke-width="3"/>
      <g transform="translate(425 375) scale(2.12 1)" data-tally-rail role="img"
         aria-label="${s.carried?"Mara’s half. "+tell(e.stock):"Mara’s half is missing."} ${current?"Loose half. "+tell(current):""}">
        ${s.carried?piece(e.stock,"stock"):""}${current?piece(current,"foil"):""}
      </g>
      <g id="v_tally-turn"><rect x="361" y="445" width="155" height="60" rx="6" fill="#594d38" stroke="#ab9165" stroke-width="3"/><path d="M469 470a15 15 0 1 0 3 16m9-17h-12v12" stroke="#d8c6a0" stroke-width="4" fill="none"/></g>
      <g id="v_tally-clamp"><path d="M752 444h140v59H752Z" fill="#746246" stroke="#b5975f" stroke-width="3"/><path d="M800 484v-27h42v27m-31 0h23" fill="none" stroke="#ecce96" stroke-width="4"/></g>
      <g id="v_tally-drawer"><path d="M516 499h236v75H516Z" fill="${s.fitted?"#261d13":"#5e4530"}" stroke="#a3845b" stroke-width="4"/>
      ${s.fitted&&!s.kept?'<path d="M556 531l116-9 15 30-125 10Z" fill="#ccba91" stroke="#a7875a" stroke-width="2"/>':''}
      <path d="M612 538q24-15 49 0" fill="none" stroke="#b8a276" stroke-width="6"/></g>
      ${e.foils.map((f,i)=>`<g id="v_tally-foil${i}" transform="translate(${377+i*182} 260)">
        <path d="M-9-11h158v53H-9Z" fill="#3d3226" stroke="#735d42"/>
        <g transform="scale(.68 .72)">${piece(reflected(f,f.turn),"foil")}</g>
        <title>${tell(reflected(f,f.turn))}</title></g>`).join("")}
    </g>`:"";
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-tally-room="${here()}" data-tally-fitted="${s.fitted}" data-tally-kept="${s.kept}">
      <defs><linearGradient id="tally-wall"><stop stop-color="#35312a"/><stop offset=".52" stop-color="#625340"/><stop offset="1" stop-color="#292822"/></linearGradient></defs>
      <g id="layer-back">
        <rect width="1280" height="720" fill="#31291e"/><path d="M117 93h1046v454H117Z" fill="url(#tally-wall)"/>
        <path d="M0 0l117 93v454L0 720ZM1280 0l-117 93v454l117 173Z" fill="#28241d"/>
        <path d="M117 547h1046l117 173H0Z" fill="#4a3c2e"/>
        <path d="M76 603h1128m-1171 57h1212M340 547l-120 173m314-173-42 173m242-173 44 173m129-173 153 173" stroke="#2c251e" stroke-width="3" opacity=".7"/>
        <path d="M130 197h1020m-1020 305h1020" stroke="#3b3025" stroke-width="7"/>
        <path d="M641 76v79m-31 10h62l-8-21h-45Z" fill="#9e8154" stroke="#463a2a" stroke-width="5"/>
      </g>
      <g id="layer-mid">${exit}${other}${shelf}${station}</g>
      <g id="layer-front">${bench?"":LandingMeasureRoom.entranceArt()}</g><g id="hotspots">
      ${bench?"":LandingMeasureRoom.entrySpots().map(spot=>hs(...spot)).join("")}
      ${hs("tally-back",128,232,128,256,bench?"Return to the split-tally shelf":"Return to the Linen Room","v_tally-back")}
      ${!bench?hs("tally-forward",1025,232,118,255,"Walk to the tally bench","v_tally-forward")+
        hs("tally-take",512,348,278,72,s.carried?"Inspect the empty shelf":"Take Mara’s tally","v_tally-stock"):
        e.foils.map((f,i)=>hs("tally-"+i,368+i*182,249,158,55,`Set half ${i+1} on the bench`,"v_tally-foil"+i)).join("")+
        hs("tally-turn",355,435,165,65,"Turn the loose half end for end","v_tally-turn")+
        hs("tally-clamp",751,433,148,64,"Press the halves together","v_tally-clamp")+
        hs("tally-drawer",525,513,221,62,"Check the tally drawer","v_tally-drawer")}
      </g></svg>`;
  }
  const objective=()=>owns(here())&&!read().kept
    ? read().fitted?"Check the loose drawer":read().carried?"Join the two halves so the cuts and dark grain meet":"Find Mara’s half on the shelf"
    :null;
  const journal=()=>read().kept?'<section class="investigation-journal"><h3>The Split Tally</h3><p>The matching halves place Mara and the linen delivery inside No. 17.</p></section>':"";
  const hints=["Pick up the long wooden half in the shelf room.","Compare the edge cuts and the dark knot with each loose half. Turn the loose one if the grain points away.","Press the halves together and check the drawer."];
  function hotspotLabel(r,id){
    if(r===store&&id==="tally-take"&&!read().carried)
      return "Take Mara’s split wooden tally. "+tell(edition().stock);
    if(r===room&&/^tally-[012]$/.test(id)){
      const i=Number(id.at(-1)),f=edition().foils[i];
      return `Set half ${i+1} on the bench. ${tell(reflected(f,f.turn))}`;
    }
    return null;
  }

  const actions={
    "tally-entry":()=>go(store),
    "tally-back":()=>go(here()===store?home:store),
    "tally-forward":()=>go(room),
    "tally-take":take,"tally-0":()=>change("select",0),"tally-1":()=>change("select",1),"tally-2":()=>change("select",2),
    "tally-turn":()=>change("turn"),"tally-clamp":()=>change("clamp"),"tally-drawer":()=>change("drawer"),
  };
  return {owns,linked,listed,objective,journal,hints,entryArt,entrySpots,scene,actions,hotspotLabel};
})();
