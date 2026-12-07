/* Two separate physical accounts meet at the reconstruction table. */
"use strict";
const WitnessRoom=(()=>{
 const M=WitnessQuarters,key="witness-quarters",home="longrecord";
 const ids={crossing:"wqcross",workshop:"wqwork",tapestry:"wqcloth",pantry:"wqpantry",recess:"wqrecess",table:"wqtable",testimony:"wqrecord"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const where=()=>lookup[State.get().room],owns=r=>Object.hasOwn(lookup,r),seed=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&LongWardRoom.done();
 const done=()=>State.flag(key)?.record===true;
 const pending=()=>enabled()&&State.flag("witnessQuartersRequired")===true&&!done()&&!State.flag("finalOpen");
 const data=(room=where())=>M.restore(State.flag(key),room);
 const listed=()=>enabled()?Object.entries(ids).filter(([r])=>r!=="testimony"||data().opened).map(([,id])=>id):[];
 function linked(from,to){
   if(!enabled())return false;
   if(from===home||to===home)return (from===home?to:from)===ids.crossing;
   return owns(from)&&owns(to)&&M.move(data(lookup[from]),lookup[to]);
 }
 const verdict="Two people saw the same patient at different times. The house put their accounts under one name and hid the handoff.";
 const receipt=()=>done()?"<p>"+verdict+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>Two Different Visitors</h3>'+receipt()+"</section>":"";
 const objective=()=>where()&&!done()?"Reconstruct the two accounts":null;
 const hints=[
   "Read from the knot on the wall hanging and follow the pantry track. Each shows one figure before another, not the whole row.",
   "The copper ribbon fits the slotted fork. Use it in the recess and check which side of each figure the ribbon marks.",
   "Place the figures in order at the table and turn their faces to match. If the latch seizes, reread the ribbon in the recess, then unload the fitting bench."
 ];
 const homeArt=()=>enabled()?WitnessArt.homeArt():"";
 const homeSpot=hs=>enabled()?hs("wq-enter",990,233,184,273,"Walk through to the witness quarters","v-wq-enter"):"";
 function go(r){
   if(!enabled()||Popups.count()||Rooms.transitioning())return;
   const to=r==="home"?home:ids[r],from=State.get().room;
   if(!linked(from,to))return;
   if(owns(from)){const s=data();s.picked=null;State.setFlag(key,s);}
   Rooms.goto(to);
 }
 const cues={incomplete:"The table is missing part of the account.",mismatch:"The fabric pulls against the wrong face.",
   held:"The witness latch is seized.",opened:"The true account makes the passage line up.",woven:"The ribbon bends around the fork.",
   reset:"The seized latch lets go.",filed:"The two witness statements stay separate."};
 function act(id,v){
   if(!enabled()||!where()||Popups.count()||Rooms.transitioning())return;
   const s=data(),out=M.action(s,id,seed(),v);
   if(out==="ignored")return;
   if(out==="opened"||out==="mismatch"||out==="reset")AudioM.woodCatch();
   if(out==="filed"){
     State.setCheckpoint(verdict);State.logEvent("survey","Both witness accounts were kept apart.");AudioM.discover();
   }
   State.setFlag(key,s);Rooms.render();Game.refreshHUD();
   if(id==="trace"&&out==="seen"){
     const [a,b]=M.edition(seed()).p;RoomFeedback.show("From the knot, "+a+" comes before "+b+".");
   }else if(id==="line"&&out==="seen"){
     const [a,b]=M.edition(seed()).q;RoomFeedback.show("Along the damp track, "+a+" leads "+b+".");
   }else if(id==="prism"&&out==="seen"){
     const e=M.edition(seed()),outer=M.names.filter((_,i)=>e.face&(1<<i));
     RoomFeedback.show("Outside face: "+outer.join(", ")+".");
   }else if(cues[out])RoomFeedback.show(cues[out]);
   if(id==="flip"&&!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
     const panel=document.querySelector('[data-wq-slot="'+v+'"]');
     panel?.animate([{transform:"scaleX(.74)",transformBox:"fill-box",transformOrigin:"center"}, {transform:"scaleX(1)"}],
       {duration:152,easing:"ease-out"});
   }
 }
 function scene(hs){
   const r=where(),s=data();
   return WitnessArt.scene(r,s,M.edition(seed()),hs,{enabled:enabled(),link:x=>linked(State.get().room,x==="home"?home:ids[x])});
 }
 let wiring=null,drag=null,finger=null,suppress=null;
 function suspend(){
   if(wiring)wiring.abort();
   wiring=null;drag=null;finger=null;
 }
 function mount(holder,id){
   suspend();
   if(id!==ids.table||!enabled()||data().opened)return;
   wiring=new AbortController();
   const opts={signal:wiring.signal},dragSpots=[...holder.querySelectorAll('.hotspot[data-hs^="wq-pick-"]')];
   for(const spot of dragSpots)spot.style.touchAction="none";
   const at=(x,y)=>dragSpots.find(spot=>{
     const r=spot.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top-18&&y<=r.bottom+18;
   });
   // Touch explicitly owns a pick or a slide on a physical plate; other parts
   // of the scene still pan and zoom normally. SVG pointer cancellation can
   // otherwise be interpreted as page scrolling before the drag starts.
   holder.addEventListener("touchstart",ev=>{
     const target=ev.target.closest?.('.hotspot[data-hs^="wq-pick-"]');
     if(!target||ev.touches.length!==1||Popups.count()||Rooms.transitioning()){finger=null;return;}
     const t=ev.changedTouches[0];
     finger={id:t.identifier,x:t.clientX,y:t.clientY,slot:Number(target.dataset.hs.at(-1))};
     ev.preventDefault();
   },{...opts,passive:false});
   holder.addEventListener("touchmove",ev=>{
     if(finger&&[...ev.changedTouches].some(t=>t.identifier===finger.id))ev.preventDefault();
   },{...opts,passive:false});
   holder.addEventListener("touchend",ev=>{
     if(!finger)return;
     const t=[...ev.changedTouches].find(k=>k.identifier===finger.id);
     if(!t)return;
     const f=finger;finger=null;ev.preventDefault();
     if(Math.hypot(t.clientX-f.x,t.clientY-f.y)<14){act("pick",f.slot);return;}
     const target=at(t.clientX,t.clientY);
     if(target){
       const slot=Number(target.dataset.hs.at(-1));
       if(slot!==f.slot)act("swap",[f.slot,slot]);
     }
   },{...opts,passive:false});
   holder.addEventListener("touchcancel",()=>{finger=null;},opts);
   holder.addEventListener("click",ev=>{
     const target=ev.target.closest?.('.hotspot[data-hs^="wq-pick-"]');
     if(target&&suppress&&performance.now()<suppress&&ev.detail>0){
       ev.preventDefault();ev.stopImmediatePropagation();suppress=null;
     }
   },{...opts,capture:true});
   holder.addEventListener("pointerdown",ev=>{
     const target=ev.target.closest?.('.hotspot[data-hs^="wq-pick-"]');
     if(!target||ev.pointerType==="touch"||ev.button>0||!ev.isPrimary||Popups.count()||Rooms.transitioning())return;
     drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,slot:Number(target.dataset.hs.at(-1)),target,pulling:false};
   },opts);
   holder.addEventListener("pointermove",ev=>{
     if(!drag||ev.pointerId!==drag.id)return;
     if(!drag.pulling&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>=15){
       drag.pulling=true;drag.target.setPointerCapture?.(ev.pointerId);
     }
   },opts);
   holder.addEventListener("pointerup",ev=>{
     if(!drag||ev.pointerId!==drag.id)return;
     const d=drag;drag=null;
     if(!d.pulling)return;
     const hit=at(ev.clientX,ev.clientY);
     ev.preventDefault();ev.stopPropagation();
     suppress=performance.now()+320;
     if(hit){
       const next=Number(hit.dataset.hs.at(-1));
       if(next!==d.slot)act("swap",[d.slot,next]);
     }
   },opts);
   holder.addEventListener("pointercancel",()=>{drag=null;},opts);
 }
 const actions={"wq-enter":()=>go("crossing"),
  ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["wq-to-"+r,()=>go(r)])),
  ...Object.fromEntries(["trace","line","prism","fork","ribbon","join","recover","seal","proof"].map(r=>["wq-"+r,()=>act(r)])),
  ...Object.fromEntries(["pick","flip"].flatMap(op=>[0,1,2].map(i=>["wq-"+op+"-"+i,()=>act(op,i)])))};
 return {enabled,owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene,mount,suspend};
})();
