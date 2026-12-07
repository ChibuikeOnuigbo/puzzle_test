"use strict";
const PaintedStreetRoom=((D,A)=>{
 const own=r=>r===D.room,here=()=>State.get().room,on=()=>State.flag("fullSurvey")===true;
 const link=(a,b)=>D.linked(a,b,on());
 const edition=()=>D.edition(State.get().counts.code),get=()=>D.normalized(State.flag(D.key));
 const objective=()=>own(here())&&!get().kept?"Find the street the print couldn't copy":null;
 const hints=["Move the brass viewer all the way left, then all the way right.",
  "Compare the wide picket and the arch behind it. On a flat print, they stay lined up even if the print slides.",
  "Pull the latch below the opening where the picket crosses in front of the arch."];
 const journal=()=>get().kept?'<section class="investigation-journal"><h3>Outside the Painted Street</h3><p>Etta found Mara’s route out. The clerk had hung two prints of the street behind iron frames. The only view with real depth proves the street was still there. Her note tells Mara to take the outside lane, not the clerk’s false station.</p></section>':"";
 const ready=()=>!Rooms.transitioning()&&!Popups.count();
 const scene=hs=>A.draw(Settings.get("quality"),get(),edition(),hs);
 const preview=()=>A.draw(Settings.get("quality"),get(),edition(),()=>"",true);
 const entry=preview=>on()?A.door("entry",D.room,preview):"";
 const anchor=(hs,preview)=>on()&&!preview?hs("ps-entry",...A.doors.entry,"Enter the street viewer room","v_ps-entry"):"";
 function go(r){if(ready()&&link(here(),r))Rooms.goto(r);}
 function act(type,n){
  if(!own(here())||!ready())return;
  const s=get(),was=s.stop,ed=edition(),result=D.act(s,ed,type,n);
  if(!result)return;
  if(result==="check"){RoomFeedback.show("The other end of the rail is untested.");return;}
  if(result==="flat"){RoomFeedback.show("The picket and the arch are painted on one sheet.");AudioM.woodCatch();return;}
  const focus=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
  State.setFlag(D.key,s);RoomFeedback.clear();
  if(!Rooms.redrawParts(here(),["ps-live","hotspots"],scene))Rooms.render();
  Game.refreshHUD();
  if(result==="moved"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
   const root=document.querySelector("#scene-holder>svg[data-painted-street]");
   const slide=(node,dx)=>node?.animate?.([{transform:"translateX("+dx+"px)"},{transform:"translateX(0)"}],
    {duration:280,easing:"cubic-bezier(.2,.72,.42,1)"});
   root?.querySelectorAll("[data-ps-window]").forEach((node,i)=>{
    const old=D.project(ed,i,was),now=D.project(ed,i,s.stop);
    slide(node.querySelector("[data-ps-near]"),old.bar-now.bar);
    slide(node.querySelector("[data-ps-far]"),old.entry-now.entry);
   });
   slide(root?.querySelector("#v_ps-handle"),(was-s.stop)*200);
  }
  if(focus&&result!=="kept")document.querySelector('#scene-holder>svg>#hotspots [data-hs="'+focus+'"]')?.focus({preventScroll:true});
  if(result==="kept"){
   AudioM.discover();State.logEvent("survey","Found the real street behind two painted views");
   RoomFeedback.show("Etta's note is tucked behind the latch. The street was never gone.");
  }else AudioM.woodCatch();
 }
 const actions={"ps-entry":()=>go(D.room),"ps-back":()=>go(D.parent),
  ...Object.fromEntries(D.detents.map((v,i)=>["ps-drift-"+i,()=>act("move",v)])),
  ...Object.fromEntries(D.locations.map((_,i)=>["ps-test-"+i,()=>act("test",i)]))};
 return Object.freeze({own,linked:link,scene,preview,entry,anchor,objective,hints,journal,actions});
})(PaintedStreet,PaintedStreetArt);
