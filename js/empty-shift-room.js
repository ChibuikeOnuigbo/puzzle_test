"use strict";
const EmptyShiftRoom=(()=>{
 const G=EmptyShift,A=EmptyShiftArt,key="empty-shift";
 const here=()=>State.get().room,owns=r=>r===G.room,done=()=>State.flag(key)?.filed===true;
 const enabled=()=>BorrowedMinuteRoom.available()&&BorrowedMinuteRoom.done()&&!State.get().ending;
 const linked=(a,b)=>G.linked(a,b,enabled());
 const listed=()=>enabled()?[G.room]:[];
 const objective=()=>owns(here())&&!done()?"Draw the porter off the felt aisle":null;
 const hints=[
   "The original sheet is in the case with the scored brass edge. Its aisle has felt underfoot.",
   "From the shelter, send Etta’s recorded step along the bare rail, away from the felt. The porter moves toward that sound even if you watch.",
   "Walk the felt lane while the porter’s weight is holding the other shoe. Take the real slip while the case is open. The entrance never locks."
 ];
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Empty Shift</h3><p>The signed sheet put the porter on the felt. Etta’s tape pulled him onto the bare shoe. She printed the proof from the other side while the office was still recording a man at her elbow.</p></section>':"";
 let s=null,root=null,raf=0,last=0,paint=0,stamp="";
 const seed=()=>State.get().counts.code,init=()=>s||(s=G.session(seed(),State.flag(key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(G.session(seed()),()=>"",Settings.get("quality"),true);
 const door=hs=>enabled()?A.entry(hs):{art:"",hot:""};
 const words={set:"",sound:"The recording takes the rail.",filed:"The sheet printed the guard in the wrong aisle.",
   caught:"It came for my steps. The shelter is still open."};
 function cue(id){
   if(!id)return;
   if(id==="sound"||id==="caught")AudioM.woodCatch();
   if(id==="filed"){
     State.setFlag(key,{filed:true});State.logEvent("survey","Kept the shift sheet from the porter’s receiving shoes");AudioM.discover();Game.refreshHUD();
   }
   if(words[id])RoomFeedback.show(words[id]);
 }
 function view(){
   if(!root||!s)return;
   const shoe=G.shoe(s),release=G.released(s);
   for(const [key,value] of Object.entries({where:s.where,walking:!!s.legs.length,shoe,release,filed:s.filed,
     echo:!!s.echo,catches:s.counts,alert:s.alert,real:s.e,choice:s.selected})){
     if(root.dataset["es"+key[0].toUpperCase()+key.slice(1)]!==String(value))root.dataset["es"+key[0].toUpperCase()+key.slice(1)]=String(value);
   }
   const poses={porter:s.watch.position,player:s.p,echo:s.echo};
   for(const [k,p] of Object.entries(poses)){
     const el=root.querySelector('[data-es-actor="'+k+'"]');
     if(!p&&k==="echo"){if(el.getAttribute("opacity")!=="0")el.setAttribute("opacity","0");continue;}
     const t=A.transform(p,k==="porter"?1+.022*Math.sin(s.stride*13):1);
     if(el.getAttribute("transform")!==t)el.setAttribute("transform",t);
     if(k==="echo"&&el.getAttribute("opacity")!==".60")el.setAttribute("opacity",".60");
   }
   for(const el of root.querySelectorAll("[data-es-shoe]")){
     el.dataset.held=String(+el.dataset.esShoe===shoe);
     el.dataset.resonating=String(!!s.echo&&s.echo.z>1.47&&+el.dataset.esShoe===s.activeSide);
   }
   for(const el of root.querySelectorAll("[data-es-case]"))el.dataset.released=String(+el.dataset.esCase===-shoe||s.filed&&+el.dataset.esCase===s.e);
   const status=root.querySelector("[data-es-status]"),t=s.filed?"Sheet kept":shoe?"Iron under weight":s.alert?"Steps approaching":s.echo?"Playing footfalls":"Footfall box";
   if(status.textContent!==t)status.textContent=t;
   const lever=root.querySelector("[data-es-selector]"),x=s.selected<0?551:s.selected>0?621:588;
   const turn="translate("+x+" 665)";if(lever.getAttribute("transform")!==turn)lever.setAttribute("transform",turn);
   const desk=s.where==="home"&&!s.legs.length;
   const active={left:desk&&!s.filed,right:desk&&!s.filed,sound:desk&&!!s.selected&&!s.filed,take:release&&!s.legs.length&&!s.filed&&s.where===(s.e<0?"l":"r")};
   for(const [k,v] of Object.entries(active)){
     const el=root.querySelector('[data-hs="es-'+k+'"]');if(el&&el.getAttribute("aria-disabled")!==String(!v))el.setAttribute("aria-disabled",String(!v));
   }
 }
 function frame(now){
   raf=0;if(!root?.isConnected||!owns(here())||!s)return;
   const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning()&&!root.closest("[inert]");
   if(active){
     const dt=last?Math.min(.09,(now-last)/1000):0;
     const pulse=s.pulses,out=G.tick(s,dt);
     if(s.pulses!==pulse&&s.pulses%2===1)AudioM.footsteps(1);
     if(out){view();cue(out);}
     const pose=s.watch.position;
     const signature=[s.p.x,s.p.z,s.echo?.x,s.echo?.z,pose.x,pose.z,s.alert,s.where,s.legs.length,s.filed,s.selected].join(":");
     if(now-paint>=32&&signature!==stamp){view();stamp=signature;paint=now;}
   }
   last=active?now:0;
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;paint=0;stamp="";s=null;root=null;}
 function mount(holder,room){
   if(!owns(room)){stop();return;}
   init();root=holder.querySelector(":scope > svg");last=0;paint=0;stamp="";view();
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function travel(room){
   if(Rooms.transitioning()||Popups.count()||!linked(here(),room))return;
   Rooms.goto(room);
 }
 function use(id){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   const live=init();
   if(id.startsWith("walk-")){G.move(live,id.slice(5));view();return;}
   const out=G.act(live,id);
   if(out==="filed")root.querySelector('[data-hs="es-exit"]')?.focus({preventScroll:true});
   if(out){view();cue(out);}
 }
 document.addEventListener("visibilitychange",()=>{last=0;});
 const actions={"es-enter":()=>travel(G.room),"es-exit":()=>travel(G.home),
   ...Object.fromEntries(["walk-home","walk-l","walk-r","left","right","sound","take"].map(id=>["es-"+id,()=>use(id)]))};
 return {owns,linked,listed,scene,preview,door,objective,hints,journal,mount,stop,actions};
})();
