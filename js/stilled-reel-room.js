"use strict";
const StilledReelRoom=(()=>{
 const key="stilled-reel",origin="transomsill",booth="reelbooth",bay="reelbay",M=StilledReel;
 const owns=r=>r===booth||r===bay;
 const seed=()=>State.get().counts.code;
 const state=()=>M.normalize(State.flag(key),seed());
 const available=()=>State.flag("fullSurvey")===true&&TransomRoom.done()&&!State.get().ending;
 const done=()=>state().filed;
 const listed=()=>available()?[booth,bay]:[];
 const linked=(a,b)=>available()&&(a===booth&&(b===origin||b===bay)||b===booth&&(a===origin||a===bay));
 const art=()=>available()?'<g id="v_reel-enter">'+StilledReelArt.opening(295,306,131,194,"booth")+'</g>':"";
 const spot=hs=>available()?hs("reel-enter",287,300,146,205,"Follow the open recorder passage","v_reel-enter"):"";
 const receipt="The late reel reused the frame from before the porter moved the weight. Nell marked where it really landed. The watchers didn’t miss her return. Someone cut it out.";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Stilled Reel</h3><p>'+receipt+'</p></section>':"";
 function go(to){if(linked(State.get().room,to)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(to);}
 function act(id,value){
   const r=State.get().room;
   if(!available()||!owns(r)||Rooms.transitioning()||Popups.count())return;
   const s=state(),result=M.act(s,seed(),r,id,value);
   if(result==="ignored"||result==="filed")return;
   if(["tuned","changed","lifted","printed"].includes(result)){
     const focus=document.activeElement?.dataset?.hs;
     State.setFlag(key,s);Rooms.render();Game.refreshHUD();
     if(result==="changed"&&!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
       const lever=document.querySelector("[data-reel-lever]");
       const screen=document.querySelector("[data-reel-screen-contents]");
       lever?.animate?.([{translate:"0 "+(s.late?-67:67)+"px"},{translate:"0 0px"}],{duration:175,easing:"ease-out"});
       screen?.animate?.([{opacity:.78},{opacity:1}],{duration:190,easing:"ease-out"});
     }
     if(focus)document.querySelector('#hotspots [data-hs="'+focus+'"]')?.focus({preventScroll:true});
     if(result==="printed"){State.logEvent("survey","Kept the pressure print from the Stilled Reel");AudioM.discover();}
     else AudioM.woodCatch();
   }
   const feedback={lifted:"The strip keeps the weight’s pressure mark.", "no-strip":"The printer takes a pressure strip from the relay bay.",
     "both-frames":"Run this reel forward and back before printing.",mismatch:"The pressure mark doesn’t match an erased move.",
     printed:"The printer keeps the frame that was cut out."};
   if(feedback[result])RoomFeedback.show(feedback[result]);
 }
 function scene(hs){return StilledReelArt.scene(State.get().room,state(),M.edition(seed()),hs,Settings.get("quality"));}
 function mount(holder,r){
   if(r!==booth||!available())return;
   const s=state();
   if(!s.filed&&M.watch(s))State.setFlag(key,s);
   const marker=holder.querySelector("[data-reel-frame]");
   if(!marker)return;
   const p=document.createElement("p");p.className="office-gallery-state";p.textContent=marker.getAttribute("aria-label");
   p.id="stilled-reel-frame-description";
   p.setAttribute("aria-live","polite");
   marker.setAttribute("aria-hidden","true");
   for(const el of holder.querySelectorAll('[data-hs="reel-switch"], [data-hs^="reel-feed-"]'))el.setAttribute("aria-describedby",p.id);
   holder.querySelector("svg").after(p);
 }
 const actions={"reel-enter":()=>go(booth),"reel-home":()=>go(origin),"reel-bay":()=>go(bay),"reel-booth":()=>go(booth),
   "reel-switch":()=>act("switch"),"reel-print":()=>act("print"),
   ...Object.fromEntries(["feed","sample"].flatMap(id=>M.choices.map(n=>["reel-"+id+"-"+n,()=>act(id,n)])))};
 return {owns,available,done,listed,linked,art,spot,scene,mount,actions,journal};
})();
