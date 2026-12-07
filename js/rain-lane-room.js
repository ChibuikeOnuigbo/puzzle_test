"use strict";
const RainLaneRoom=((D,A)=>{
 const own=r=>r===D.room,here=()=>State.get().room,enabled=()=>State.flag("fullSurvey")===true;
 const linked=(a,b)=>D.linked(a,b,enabled()),state=()=>D.restore(State.flag(D.key),State.get().counts.code);
 const ready=()=>!Rooms.transitioning()&&!Popups.count();
 const steady=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
 const scene=hs=>A.draw(Settings.get("quality"),state(),hs,false,steady());
 const preview=()=>A.draw(Settings.get("quality"),state(),()=>"",true);
 const entry=preview=>enabled()?A.door("entry",D.room,preview):"";
 const anchor=(hs,preview)=>!preview&&enabled()?hs("rl-entry",...A.doors.entry,"Enter the lane under the rain","v_rl-entry"):"";
 const objective=()=>own(here())&&!state().kept?"Recover Etta’s letter from the outside lane":null;
 const hints=["The loose grates ring when you step on them. Look for the lane under the rushing water.",
  "Turn the downspout from the awning if you want the water on the other side. Cross underneath it to hide your footsteps.",
  "If the listener turns, step back. The recess holds the letter and the awning stays open."];
 const journal=()=>state().kept?'<section class="investigation-journal"><h3>The Lane Under Rain</h3><p>Etta did not destroy Mara’s address. She hid the original outside the clerk’s station, where rain drowned out both sets of footsteps. The slip marks the wall recess they used as their meeting point.</p></section>':"";
 const lines={heard:"The grate rings. Something turns toward you.",caught:"It reaches the dry lane. You’re back under the awning.",kept:"Etta’s slip is dry under the flap."};
 function go(to){if(linked(here(),to)&&ready())Rooms.goto(to);}
 function reward(){AudioM.discover();State.logEvent("survey","Recovered Etta’s outside delivery slip from the rain lane");}
 function save(s){State.setFlag(D.key,s);}
 function walk(){
  if(!own(here())||!ready())return;
  RainLaneNative.open(state(),save,reward,(exit,lost)=>{
   if(exit&&ready()){go(D.parent);return;}
   if(!Rooms.redrawParts(here(),["rl-shadow","rl-live","hotspots"],scene))Rooms.render();
   Game.refreshHUD();
   if(lost)RoomFeedback.show("You can still follow the rain in room view.");
  });
 }
 function act(verb,n){
  if(!own(here())||!ready())return;
  const s=state(),previous=s.at,result=D.act(s,verb,n);
  if(!result)return;
  const node=document.querySelector('#scene-holder>svg [data-rl-pawn]'),focus=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
  const old=node?.getBoundingClientRect();
  State.setFlag(D.key,s);RoomFeedback.clear();
  if(!Rooms.redrawParts(here(),["rl-shadow","rl-live","hotspots"],scene))Rooms.render();
  Game.refreshHUD();
  if(old&&previous!==s.at&&result!=="caught"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
   const next=document.querySelector('#scene-holder>svg [data-rl-pawn]');
   if(next){
    const box=next.getBoundingClientRect(),stage=next.ownerSVGElement.getBoundingClientRect();
    next.animate?.([{transform:"translate("+((old.left-box.left)*1280/stage.width)+"px,"+((old.top-box.top)*720/stage.height)+"px)"},{transform:"translate(0px,0px)"}],
     {duration:220,easing:"ease-out"});
   }
  }
  if(result==="heard"&&!steady())document.querySelector("#scene-holder>svg [data-rl-watcher-motion]")?.animate?.(
   [{transform:"translate("+(s.at===1?"37":"-37")+"px,-16px)",opacity:.65},{transform:"translate(0px,0px)",opacity:1}],
   {duration:250,easing:"ease-out"});
  if(focus){
   const available=s.at===5&&!s.kept?"rl-letter":s.at===0?"rl-spout":D.adjacent[s.at]?.includes(previous)?"rl-step-"+previous:"rl-back";
   document.querySelector('#scene-holder>svg>#hotspots [data-hs="'+(verb==="spout"?focus:available)+'"]')?.focus({preventScroll:true});
  }
  if(lines[result])RoomFeedback.show(lines[result]);
  if(result==="kept")reward();
  else if(result==="heard"||result==="caught")AudioM.laneStep(result==="heard"?"grate":"caught");
  else AudioM.laneStep(result==="masked"?"rain":"stone");
 }
 const actions={"rl-entry":()=>go(D.room),"rl-back":()=>go(D.parent),"rl-world":walk,"rl-spout":()=>act("spout"),"rl-letter":()=>act("take"),
  ...Object.fromEntries(D.labels.map((_,i)=>["rl-step-"+i,()=>act("step",i)]))};
 return Object.freeze({own,linked,scene,preview,entry,anchor,objective,hints,journal,actions});
})(RainLane,RainLaneArt);
