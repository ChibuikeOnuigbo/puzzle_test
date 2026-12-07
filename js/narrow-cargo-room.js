"use strict";
const NarrowCargoRoom=((W,A)=>{
 const here=()=>State.get().room,edition=()=>W.edition(State.get().counts.code),owns=W.owns;
 const available=()=>State.flag("fullSurvey")===true&&(owns(here())||SecondHeadcountRoom.listed().includes(W.parent));
 const linked=(a,b)=>W.linked(a,b,available()),listed=()=>available()?[W.room,W.bay]:[];
 const entry=hs=>available()?hs("nc-entry",1181,508,78,96,"Turn toward the luggage loading floor"):"";
 const state=e=>W.state(State.flag(W.key),e),actual=()=>!Rooms.transitioning()&&!Popups.count();
 const go=r=>{if(linked(here(),r)&&actual())Rooms.goto(r);};
 const scene=id=>hs=>{const e=edition();return A.render(id,state(e),e,Settings.get("quality"),hs);};
 const preview=id=>()=>{const e=edition();return A.render(id,state(e),e,Settings.get("quality"),()=>"",true);};
 const objective=()=>owns(here())&&!state(edition()).filed?"Bring Etta’s trunk to the receiving bench":null;
 const hints=[
  "The luggage doesn’t fit across the first opening. The wear on the floor shows where the trolley can turn.",
  "Pull it onto the first turning circle, rotate it there, then move it straight through the narrow gap.",
  "The second marked bay lets you turn toward the side opening. Bring the trunk onto the last plate and walk over to the bench."
 ];
 const journal=()=>state(edition()).filed?'<section class="investigation-journal"><h3>The Narrow Cargo</h3><p>The house had filed arriving luggage as people. Etta kept the photograph of the trunks they had sent downstairs.</p></section>':"";
 const cue={stuck:"It catches on the stone. There’s room to turn on the scraped patch.",short:"My trunk is still on the loading floor.",delivered:"It’s close enough for me to reach the lid."};
 let anim=0;
 function settle(before,after,kind,e){
  if(anim)cancelAnimationFrame(anim);
  const root=document.querySelector("#scene-holder > [data-narrow-cargo=cargobay]");
  if(!root||Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches){
    anim=0;return;
  }
  const q=Settings.get("quality"),start=performance.now(),rotate=kind==="turned"?Math.PI/2:0,duration=kind==="turned"?345:380;
  function frame(now){
   anim=0;const g=root.querySelector("#nc-yard-pieces");
   if(!root.isConnected||!g||here()!==W.room)return;
   const t=Math.min(1,(now-start)/duration),f=t*t*(3-2*t);
   if(t>=1){g.outerHTML=A.load(e,after,q);return;}
   const p={x:before.x+(after.x-before.x)*f,z:before.z+(after.z-before.z)*f,yaw:before.yaw+rotate*f};
   g.outerHTML=A.load(e,p,q);anim=requestAnimationFrame(frame);
  }
  anim=requestAnimationFrame(frame);
 }
 function act(id){
  if(!owns(here())||!actual()||anim)return;
  if(here()===W.room&&(id==="open"||id==="file")||here()===W.bay&&(id!=="open"&&id!=="file"))return;
  const e=edition(),s=state(e),before=s.t,txt=W.act(s,e,id);
  if(!txt)return;
  if(cue[txt])RoomFeedback.show(cue[txt]);else RoomFeedback.clear();
  if(txt==="stuck"||txt==="short"){AudioM.woodCatch();return;}
  const focused=document.activeElement?.matches(":focus-visible");
  State.setFlag(W.key,s);Rooms.render();Game.refreshHUD();
  AudioM[txt==="filed"?"pickup":"woodCatch"]();
  if(txt==="moved"||txt==="turned"||txt==="delivered")settle(before,s.t,txt,e);
  if(txt==="filed"){
   State.logEvent("survey","Recovered Etta’s photo of the luggage sent downstairs");
   Puzzles.paperPopup("THE NARROW CARGO",'<figure class="cargo-contact"><img src="art/north-clock/trunk-contact.webp" width="416" height="312" alt="Four travel trunks stand on the basement landing."><figcaption>Four trunks made the stair. Two families did. <em>— Etta</em></figcaption></figure>');
  } else if(focused)document.querySelector('#scene-holder #hotspots [data-hs="nc-'+(txt==="open"?"paper":Number.isInteger(id)?"move-"+id:id)+'"]')?.focus({preventScroll:true});
 }
 const actions={"nc-entry":()=>go(W.room),"nc-back":()=>go(W.parent),"nc-bay":()=>go(W.bay),"nc-return":()=>go(W.room),
   ...Object.fromEntries(["turn","reset","open","paper"].map(k=>["nc-"+k,()=>act(k==="paper"?"file":k)]))};
 for(let i=0;i<4;i++)actions["nc-move-"+i]=()=>act(i);
 return Object.freeze({owns,linked,listed,entry,scene,preview,objective,hints,journal,actions});
})(NarrowCargo,NarrowCargoArt);
