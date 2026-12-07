"use strict";
const ShutWindRoom=(()=>{
  const K=ShutWind,A=ShutWindArt,key="shut-wind";
  let rotatingUntil=0;
  const here=()=>State.get().room;
  const available=()=>NeighbourRoom.available()&&!ReturnDelivery.active();
  const linked=(from,to)=>K.linked(from,to,from===K.home&&available());
  const listed=()=>available()||K.owns(here())?K.rooms:[];
  const edition=()=>K.edition(State.get().counts.code);
  const state=()=>K.restore(State.flag(key),edition());
  const walkAllowed=()=>here()===K.hub&&(available()||K.owns(here()));
  const walkPosition=()=>State.flag("shut-wind-native-pose");
  const walkSave=(s,p)=>State.setFlags({[key]:K.restore(s,edition()),"shut-wind-native-pose":p});
  const walkFiled=()=>{State.logEvent("survey","Kept Mara’s witness strip from the turning vestibule");AudioM.discover();};
  const entry={x:1031,y:158,width:104,height:269};
  const entryArt=()=>available()?'<g data-wall-frame="1021,148,124,279">'+
    RoomArt.threshold("sw-entry",entry,{leaf:false,arch:false,stone:"#6a6050",receiving:K.hub})+"</g>":"";
  const entrySpot=hs=>available()?RoomArt.doorHit(hs,"sw-entry",entry,"Follow the open arch into the turning vestibule"):"";
  const objective=()=>K.owns(here())&&!state().filed?"Find where the living draft goes":null;
  const hints=[
    "The rainy intake and dry receiving lip have different stamp shapes. Look in the two adjoining rooms.",
    "Turn the brass pointer toward the rainy stamp. The small middle grip reverses the elbow toward the other neighbor.",
    "Use the side steps. If the cloth draws inward at the slit, take the strip it has uncovered."
  ];
  const journal=()=>state().filed?'<section class="investigation-journal"><h3>The Shut Wind</h3><p>The office’s tracing shows a straight route. Mara’s strip caught the living draft after it turned. Only the copy went straight.</p></section>':"";
  const notes={
    bent:"The cloth bends in. There’s a strip underneath it.",
    partial:"The cloth pushes back out. The small elbow is facing the wrong way.",
    quiet:"No draft through the slit.",
    more:"I should follow the draft at both ends before I take the strip.",
    filed:"The draft turned. The office drew it straight."
  };
  function go(to){
    const from=here(),s=state(),d=edition();
    if(Rooms.transitioning()||Popups.count()||!linked(from,to)||(to===K.pocket&&performance.now()<rotatingUntil))return;
    if(!K.visit(s,d,from,to,available()))return;
    // Keep the recorded observations as a person changes room. Leaving
    // through the ordinary passage can never depend on the puzzle state.
    if(K.owns(to))State.setFlag(key,s);
    Rooms.goto(to,undefined,undefined,()=>{
      if(to===K.pocket&&!s.filed)RoomFeedback.show(s.bent?notes.bent:K.sameFlow(s,d)?notes.more:
        K.intensity(s,d)==="returning"?notes.partial:notes.quiet);
    });
  }
  function act(action){
    if(Rooms.transitioning()||Popups.count()||performance.now()<rotatingUntil)return;
    const d=edition(),was=state(),s={...was},out=K.act(s,d,here(),action);
    if(out==="ignore")return;
    State.setFlag(key,s);
    if(out==="filed")walkFiled();
    else AudioM.woodCatch();
    Rooms.render();Game.refreshHUD();
    if(out==="turned"){
      const dir=action==="turn-left"?-1:1,svg=document.querySelector("#scene-holder > svg");
      if(A.articulate(svg,was.pose,s.pose,dir,s.lip,Settings.get("quality")))rotatingUntil=performance.now()+390;
    }
    if(out==="filed")RoomFeedback.show(notes.filed);
  }
  const actions={"sw-entry":()=>go(K.hub),"sw-out":()=>go(K.home),"sw-back":()=>go(K.hub),
    "sw-wet":()=>go(K.wet),"sw-dry":()=>go(K.dry),"sw-pocket":()=>go(K.pocket),
    "sw-turn-left":()=>act("turn-left"),"sw-turn-right":()=>act("turn-right"),"sw-lip":()=>act("lip"),"sw-file":()=>act("file"),
    "sw-native":()=>ShutWindNative.open()};
  return {available,linked,owns:K.owns,listed,objective,hints,journal,entryArt,entrySpot,actions,walkAllowed,walkPosition,walkSave,walkFiled,
    walkEdition:edition,walkState:state,walkTo:go,
    scene:hs=>A.scene(here(),state(),edition(),hs,Settings.get("quality")),
    preview:room=>A.scene(room,K.fresh(),edition(),()=>"",Settings.get("quality"),true)};
})();
