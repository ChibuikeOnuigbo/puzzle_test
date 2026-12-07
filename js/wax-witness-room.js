"use strict";
const WaxWitnessRoom=((D,A)=>{
 const here=()=>State.get().room,own=r=>r===D.room,open=()=>State.flag("fullSurvey")===true,
  source=()=>open()&&State.flag(WaitingPlatform.key)?.kept===true;
 const seed=()=>D.edition(State.get().counts.code),state=()=>D.safe(State.flag(D.key),source());
 const active=()=>!Rooms.transitioning()&&!Popups.count();
 const linked=(a,b)=>D.link(a,b,open());
 const scene=hs=>A.draw(Settings.get("quality"),state(),seed(),source(),hs);
 const preview=()=>A.draw(Settings.get("quality"),state(),seed(),source(),()=>"",true);
 const point=(hs,preview)=>!preview&&open()?hs("wx-entry",...A.entry,"Enter the cylinder room","v_wx-entry"):"";
 const door=preview=>open()?A.entryDoor(preview):"";
 const objective=()=>own(here())&&source()&&!state().finished?"Separate the passenger’s voice from the copy":null;
 const hints=["Mount the wax on the steel mandrel; the spacing between the lines is the feed spacing.",
  "The wide cut takes the broad stylus. The thin line needs the fine one. A good winding prints the clean tracing.",
  "Line up the two starting scratches. Find the mark in the brown copy that doesn’t exist in the original below it."];
 const journal=()=>state().finished?'<section class="investigation-journal"><h3>The Uncut Recording</h3><p>The original was a woman calling Mara by name. The clerk filled the dead air with a false reply to keep Mara on the platform. The passenger never answered for her.</p></section>':"";
 const outcomes={absent:"The original cylinder is still downstairs.",empty:"Nothing on the mandrel.",walks:"The needle walks across the grooves.",brush:"It brushes the groove instead of sitting in it.",real:"That sound is in the original too."};
 let previous=null;
 function mount(room){
  if(previous===D.room&&room!==D.room)AudioM.waxStop();
  previous=room;
 }
 function move(to){if(active()&&linked(here(),to))Rooms.goto(to);}
 function act(id,i){
  if(!active()||!own(here()))return;
  const s=state(),e=seed(),answer=D.use(s,e,id,i,source());
  if(!answer)return;
  const focus=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
  if(outcomes[answer])RoomFeedback.show(outcomes[answer]);else{
   State.setFlag(D.key,s);RoomFeedback.clear();
   if(!Rooms.redrawParts(here(),["wx-live","hotspots"],scene))Rooms.render();
   Game.refreshHUD();
   if(focus&&answer!=="kept")document.querySelector('#scene-holder>svg>#hotspots [data-hs="'+focus+'"]')?.focus({preventScroll:true});
  }
  const quiet=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(id==="play"&&(answer==="clean"||answer==="walks"||answer==="brush")){
   const crank=document.querySelector("#scene-holder>svg .wx-crank");
   if(!quiet)crank?.animate?.([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:560,iterations:2});
   AudioM.waxRun(answer==="clean"?e.pattern:[],answer);
  }else AudioM.woodCatch();
  if(answer==="kept"){
   AudioM.waxStop();AudioM.discover();
   State.logEvent("survey","Separated the original wax recording from the extra answer on the clerk’s copy");
   Puzzles.paperPopup("THE UNCUT RECORDING",'<p>Mara. If you can hear this, the man at the desk copied a reply into the silence. I never told him you had to stay. Come up when you’re ready.</p><p><em>Etta</em></p>');
  }
 }
 const actions={"wx-entry":()=>move(D.room),"wx-back":()=>move(D.parent),"wx-thread":()=>act("thread"),
  "wx-tip":()=>act("tip"),"wx-play":()=>act("play"),
  ...Object.fromEntries(D.steps.map((_,i)=>["wx-gear-"+i,()=>act("gear",i)])),
  ...Object.fromEntries(Array.from({length:D.N},(_,i)=>["wx-cut-"+i,()=>act("cut",i)]))};
 return Object.freeze({own,linked,scene,preview,point,door,objective,hints,journal,actions,mount});
})(WaxWitness,WaxWitnessArt);
