"use strict";
const SpeakingTubeRoom=((D,A)=>{
 const here=()=>State.get().room,edition=()=>D.edition(State.get().counts.code);
 const ready=()=>State.flag("fullSurvey")===true&&(D.owns(here())||NarrowCargoRoom.listed().includes(D.parent));
 const linked=(a,b)=>D.linked(a,b,ready());
 const stated=()=>D.state(State.flag(D.key),edition());
 const available=()=>ready()?[D.room,D.end]:[];
 const active=()=>!Rooms.transitioning()&&!Popups.count();
 const g=()=>document.querySelector("#scene-holder > [data-speaking-tube]");
 let trace=null,timers=[];
 const lingering=()=>trace?.room===here()&&trace.run===State.get().counts.code?trace.signals:null;
 const preview=id=>()=>A.draw(id,stated(),edition(),Settings.get("quality"),()=>"",null,true);
 const scene=id=>hs=>A.draw(id,stated(),edition(),Settings.get("quality"),hs,!Rooms.transitioning()&&lingering()||null);
 function cancel(reset=false){
  for(const t of timers)clearTimeout(t);
  timers=[];AudioM.stopReply();
  if(reset)trace=null;
 }
 function go(r){if(linked(here(),r)&&active()){cancel(true);Rooms.goto(r);}}
 function draw(focus){
  Rooms.render();Game.refreshHUD();
  if(focus)g()?.querySelector('[data-hs="'+focus+'"]')?.focus({preventScroll:true});
 }
 function play(signals,focus){
  cancel(true);const room=here(),p={room,run:State.get().counts.code,signals:[null,null]};trace=p;
  const show=(i,delay)=>{
   const t=setTimeout(()=>{
    if(Rooms.transitioning()||here()!==room||p!==trace)return;
    p.signals[i]=signals[i];
    if(!A.paintReed(g(),i,signals[i]))draw(focus);
   },delay);
   timers.push(t);
  };
  AudioM.pipeReflections(signals);
  for(const [i,p] of signals.entries())show(i,i*790+p.after);
 }
 const hints=[
  "The room beyond the pipes is the witness end. Tap both lines and look for the loose bell.",
  "Length changes how long the reeds wait. A capped pipe pushes the reed up. An open end pulls it down.",
  "Seat the loose cone, set both cocks, then press the send handle to bring the carrier home."
 ];
 const objective=()=>D.owns(here())&&!stated().kept?"Recover the order caught in the pipes":null;
 const journal=()=>stated().kept?'<section class="investigation-journal"><h3>The Speaking Tube</h3><p>The luggage was sent upstairs after the families were told to leave it in the cellar.</p></section>':"";
 function use(name){
  const room=here();
  if(!active()||!D.owns(room)||(room===D.end)!==(["local","take"].includes(name)))return;
  const e=edition(),s=stated(),result=D.act(s,e,name);
  if(!result)return;
  const focus=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
  if(result==="diffuse"){RoomFeedback.show("The sound spills out. It needs the brass cone.");AudioM.close();return;}
  cancel(true);
  if(result!=="reference"&&result!=="test")State.setFlag(D.key,s);
  draw(focus);
  if(result==="reference"||result==="test"||result==="release"){
   play(result==="reference"?D.signals(e.reference):D.read(s,e),focus);
   if(result==="release"){
    RoomFeedback.show("The carrier came back.");
    AudioM.woodCatch();
   }
  } else if(result==="lift")AudioM.pickup();
  else if(result==="turn"||result==="seated")AudioM.woodCatch();
  else if(result==="kept"){
   AudioM.pickup();State.logEvent("survey","Recovered the speaking tube’s dispatch order");
   Puzzles.paperPopup("THE THIRD LANDING",'<p>Tell the families the trunks are downstairs. Move every case up to the third landing after the watch changes.</p><p><em>No signature</em></p>');
  }
 }
 const actions={"st-entry":()=>go(D.room),"st-back":()=>go(here()===D.room?D.parent:D.room),"st-end":()=>go(D.end),
  ...Object.fromEntries(["first","second","cone","send","order","local","take"].map(t=>["st-"+t,()=>use(t)]))};
 return Object.freeze({owns:D.owns,linked,ready,listed:available,scene,preview,actions,objective,hints,journal,cancel});
})(SpeakingTube,SpeakingTubeArt);
