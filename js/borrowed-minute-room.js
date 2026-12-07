"use strict";
const BorrowedMinuteRoom=(()=>{
 const B=BorrowedMinute,A=BorrowedMinuteArt,key="borrowed-minute";
 const here=()=>State.get().room,owns=r=>r===B.room;
 const available=()=>State.flag("fullSurvey")===true&&UnderShelfRoom.available()&&!State.get().ending&&
   UnderShelf.restore(State.flag("under-shelf"),UnderShelfGeometry.layout(State.get().counts.code)).phase==="filed";
 const linked=(a,b)=>B.linked(a,b,available());
 const listed=()=>available()?[B.room]:[];
 const seed=()=>State.get().counts.code,done=()=>B.restore(State.flag(key)).filed;
 const objective=()=>owns(here())&&!done()?"Make both relay plates hold at the same time":null;
 const hints=[
   "The worn foil is on the side rack. Walk over and take it, then return to the relay's recording stud.",
   "Both plates are connected to the drawer. The wave mark takes a recorded foot; the straight ribs take yours. Pull the hanging brake after the wave plate has settled.",
   "Walk back to the relay and play the foil. While your earlier footsteps cross the room, walk onto the ribbed plate. Stay there until the drawer unlatches."
 ];
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Borrowed Minute</h3><p>Etta kept her first set of footsteps on foil. The relay signed for two workers when she crossed alone. The missing line in the office book did not prove anyone had left.</p></section>':"";
 let s=null,root=null,raf=0,last=0,lastDraw=0,drawn="",native=false;
 const init=()=>s||(s=B.session(seed(),State.flag(key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(B.session(seed()),()=>"",Settings.get("quality"),true);
 const entrance=hs=>A.entrance(hs,available());
 const name=()=>s.phase==="recording"?"Cutting footsteps":
   s.phase==="ready"?"Foil ready":s.phase==="playing"?"Playing footsteps":s.open?"Drawer released":s.saved.foil?"Press record":"Spool empty";
 const cues={
   foil:"The foil is still soft enough to take a step.",
   recording:"The needle follows my feet.",
   sealed:"It kept the step and the pause.",
   empty:"The mark faded before the plate settled. The foil is still usable.",
   playing:"One set of footsteps is already on the foil.",
   again:"The drawer needs both plates together. The foil is still ready.",
   reset:"The foil stays on its spool.",
   cancel:"The unfinished trace wipes away.",
   open:"Both contacts held. The drawer has lifted.",
   witness:"Etta signed the book alone, but the machine heard two people."
 };
 const marks=["desk","leftbend","rightbend","foil","left","right","head","pocket"];
 const visible=()=>{
   if(!root||!s)return;
   for(const [field,value] of Object.entries({phase:s.phase,stop:s.at,foil:s.saved.foil,open:s.open,filed:s.saved.filed,
     moving:s.legs.length>0,echo:s.echoDown,live:s.liveDown,echoSide:s.e.echo})){
     if(root.dataset["bm"+field[0].toUpperCase()+field.slice(1)]!==String(value))
       root.dataset["bm"+field[0].toUpperCase()+field.slice(1)]=String(value);
   }
   const player=root.querySelector('[data-bm-figure="live"]'),echo=root.querySelector('[data-bm-figure="echo"]');
   const pose=A.put(s.p),shadow=s.ghost?A.put(s.ghost):"";
   if(player.getAttribute("transform")!==pose)player.setAttribute("transform",pose);
   if(echo.getAttribute("opacity")!==(shadow?".72":"0"))echo.setAttribute("opacity",shadow?".72":"0");
   if(shadow&&echo.getAttribute("transform")!==shadow)echo.setAttribute("transform",shadow);
   const status=root.querySelector("[data-bm-status]"),word=name();
   if(status.textContent!==word)status.textContent=word;
   const m=s.phase==="recording"?Math.round(s.time/B.limit*75):s.phase==="playing"?Math.round(s.streak/B.hold*75):0;
   const needle=root.querySelector("[data-bm-needle]"),d="M571 661h"+m;if(needle.getAttribute("d")!==d)needle.setAttribute("d",d);
   root.querySelector('[data-bm-plate="echo"]').setAttribute("data-down",String(s.echoDown||s.phase==="recording"&&!s.legs.length&&s.at===s.e.echo));
   root.querySelector('[data-bm-plate="live"]').setAttribute("data-down",String(s.liveDown));
   const idle=!s.legs.length,desk=idle&&s.at==="desk";
   const can={takefoil:idle&&s.at==="foil"&&!s.saved.foil,record:desk&&s.saved.foil&&!s.open&&["idle","ready"].includes(s.phase),
     seal:idle&&s.phase==="recording"&&s.at===s.e.echo,play:desk&&s.phase==="ready",reset:desk&&["playing","recording"].includes(s.phase),
     witness:idle&&s.at==="pocket"&&s.open&&!s.saved.filed,
     world:desk&&["idle","opened"].includes(s.phase)};
   for(const [id,yes] of Object.entries(can)){
     const el=root.querySelector('[data-hs="bm-'+id+'"]');
     if(el&&el.getAttribute("aria-disabled")!==String(!yes))el.setAttribute("aria-disabled",String(!yes));
   }
 };
 function rebind(){
   const focus=document.activeElement?.dataset?.hs;
   if(!Rooms.redrawParts(B.room,["layer-mid","hotspots"],scene))Rooms.render();
   drawn="";visible();
   if(focus&&root){
     const id=focus==="bm-witness"?"bm-exit":focus;
     (root.querySelector('[data-hs="'+id+'"]')||document.getElementById("stage"))?.focus({preventScroll:true});
   }
 }
 function notify(id){
   if(!cues[id])return;
   if(id==="foil"||id==="witness"){State.setFlag(key,s.saved);Game.refreshHUD();}
   if(id==="witness"&&root?.isConnected)Rooms.render();
   if(id==="open"||id==="sealed")AudioM.woodCatch();
   if(id==="witness"){State.logEvent("survey","Filed Etta’s borrowed minute from the footprint relay");AudioM.discover();}
   RoomFeedback.show(cues[id]);
 }
 function frame(now){
   raf=0;if(!root?.isConnected||here()!==B.room||!s)return;
   const active=!native&&!document.hidden&&!Popups.count()&&!Rooms.transitioning()&&!root.closest("[inert]");
   if(active){
     const dt=last?Math.min(.1,(now-last)/1000):0;
     const result=B.tick(s,dt);
     if(result==="open")rebind();
     if(result)notify(result);
     const signature=[s.p.x,s.p.z,s.ghost?.x,s.ghost?.z,s.at,s.phase,s.time,s.open,s.liveDown,s.echoDown,s.legs.length].join(":");
     if(signature!==drawn&&now-lastDraw>=28){visible();drawn=signature;lastDraw=now;}
   }
   last=active?now:0;
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){
   if(raf)cancelAnimationFrame(raf);raf=0;last=0;lastDraw=0;s=null;root=null;drawn="";native=false;
 }
 function mount(holder,room){
   if(room!==B.room){stop();return;}
   init();root=holder.querySelector(":scope > svg");last=0;lastDraw=0;drawn="";visible();
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function go(room){
   if(Rooms.transitioning()||Popups.count()||!linked(here(),room))return;
   Rooms.goto(room);
 }
 function use(id){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   const t=init();
   if(marks.includes(id)){B.go(t,id);visible();return;}
   const result=B.action(t,id);
   if(result){if(result==="witness")rebind();visible();notify(result);}
 }
 document.addEventListener("visibilitychange",()=>{last=0;});
 function openNative(){
   if(!owns(here())||native||Rooms.transitioning()||Popups.count())return;
   const local=init();
   if(local.at!=="desk"||local.legs.length||!["idle","opened"].includes(local.phase))return;
   native=BorrowedMinuteNative.open(seed(),local.saved,(saved,result)=>{
     State.setFlag(key,saved);
     if(result==="witness"){State.logEvent("survey","Filed Etta’s borrowed minute from the footprint relay");AudioM.discover();}
   },(outside,lost)=>{
     native=false;s=B.session(seed(),State.flag(key));
     if(outside){go(B.home);return;}
     Rooms.render();Game.refreshHUD();
     if(lost)RoomFeedback.show("The illustrated relay is still open.");
   });
 }
 const actions={"bm-enter":()=>go(B.room),"bm-exit":()=>go(B.home),"bm-world":openNative,
   ...Object.fromEntries(marks.map(id=>["bm-walk-"+id,()=>use(id)])),
   ...Object.fromEntries(["takefoil","record","seal","play","reset","witness"].map(id=>["bm-"+id,()=>use(id)]))};
 return {owns,linked,listed,available,done,scene,preview,entrance,objective,hints,journal,mount,stop,actions};
})();
