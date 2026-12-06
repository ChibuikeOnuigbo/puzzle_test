"use strict";
const ThirdFootfallRoom=((F,A)=>{
 const owns=r=>r===F.room||r===F.ward,here=()=>State.get().room;
 const state=()=>F.session(State.get().counts.code,State.flag(F.key));
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag(BlindInterval.key)?.filed===true&&!State.flag("finalOpen")&&!State.get().ending;
 const listed=()=>enabled()?[F.room,...(state().s.crossed?[F.ward]:[])]:[];
 const linked=(a,b)=>F.linked(a,b,enabled(),state());
 const objective=()=>owns(here())&&!state().s.spoken?here()===F.ward?"Read the scrap on the peg bench":"Trace the worker’s steps":null;
 const journal=()=>state().s.spoken?`<section class="investigation-journal"><h3>The Third Footfall</h3>
   <p>The House washed three trails into the tiles. Only one carries the same damaged sole all the way through. The worker took the east rail and left the scrap where the next person would find it.</p></section>`:"";
 const hints=[
   "The drain plate kept a rubbing even after the House cleaned the surface.",
   "Bring the torn corner and the lower pin hole into their matching seats on the press.",
   "Check the damaged part of the sole and the spacing of the steps. After a wash, the wall lamp catches the grooves from the side."
 ];
 const entry=hs=>enabled()?A.entry(hs):{art:"",hot:""},preview=proof=>()=>A.scene(state(),()=>"",Settings.get("quality"),proof,true);
 const scene=hs=>{
   const t=state(),away=State.flag(F.key+"-away");
   if(away){
     const washed=F.observeReturn(t,away,Date.now());
     State.setFlags({[F.key]:t.s,[F.key+"-away"]:null});
     if(washed)requestAnimationFrame(()=>{if(here()===F.room)RoomFeedback.show("It’s been washed. The grooves are still here.");});
   }
   return A.scene(t,hs,Settings.get("quality"));
 };
 const witness=hs=>A.scene(state(),hs,Settings.get("quality"),true);
 function mount(holder,id,previous){
   if(previous===F.room&&id!==F.room)State.setFlag(F.key+"-away",Date.now());
   if(!owns(id))return;
   const t=state();
   const root=holder.querySelector(":scope > svg");
   Object.assign(root.dataset,{tfRubbed:String(t.s.rubbing),tfPrinted:String(t.s.printed),tfLamp:String(t.s.lamp),
     tfWash:String(t.s.washes),tfCrossed:String(t.s.crossed),tfRead:String(t.s.spoken)});
   const group=root.querySelector("#hotspots");
   const b=id=>group?.querySelector(`[data-hs="tf-${id}"]`);
   const note=v=>`${v.start==="L"?"Left":"Right"} first, ${v.gap==="wide"?"wide":"narrow"} second gap, ${v.shape} sole.`;
   if(t.s.printed&&b("press")){
     b("press").setAttribute("aria-label","Read the impression. "+note(t.e.trueTrack));
   }
   if(b("turn")){
     const diff=((t.s.angle-t.e.turn)%4+4)%4;
     b("turn").setAttribute("aria-label",`Rotate the rubbing. Torn corner ${["upper right","lower right","lower left","upper left"][diff]}, next to the ${diff?"wrong":"fitted"} stud.`);
   }
   for(const [i,trail]of F.steps.entries()){
     const node=b(trail);
     if(node)node.setAttribute("aria-label",`Follow the ${["left","middle","right"][i]} trail. ${F.visible(t)?note(t.e.paths[i]):"Dark after the wash."}`);
   }
 }
 function go(to){
   if(linked(here(),to)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(to);
 }
 function run(id){
   if(!owns(here())||Popups.count()||Rooms.transitioning())return;
   const t=state(),r=F.act(t,id,here());
   if(!r)return;
   RoomFeedback.clear();
   const lines={blank:"The plate is bare.",pins:"The torn corner doesn’t sit flat.",indistinct:"These tracks are too close to call.",dark:"I can’t see into the grooves.",false:"That trail doubles back.",
     rub:"The drain kept an impression.",print:"The cut in the sole stayed.",read:"She led them out two at a time."};
   if(["blank","pins","indistinct","dark","false"].includes(r)){AudioM.woodCatch();RoomFeedback.show(lines[r]);return;}
   State.setFlag(F.key,t.s);
   if(r==="cross"){AudioM.creakDoor();go(F.ward);return;}
   if(r==="read"){State.logEvent("survey","Recovered the worker’s scrap along the original tracks");AudioM.discover();Game.refreshHUD();}
   else if(r==="print")AudioM.discover();else AudioM.woodCatch();
   const focused=document.activeElement?.closest("#scene-holder [data-hs^='tf-']");
   Rooms.render();
   if(focused&&r==="rub")document.querySelector("#scene-holder #hotspots [data-hs='tf-turn']")?.focus({preventScroll:true});
   if(lines[r])RoomFeedback.show(lines[r]);
 }
 const useProof=()=>{
   const t=state(),v=t.e.trueTrack;
   if(!t.s.printed)return run("press");
   RoomFeedback.show(`${v.start==="L"?"Left":"Right"} foot first; the second gap is ${v.gap}. The sole is ${v.shape}.`);
 };
 const actions={"tf-entry":()=>go(F.room),"tf-in":()=>go(F.ward),"tf-return":()=>go(here()===F.ward?F.room:F.home),
   ...Object.fromEntries(["rub","turn","lamp","read",...F.steps].map(id=>["tf-"+id,()=>run(id)])),"tf-press":useProof};
 return {owns,listed,linked,objective,journal,hints,entry,preview,scene,witness,mount,actions};
})(ThirdFootfall,ThirdFootfallArt);
