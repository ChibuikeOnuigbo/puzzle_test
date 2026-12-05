/* Main-campaign room exchange. Saved phases reconstitute the same checked graph. */
const FoldStair = (() => {
  const tray="trackreceive", court="foldcourt", relay="foldrelay", lobby="foldlobby", stair="foldstair";
  const room=()=>State.get().room, inRoom=id=>room()===id;
  const get=key=>State.flag("fold-stair-"+key), set=(key,value=true)=>State.setFlag("fold-stair-"+key,value);
  const available=()=>State.flag("foldStairRequired")===true && State.flag("fullSurvey")===true
    && BlankTrack.done() && State.flag("signalReturnComplete")===true;
  const done=()=>get("filed")===true;
  const owns=id=>[court,relay,lobby,stair].includes(id);
  const active=()=>available()&&owns(room());
  const pending=()=>available()&&!done()&&!State.flag("finalOpen");
  const names=["Ring","Ridge","Split"];
  const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  const glyph=(n,x,y,s=1)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="'+[
    "M10 0a10 10 0 1 1-20 0 10 10 0 1 1 20 0","M-11 8 0-10l11 18","M-12-10 0-1l12-9M0-1v11",
  ][n]+'" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/>';
  function edition(code=State.get().counts.code){
    const seed=Math.max(0,Math.trunc(Number(code))||0);
    const rotate=Math.floor(seed/6)%3;
    const right=(seed%3+Math.floor(seed/18))%3;
    const strips=permutations[seed%6].map((_,i,a)=>a.map((_,j)=>a[(i+j+rotate)%3]));
    // Two alternatives share a middle mark or end mark with a plausible wrong read.
    if(seed%2===0) strips[(right+1)%3]=[...strips[right]].reverse();
    return {right,strips,underside:[...strips[right]].reverse()};
  }
  const edge=(id,from,to)=>({id,from,to});
  const fixed=[edge("tray",tray,court),edge("relay",court,relay)];
  const stale=[edge("paper-face",court,lobby),edge("paper-back",relay,lobby)];
  const proof=edge("return-stair",court,stair);
  const mode=()=>["shut","open"].includes(get("phase"))?get("phase"):"paper";
  function graph(phase, from=court){
    const director=new HouseDirector({rooms:[tray,court,relay,lobby,stair],edges:[...fixed,...stale],
      start:tray,exit:tray,critical:[{id:"fork",room:court},{id:"shoe",room:relay}]});
    if(phase==="paper")return director;
    const protectedRoom=from===stair?[relay,stair]:[relay];
    const shifted=director.tryShift({remove:stale.map(link=>link.id),deleteRooms:[lobby],
      add:phase==="open"?[proof]:[],trigger:"chime"},
      {playerRoom:from,solved:[],preservedRooms:protectedRoom});
    return shifted.ok?director:null;
  }
  function linked(from,to){
    if(!available())return false;
    const live=graph(mode(),from);
    return !!live && [...live.edges.values()].some(e=>
      (e.from===from&&e.to===to)||(e.from===to&&e.to===from));
  }
  function travel(to){
    if(linked(room(),to)) Rooms.goto(to);
  }
  const redraw=()=>{Rooms.render();Game.refreshHUD();};
  const hints=[
    "Take the spring fork from the Court and the wax foot from the Relay Cell.",
    "The Relay Cell shows the real stair from underneath. Reverse the sequence for the view from the Court.",
    "Fit the wax foot to the fork, then use the matching jamb. If the paper lobby drops, duck behind the Relay Cell baffle to wind its counterweight back.",
  ];
  const story="The house kept a paper lobby on the tenants’ route. Mara’s original puts their worn stair back. On the real banister, someone cut eleven notches waiting to be counted.";
  function objective(){
    if(!pending())return null;
    if(!active())return "Find the Fold Court passage in the Cold Tray, below the Projection Booth";
    if(mode()==="shut")return "Pull the hidden counterweight behind the Relay Cell baffle";
    if(mode()==="open")return "Follow the restored tenants’ stair and inspect the banister";
    return "Compare the threshold marks with the imprint underneath the stair";
  }
  const journal=()=>done()?'<section class="investigation-journal"><h3>The Folded Stair</h3><p>'+story+'</p></section>':"";
  function panel(title, bodyHTML, buttons=[]){
    Dialogue.clear();
    const guide=Game.puzzleGuide({title:"The Folded Stair",hints});
    return Popups.open({title,bodyHTML,className:"work-panel",...guide,buttons:[...guide.buttons,...buttons]});
  }
  function gate(){panel("THE SEALED DOOR","<p>The return print puts a stair where the house filed a lobby. Find the Fold Court in the Cold Tray.</p>");}
  function take(key,from){
    if(!active()||!inRoom(from)||get(key))return;
    set(key);AudioM.pickup();redraw();
    Dialogue.say(key==="fork"?"Spring fork. Its split end needs a foot.":"A wax foot, worn where it touched the sill.");
  }
  function record(key,from,title,line,row){
    if(!active()||!inRoom(from))return;
    set(key);
    const caption=row.map(n=>names[n]).join(" · ");
    panel(title,`<p>${line}</p><div class="work-illustration"><svg viewBox="0 0 330 84" role="img" aria-label="${caption}" data-fold-under="${row.join("")}">
      <path d="M6 9h318v66H6Z" fill="#9f8362" stroke="#49392c" stroke-width="4"/>
      <g color="#382b25">${row.map((n,i)=>glyph(n,68+i*96,43,1.32)).join("")}</g></svg></div>
      <details><summary>Read the marks</summary><p>${caption}</p></details>`);
  }
  function inspectJamb(i){
    if(!active()||!inRoom(court)||mode()!=="paper")return;
    const {right,strips}=edition();
    if(!get("fork")||!get("shoe")||!get("under")) {
      Dialogue.say("The jamb takes a fork and a wax foot. Look for the imprint below the stair.");
      return;
    }
    if(!get("fitted")){
      panel("THE SOUNDING FOOT",`<div class="work-illustration"><svg viewBox="0 0 310 100" role="img" aria-label="A split spring fork over a notched wax foot">
        <path d="M26 45h136l17-17h41m-58 17 17 17h40" fill="none" stroke="#c39b6d" stroke-width="10" stroke-linecap="round"/>
        <path d="M240 24q28-9 48 14l-5 26-36 13-19-12 8-18-10-18Z" fill="#9a7658" stroke="#554437" stroke-width="4"/>
        <path d="m254 26-4 20 13 14" fill="none" stroke="#caab7b" stroke-width="4"/></svg></div>`,
        [{label:"Fit the wax foot to the fork",cls:"primary",onClick(){
        if(!inRoom(court)||mode()!=="paper")return;
        set("fitted"); AudioM.woodCatch();redraw();
      }}]);
      return;
    }
    panel("THE JAMB",`<p>${strips[i].map(n=>names[n]).join(" · ")}</p>`,
      [{label:"Sound this jamb",cls:"primary",onClick(){
        if(!inRoom(court)||mode()!=="paper"||!get("fitted"))return;
        const next=i===right?"open":"shut";
        if(!graph(next,court)) return;
        set("phase",next);
        RoomArt.trigger("court-fold-change");
        if(next==="open"){AudioM.woodCatch();redraw();}
        else{AudioM.dread();redraw();Dialogue.say("The lobby folds in. Get behind the baffle in the Relay Cell.");}
      }}]);
  }
  function reset(){
    if(!active()||!inRoom(relay)||mode()!=="shut")return;
    panel("BEHIND THE BAFFLE","<p>Fingers feel along the other side. The counterweight is within reach.</p>",
      [{label:"Pull the counterweight",cls:"primary",onClick(){
        if(!inRoom(relay)||mode()!=="shut")return;
        if(!graph("paper",relay).reachable(relay,[]).has(tray))return;
        set("phase","paper");RoomArt.trigger("relay-fold-rewind");AudioM.woodCatch();redraw();
      }}]);
  }
  function file(){
    if(!active()||!inRoom(stair)||mode()!=="open")return;
    if(!done()){
      set("filed");State.setCheckpoint("The original recovers the tenants’ stair. Eleven notches score the real banister.");AudioM.discover();redraw();
    }
    panel("THE TENANTS’ STAIR",`<p>${story}</p>`);
  }
  const decisions=Object.fromEntries([0,1,2].map(i=>["fold-jamb-"+i,()=>inspectJamb(i)]));
  const courtActions={...decisions,"fold-tray":()=>travel(tray),"fold-relay":()=>travel(relay),
    "fold-face":()=>travel(lobby),"fold-stair":()=>travel(stair),"fold-fork":()=>take("fork",court)};
  const relayActions={"fold-court":()=>travel(court),"fold-back":()=>travel(lobby),"fold-shoe":()=>take("shoe",relay),
    "fold-hide":reset,"fold-under":()=>record("under",relay,"BELOW THE STAIR","Read left to right from the underside. The Court faces it from above.",edition().underside)};
  const lobbyActions={"fold-court":()=>travel(court),"fold-relay":()=>travel(relay),"fold-wall":()=>{
    if(!active()||!inRoom(lobby))return;
    panel("THE PAPER LOBBY","<p>The lamp casts its shadow toward the flame. The draught stops at the painted sill.</p>");
  }};
  const stairActions={"fold-court":()=>travel(court),"fold-banister":file};
  return { available,done,active,owns,pending,mode,linked,hints,journal,objective,gate,glyph,edition,get,names,
    enter:()=>{if(inRoom(tray)&&available())travel(court);}, courtActions,relayActions,lobbyActions,stairActions };
})();
