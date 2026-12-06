"use strict";
const LevelTableRoom=((L,A)=>{
 const key="level-table-v1",id=()=>State.get().room,edition=()=>L.edition(State.get().counts.code),read=()=>L.read(edition(),State.flag(key));
 const owns=r=>L.rooms.includes(r),enabled=()=>State.flag("fullSurvey")===true&&!!SecondShadowRoom.receipt();
 const linked=(a,b)=>enabled()&&L.linked(a,b),listed=()=>enabled()?L.rooms:[];
 const receiptText="The wax traveled on a loose copper float, not on an empty building’s card. The original catch still carried Mara’s workshop impression.";
 const receipt=()=>read().filed?"<p>"+receiptText+"</p>":"";
 const journal=()=>read().filed?'<section class="investigation-journal"><h3>The Level Table</h3>'+receipt()+'</section>':"";
 const objective=()=>owns(id())&&!read().filed?"Roll the original mark to its tray":null;
 const hints=[
  "The catch tray in the previous room has the shape of its old lip. The larger wax impression in the other room shows which of the three brass stamps to use.",
  "Swipe the brass deck or use the tilt handles. The copper float rolls all the way to the next solid edge. It takes a mark only if it stops on that stamp, not if it passes over it.",
  "Come to rest in the basin with the original lip after marking the float. Wash the float and start again if you lose track; the ordinary return never locks."
 ];
 const scene=r=>hs=>A.scene(r,read(),edition(),hs,Settings.get("quality"));
 const preview=r=>()=>A.scene(r,read(),edition(),()=>"",Settings.get("quality"),true);
 const enter=hs=>enabled()?A.entry(hs):{hit:"",art:""};
 const onTravel=(from,to)=>{
   if(from===to||!owns(to)||!enabled())return;
   const s=read();if(L.visit(s,to))State.setFlag(key,s);
 };
 const go=r=>{if(linked(id(),r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);};
 const cue={wash:"Clean copper. Back at the cradle.",drained:"It dropped through. The return pipe spits it out clean.",
   caught:"The original catch held.",file:"The wax still has Mara’s mark."};
 const reduce=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
 function animate(event,d){
   if(reduce())return;
   const holder=document.querySelector("#scene-holder");
   const ball=holder?.querySelector("[data-level-ball]");
   if(ball&&event.pts&&event.kind!=="drained"){
     const at=A.cen(event.pts.at(-1)),frames=event.pts.map(p=>{
       const [x,y]=A.cen(p);return {translate:`${x-at[0]}px ${y-at[1]}px`};
     });
     ball.animate(frames,{duration:Math.min(360,88+event.pts.length*34),easing:"cubic-bezier(.36,.12,.27,1)"});
   }
   const panel=holder?.querySelector("[data-level-platen]");
   if(panel&&typeof d==="number"){
     const lean=d===0?"skewX(-.4deg) scaleY(.985)":d===2?"skewX(.4deg) scaleY(1.015)":d===1?"rotate(.75deg)":"rotate(-.75deg)";
     panel.animate([{transform:"none",transformOrigin:"648px 365px"},{transform:lean,transformOrigin:"648px 365px",offset:.38},
       {transform:"none",transformOrigin:"648px 365px"}],{duration:335,easing:"ease-out"});
   }
   const handle=holder?.querySelector(`[data-level-handle="${d}"]`);
   handle?.animate?.([{opacity:1},{opacity:.68},{opacity:1}],{duration:190,easing:"ease-out"});
 }
 function persist(s,kind){
   State.setFlag(key,s);
   if(kind==="file"){
     State.setCheckpoint(receiptText);
     State.logEvent("survey","Recovered the mark from the Level Table");
   }
 }
 function walk(){
   if(!enabled()||id()!==L.bench||Rooms.transitioning()||Popups.count())return;
   const e=edition(),s=L.read(e,State.flag(key));
   LevelTableNative.open(e,s,State.flag("level-native-view"),persist,(v,request,lost)=>{
     if(id()!==L.bench)return;
     State.setFlag("level-native-view",request?.walked||lost?null:
       {x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,lamp:v.lamp});
     Rooms.render();Game.refreshHUD();
     if(lost)RoomFeedback.show("Back at the same table. The float is at its last stop.");
   });
 }
 function run(verb,d){
   if(!enabled()||id()!==L.bench||Rooms.transitioning()||Popups.count())return;
   const e=edition(),s=L.read(e,State.flag(key)),event=L.act(e,s,L.bench,verb,d);
   if(!event)return;
   if(event.kind==="halt"){AudioM.woodCatch();return;}
   persist(s,event.kind);
   if(event.kind==="file"||event.kind==="caught")AudioM.discover();
   else if(event.kind!=="roll")AudioM.woodCatch();
   Rooms.render();Game.refreshHUD();animate(event,d);
   if(cue[event.kind])RoomFeedback.show(cue[event.kind]);
 }
 function mount(holder,r){
   if(r!==L.bench||!enabled())return;
   const tray=holder.querySelector("#hotspots"),board=tray?.querySelector("[data-level-gesture]");
   // A real short touch can follow a board swipe before Chromium delivers
   // another synthetic click. Keep touch controls live without double-use.
   for(const hotspot of tray?.querySelectorAll('[data-hs^="lt-"]')||[]){
     let tap=null,lastTouch=-Infinity;
     hotspot.addEventListener("pointerdown",ev=>{
       if(ev.isPrimary&&ev.pointerType==="touch")tap={id:ev.pointerId,x:ev.clientX,y:ev.clientY};
     });
     hotspot.addEventListener("pointercancel",ev=>{if(tap?.id===ev.pointerId)tap=null;});
     hotspot.addEventListener("pointerup",ev=>{
       if(tap?.id!==ev.pointerId)return;
       const origin=tap;tap=null;
       const b=hotspot.getBoundingClientRect();
       if(Math.hypot(ev.clientX-origin.x,ev.clientY-origin.y)>12||ev.clientX<b.left||ev.clientX>b.right||
           ev.clientY<b.top||ev.clientY>b.bottom)return;
       lastTouch=performance.now();
       hotspot.dispatchEvent(new MouseEvent("click",{bubbles:true}));
     });
     hotspot.addEventListener("click",ev=>{
       if(performance.now()-lastTouch>=450||!(ev.pointerType==="touch"||ev.sourceCapabilities?.firesTouchEvents||ev.detail>0))return;
       ev.preventDefault();ev.stopImmediatePropagation();
     },true);
   }
   let gesture=null;
   board?.addEventListener("pointerdown",ev=>{
     if(!ev.isPrimary||ev.button!==0||Rooms.transitioning()||Popups.count())return;
     gesture={id:ev.pointerId,x:ev.clientX,y:ev.clientY};
     board.setPointerCapture(ev.pointerId);
   });
   board?.addEventListener("pointerup",ev=>{
     if(!gesture||gesture.id!==ev.pointerId)return;
     const {x,y}=gesture;gesture=null;
     const dx=ev.clientX-x,dy=ev.clientY-y;
     if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
     ev.preventDefault();
     run("roll",Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
   });
   board?.addEventListener("pointercancel",ev=>{if(gesture?.id===ev.pointerId)gesture=null;});
   for(const control of tray?.querySelectorAll('[data-hs^="lt-dir-"]')||[]){
      control.addEventListener("keydown",ev=>{
        const dirs=["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"],d=dirs.indexOf(ev.key);
        if(d<0||ev.repeat)return;
        ev.preventDefault();ev.stopPropagation();run("roll",d);
      });
      control.setAttribute("aria-keyshortcuts","ArrowUp ArrowRight ArrowDown ArrowLeft");
      control.setAttribute("aria-describedby","lt-copper-position");
   }
 }
 const actions={"lt-open":()=>go(L.vest),"lt-entry":()=>go(L.vest),"lt-wash":()=>run("wash"),
   "lt-keep":()=>run("keep"),"lt-walk":walk,
   ...Object.fromEntries([L.home,...L.rooms].map(r=>["lt-to-"+r,()=>go(r)])),
   ...Object.fromEntries([0,1,2,3].map(i=>["lt-dir-"+i,()=>run("roll",i)]))};
 return {owns,enabled,linked,listed,receipt,journal,objective,hints,scene,preview,enter,onTravel,actions,mount};
})(LevelTable,LevelTableArt);
