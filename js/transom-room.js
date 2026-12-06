/* The lens and screen use one session in room and first-person views. */
"use strict";
const TransomRoom=(()=>{
 const M=TransomWatch,S=TransomSpatial(M),A=TransomActors(EntityAI,M,S);
 const key="transom-watch", home="rainarchive", ids={center:"transomcross","hood-room":"transomglass","screen-room":"transombench",annex:"transomdrapes",sill:"transomsill",letter:"transomletter"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const current=()=>lookup[State.get().room],owns=id=>Object.hasOwn(lookup,id),seed=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&RainRoom.done();
 const done=()=>State.flag(key)?.proof===true;
 const pending=()=>enabled()&&State.flag("transomWatchRequired")===true&&!done()&&!State.flag("finalOpen");
 const data=(r=current())=>({...M.fresh(),...State.flag(key),room:r||"center"});
 const listed=()=>enabled()?Object.entries(ids).filter(([r])=>r!=="sill"||data().opened).filter(([r])=>r!=="letter"||done()).map(([,id])=>id):[];
 function linked(from,to){
   if(!enabled())return false;
   if(from===home||to===home)return (from===home?to:from)===ids.center;
   return owns(from)&&owns(to)&&M.linked(data(lookup[from]),lookup[to]);
 }
 const hints=[
   "Take the hood from the glass cabinet. The waxed cord is in the draped room. Check both surfaces; the intact slit and the rubbed-out figure are different.",
   "At the sighting bench, use the cord to turn the hood toward the surviving slit. Position the screen so only the copied figure loses its light.",
   "If the witness latch sticks, leave through the drapes or glass cabinet and crouch below the worktop. You can still reach the bench from behind."
 ];
 const verdict="The witness plate is a shadow cast from the low passage. No one was standing at the upper window.";
 const receipt=()=>done()?"<p>"+verdict+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Shadow Witness</h3>'+receipt()+
   (data().letter?"<p>Nell passed the window before the rain. She left the lamp low so the patient in the passage could see it.</p>":"")+"</section>":"";
 const objective=()=>current()&&!done()?"Trace the witness’s shadow":null;
 const homeArt=()=>enabled()?'<g id="v-transom-enter">'+TransomArt.homeDecor()+'</g>':"";
 const homeSpot=hs=>enabled()?hs("transom-enter",1014,235,175,266,"Follow the open passage to the transom","v-transom-enter"):"";
 const go=r=>Rooms.goto(r==="home"?home:ids[r]);
 let actor=null, identity=null, active=null, raf=0, t=0, alerted=false;
 const keep=s=>{
   s.actor={room:actor.room,x:actor.position.x,z:actor.position.z};
   State.setFlag(key,s);
 };
 function getActor(){
   const flags=State.get().flags;
   if(identity!==flags||!actor){
     identity=flags;actor=A.begin();
     const p=data().actor;
     if(p&&A.anchors[p.room]&&[p.x,p.z].every(Number.isFinite)&&S.safe(data(),[p.x,p.z])){
       actor.position={x:p.x,y:1.17,z:p.z};actor.room=p.room;
     }
   }
   return actor;
 }
 const messages={joined:"The hood pulls true on the waxed cord.",unready:"The two window traces have not been checked.",
   "wrong-shadow":"The latch knocks against the false witness.","covered-first":"The latch is held. Get under the worktop.",
   covered:"The footfalls move past the worktop.",open:"The catch lifts behind the true sill.",filed:"The real witness imprint is kept.",
   kept:"You kept Nell’s folded letter.",occupied:"The screen meets something in its track."};
 function act(id,v){
   if(!enabled()||!current()||Rooms.transitioning()||Popups.count())return;
   getActor();const s=data();
   let result;
   if(id==="screen"){
     const [start,end]=[S.rails[s.screen],S.rails[v]];
     if(!end||s.room!=="screen-room")return;
     const player=[start.a[0]+.72,(start.a[1]+start.b[1])/2];
     result=S.slide(s,v,player,[actor.position.x,actor.position.z]);
   }else result=M.action(s,id,v,seed());
   if(result==="ignored"||result==="too-far")return;
   if(result==="wrong-shadow"){
     actor.hear({position:{...A.anchors["screen-room"]},room:"screen-room",loudness:1.8,kind:"latch"});
     AudioM.woodCatch();
   }else if(result==="covered"){
     // A visible hand-off to the annex rest point; fixed, never a wait gate.
     actor=A.begin();alerted=false;
   }else if(result==="filed"){
     State.setCheckpoint(verdict);State.logEvent("survey","The true sill imprint was kept");AudioM.discover();
   }else if(result==="open"||result==="moved")AudioM.woodCatch();
   keep(s);Rooms.render();Game.refreshHUD();
   if(result==="read"){
     const b=S.beam(s,seed()),j=M.tracks.indexOf(id==="profile"?b.sill[2]:b.painted[2]);
     RoomFeedback.show((id==="profile"?"The surviving slit is ":"The rubbed-out figure is ")+TransomArt.position[j]+".");
   }else if(messages[result])RoomFeedback.show(messages[result]);
 }
 function paint(){
   const figure=active?.querySelector("[data-transom-actor]");
   if(!figure)return;
   const s=data(),p=A.anchors[s.room],dist=Math.hypot(actor.position.x-p.x,actor.position.z-p.z);
   const see=s.notice>0&&!s.covered&&s.room==="screen-room"&&dist<5&&S.see(s,[p.x,p.z],[actor.position.x,actor.position.z]);
   figure.setAttribute("visibility",see?"visible":"hidden");
   figure.setAttribute("data-transom-pace",actor.pace);
   if(see)figure.setAttribute("transform","translate("+Math.round(971+(actor.position.z-p.z)*24)+" 495) scale("+Math.max(.25,.8-dist*.1)+")");
 }
 function tick(now){
   raf=0;if(!active?.isConnected||!current())return;
   const dt=t?Math.min(.09,(now-t)/1e3):0;t=now;
   if(!document.hidden&&!Rooms.transitioning()&&!Popups.count()&&!active.closest("[inert],.hidden")){
     const s=data(),p=A.anchors[s.room];
     if(s.notice&&!s.covered&&s.room==="screen-room"){
       const e=A.run(s,actor,{...p,z:p.z+.7,room:s.room,yaw:Math.PI,lit:false},dt);
       if(e.heartbeat&&!alerted){AudioM.woodCatch();alerted=true;}
     }
     paint();
   }
   raf=requestAnimationFrame(tick);
 }
 function suspend(){if(raf)cancelAnimationFrame(raf);raf=0;t=0;active=null;}
 function mount(el,r){
   suspend();if(!owns(r)||!enabled())return;
   active=el;getActor();
   const previous=State.flag(key);
   if(previous&&previous.room!==lookup[r])keep({...data(),covered:false});
   paint();raf=requestAnimationFrame(tick);
 }
 function scene(hs){
   const s=data();
   return TransomArt.scene(current(),s,S.beam(s,seed()),hs,{enabled:enabled(),link:r=>M.linked(s,r)});
 }
 function openWorld(){
   if(!enabled()||!current()||Rooms.transitioning()||Popups.count())return;
   const s=data(),initial=current(),p=initial==="screen-room"?{x:3.0,z:.68}:A.anchors[initial];
   getActor();
   TransomView.open({S,M,s,seed,position:{...p,area:initial,room:initial,yaw:initial==="screen-room"?-Math.PI/2:Math.PI/2,pitch:0},
     actor:()=>actor,
     tick(v,dt){
       const protectedArea=v.area==="center"||v.area==="hood-room"||v.area==="annex";
       const e=A.run(s,actor,{...v,solid:true,lit:v.lamp,covered:protectedArea||s.covered&&v.area===initial&&Math.hypot(v.x-p.x,v.z-p.z)<.35},dt);
       return {caught:s.notice>0&&!protectedArea&&!s.opened&&!e.frozen&&Math.hypot(v.x-actor.position.x,v.z-actor.position.z)<.46};
     },
     leave(v,pick,lost){
       const r=Object.hasOwn(ids,v.area)?v.area:initial;
       if(r!==initial)s.covered=false;
       s.room=r;keep(s);State.setRoom(ids[r]);Annex.visit(ids[r]);Rooms.render();Game.refreshHUD();
       if(lost)RoomFeedback.show("3D view ended. Your room and tools are unchanged.");
       if(pick?.room===r)act(pick.name);
     }
   });
 }
 const actions={"transom-enter":()=>go("center"),"transom-world":openWorld,
   ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["transom-to-"+r,()=>go(r)])),
   ...Object.fromEntries(["cord","hood","join","profile","shade","cover","inspect","proof","letter"].map(r=>["transom-"+r,()=>act(r)])),
   ...Object.fromEntries(["aim","screen"].flatMap(r=>[0,1,2].map(v=>["transom-"+r+"-"+v,()=>act(r,v)])))};
 return {enabled,owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene,mount,suspend,crossingPreview:()=>{
   const s=data("center");
   return TransomArt.scene("center",s,S.beam(s,seed()),()=>"",{enabled:false,link:r=>M.linked(s,r),passive:true});
 }};
})();
