/* The Warm Copy. The clue lives in a working draft circuit, not a number lock. */
"use strict";
const WarmRoom=(()=>{
  const M=WarmCopy,A=WarmCopyArt;
  const here=()=>State.get().room,seed=()=>State.get().counts.code;
  const state=()=>M.normalize(State.flag(M.key));
  const flow=()=>M.draft(state(),seed());
  const available=()=>Survey.enabled()&&!State.get().ending&&State.flag("annexProof")===true&&State.flag("signalRunComplete")===true;
  const linked=(from,to)=>M.linked(from,to,available()||M.owns(here()),state(),seed());
  const listed=()=>available()||M.owns(here())?[M.hall,M.yard,M.room,...(flow().cleared||here()===M.niche||state().witness?[M.niche]:[])]:[];
  const ready=()=>!Rooms.transitioning()&&!Popups.count();
  const reduce=()=>Settings.get("reducedMotion");
  const entries=()=>available()?[["warm-entry",A.hatch.x,A.hatch.y,A.hatch.width,A.hatch.height,"Pass through the low workroom opening"]]:[];
  const entry=()=>available()?A.entry():"";
  const open=(id)=>{if(ready()&&linked(here(),id))Rooms.goto(id);};
  const still="The smoke runs back beneath the flap. The canvas is across the floor channel.";
  function update(verb) {
    const place=here();
    if(!ready()||!M.owns(place))return;
    const before=state(), after=M.step(before,seed(),place,verb);
    if(JSON.stringify(before)!==JSON.stringify(after)){
      const anchor=document.activeElement?.dataset?.hs;
      State.setFlag(M.key,after);
      if(verb==="witness")AudioM.discover(); else AudioM.woodCatch();
      Rooms.render();Game.refreshHUD();
      if(anchor)document.querySelector('#scene-holder [data-hs="'+anchor+'"]')?.focus({preventScroll:true});
      const f=M.draft(after,seed());
      if(verb==="intake"){
        RoomFeedback.show(f.wind===2?"The rag pulls toward the workroom.":f.wind===1?"The rag lifts toward the roof.":"The rag goes slack.");
      }else if(f.cleared&&!M.draft(before,seed()).cleared){
        RoomFeedback.show("The soot draws away from the low opening.");
      }else if(f.backwash)RoomFeedback.show(still);
    }
    if(verb==="witness"&&place===M.niche&&after.witness)Puzzles.paperPopup("BETWEEN THE CLOTHS", "<p><b>Etta and Mara</b></p><p>Put the cloths here when they're dry. Leave one damp on the rail if you're not coming round. It will tell me not to wait up.</p><p><i>The warm room on the office reel has the same rail. Both cloths are missing.</i></p>");
  }
  const actions={
    "warm-entry":()=>open(M.hall),
    "warm-to-vault":()=>open(M.home),
    "warm-to-hall":()=>open(M.hall),
    "warm-to-yard":()=>open(M.yard),
    "warm-to-room":()=>open(M.room),
    "warm-to-recess":()=>{if(flow().cleared)open(M.niche);else if(ready())RoomFeedback.show("Black soot hangs in the opening. The floor channel draws nothing.");},
    "warm-intake":()=>update("intake"),
    "warm-screen":()=>update("screen"),
    "warm-relief":()=>update("relief"),
    "warm-witness":()=>update("witness"),
    "warm-debris":()=>{
      if(here()!==M.room||!ready())return;
      if(!State.flag("warm-debris-lifted")){
        State.setFlag("warm-debris-lifted");Rooms.render();Game.refreshHUD();
        RoomFeedback.show("The coarse cloth peels up. I wish that were rust.");
      }else RoomFeedback.show("It's dry at the edges. The middle is still tacky.");
    },
    "warm-ward":()=>{if(ready()&&here()===M.hall&&CampaignWing.canWard())CampaignWing.openWard();},
    "warm-etta-rail":()=>{if(ready()&&here()===M.niche&&state().witness)CampaignWing.openDream();},
  };
  const journal=()=>state().witness?'<section class="investigation-journal"><h3>The Warm Copy</h3><p>Etta and Mara shared a rail for their cloths. The survey kept the rail and the warmth, but left their belongings out of the frame.</p></section>':"";
  const objective=()=>M.owns(here())&&!state().witness?(flow().cleared?"Follow the cleared low opening":"Find where the air actually goes"):"";
  const hints=[
    "The rag at the yard intake shows where each setting sends air. Watch its direction, not just how far the plate opens.",
    "You can also roll the canvas off the floor channel. Its old parking space is rubbed into the floor. Open the high flap when the channel is clear.",
    "When soot withdraws from the low square opening, cross into the warming recess.",
  ];
  return {available,owns:M.owns,linked,listed,entries,entry,actions,journal,objective,hints,
    vestibule:hs=>A.vestibule(hs,CampaignWing.canWard()),yard:hs=>A.yard(hs,state(),flow(),reduce()),workroom:hs=>A.workroom(hs,state(),flow(),M.arrangement(seed()),reduce(),State.flag("warm-debris-lifted")),
    recess:hs=>A.recess(hs,state())};
})();
