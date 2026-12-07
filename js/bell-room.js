/* Two physical archives, one absence. Both renderers use this session. */
"use strict";
const BellRoom=(()=>{
 const M=BellExchange(HouseDirector),A=BellExchangeActors(EntityAI,M,BellKeeperFrames),key="bell-exchange",home="processionloading";
 const ids={tower:"belltower",bench:"bellbench",stairs:"bellstairs","wash-archive":"bellwash","dry-archive":"belldry"};
 const byId=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const current=()=>byId[State.get().room], owns=id=>Object.hasOwn(byId,id),seed=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&ProcessionRoom.done();
 const data=()=>State.flag(key)||M.fresh(), done=()=>data().proof===true;
 const rainDoor=()=>enabled()?ids[M.rainDoor(data(),seed())]||null:null;
 const pending=()=>enabled()&&State.flag("bellExchangeRequired")===true&&!done()&&!State.flag("finalOpen");
 const listed=()=>enabled()?Object.entries(ids).filter(([r])=>r!==data().deleted).map(([,id])=>id):[];
 function linked(from,to){
   if(!enabled())return false;
   if(from===home||to===home)return (from===home?to:from)===ids.stairs;
   return owns(from)&&owns(to)&&M.route({...data(),room:byId[from]},byId[to],seed());
 }
 const verdict="The unbroken corner of the storage slip shows the memorial was received downstairs, while the public ledger still listed the room as empty.";
 const receipt=()=>done()?"<p>"+verdict+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Storage Slip</h3>'+receipt()+"</section>":"";
 const objective=()=>current()&&!done()?"Find the storage slip":null;
 const hints=[
   "Compare the two routing marks. Matching tracks lead to the wet archive; mixed tracks lead to the dry archive. Fit the two broken outlines together before pressing one wax form.",
   "Get under the bench before knocking into an open archive. The hanging iron ring shifts when the carrier actually reaches that room.",
   "Face the spindle below both doors before pulling a rail. The absence loses both its threshold shadow and moving cord. The bench restores it without waiting."
 ];
 const homeArt=()=>enabled()?'<path id="v-bell-enter" d="M1049 495V325l31-37h102l38 37v170Z" fill="#252024" stroke="#806454" stroke-width="9"/>':"";
 const homeSpot=hs=>enabled()?hs("bell-enter",1042,287,181,215,"Follow the protected bell stair","v-bell-enter"):"";
 let live=null,actor=null,saved=null,frame=0,last=0,holder=null,notice="";
 function sync(r){
   if(!live||saved!==State.flag(key)){
     saved=State.flag(key);live={...M.fresh(),...saved};
     actor=A.spawn(live,saved?.actor);
   }
   if(live.room!==r){
     M.press(live,"step",r,seed()); live.room=r;
     live.seen=r==="tower";live.covered=false;live.lamp=true;
     persist();
   }
 }
 function persist(){saved={...live,actor:A.store(actor)};State.setFlag(key,saved);}
 const go=r=>Rooms.goto(r==="home"?home:ids[r]);
 const msgs={mismatch:"The wax shears against the wrong corner.",braced:"The braces catch. Release them at the bench.",
   "protected-room":"Weight presses back from inside.",tool:"The spindle needs its wax spool.",
   dormant:"There is nothing to answer there.",sealed:"The sound dies at the missing door.",
   spooled:"The chain holds the wax.",filed:"The original storage slip is filed.",
   guarded:"The carrier has the slip pinned down."};
 function repaint(id,message){
   Rooms.render(); Game.refreshHUD();
   if(message)RoomFeedback.show(message);
   if(id)holder?.querySelector('[data-hs="'+id+'"]')?.focus({preventScroll:true});
 }
 function act(id,val){
   if(!enabled()||!current()||Rooms.transitioning()||Popups.count())return;
   sync(current());
   const s=live;
   let result;
   if(id==="lamp"){s.lamp=!s.lamp;result="lamp";}
   else if(id==="lure"){
     if(!s.covered){RoomFeedback.show("Get under the bench first.");return;}
     if(!A.sound(s,actor,val,seed())){RoomFeedback.show(s.deleted===val?msgs.sealed:msgs.dormant);return;}
     A.tick(s,actor,0,{seed:seed(),lamp:false});
     AudioM.woodCatch();
     result="knock";
   } else result=M.press(s,id,val,seed());
   if(result==="ignored")return;
   if(result==="filed"){
     State.setCheckpoint("The unbroken storage slip shows where the memorial arrived.");
     State.logEvent("survey","The original storage slip was kept");
     AudioM.discover();
   }else if(result==="swapped"||result==="returned")AudioM.woodCatch();
   persist();repaint(document.activeElement?.dataset?.hs,msgs[result]);
 }
 function paint(){
   if(!holder)return;
   const s=live,e=actor;
   const figure=holder.querySelector("[data-bell-actor]");
   const isArchive=s.room==="wash-archive"||s.room==="dry-archive";
   const set=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
   if(figure){
     const visible=e.room!==s.deleted&&(e.room===s.room||s.room==="tower"&&s.seen&&["wash-archive","dry-archive"].includes(e.room));
     set(figure,"visibility",visible?"visible":"hidden");
     const dist=Math.hypot(e.position.x-A.nodes[s.room].x,e.position.z-A.nodes[s.room].z);
     const x=isArchive?715:s.room==="tower"?(e.room==="wash-archive"?915:e.room==="dry-archive"?335:635):635;
     set(figure,"transform","translate("+Math.round(x)+" "+Math.round(538-dist*30)+") scale("+Math.max(.4,.88-dist*.13).toFixed(2)+")");
     set(figure,"data-frozen",String(!!e.frozen));
   }
   for(const ring of holder.querySelectorAll("[data-bell-ring]")){
     const carried=e.room===ring.dataset.bellRing&&e.room!==s.deleted;
     if(ring.dataset.occupied!==String(carried))ring.dataset.occupied=String(carried);
   }
   const status=holder.querySelector("[data-bell-status]");
   if(status){
     const desc=e.room===s.deleted?"The carrier is held inside the absent room.":e.room==="wash-archive"?"The ring stirs above the wet archive.":e.room==="dry-archive"?"The ring stirs above the dry archive.":"The carrier is in the passage.";
     if(status.textContent!==desc)status.textContent=desc;
   }
 }
 function tick(now){
   frame=0;
   if(!holder?.isConnected||!current())return;
   const dt=last?Math.min(.1,(now-last)/1e3):0;
   last=now;
   if(!document.hidden&&!Rooms.transitioning()&&!Popups.count()&&!holder.closest("[inert], .hidden")){
     sync(current());
     if(M.tick(live,dt,{inspecting:!live.covered})){
       persist();repaint(null,"The empty threshold returns.");return;
     }
     const yaw=live.room==="wash-archive"?Math.PI*1.5:live.room==="dry-archive"?Math.PI:Math.PI/2;
     const result=A.tick(live,actor,dt,{seed:seed(),yaw:live.seen||current()!=="tower"?yaw:0,lamp:live.lamp!==false,inspecting:current()==="stairs"});
     if(!live.proof&&(current()==="wash-archive"||current()==="dry-archive")&&result.room===current()&&!result.frozen){
       const p=A.nodes[current()];
       if(Math.hypot(p.x-actor.position.x,p.z-actor.position.z)<.53){
         notice="Back on the stair. Your spool is safe.";
         persist();go("tower");return;
       }
     }
     paint();
   }
   frame=requestAnimationFrame(tick);
 }
 function suspend(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;holder=null;}
 function mount(h,r){
   suspend();
   if(!owns(r)||!enabled())return;
   holder=h;sync(byId[r]);
   const label=document.createElement("span");label.className="office-gallery-state";label.dataset.bellStatus="";
   label.setAttribute("aria-live","polite");h.appendChild(label);
   paint();
   if(notice){RoomFeedback.show(notice);notice="";}
   frame=requestAnimationFrame(tick);
 }
 function scene(hs){
   if(enabled())sync(current());
   return BellArt.scene(current(),enabled()?live:data(),M.edition(seed()),hs,enabled(),{art:RainRoom.homeArt(State.get().room),spot:RainRoom.homeSpot(State.get().room,hs)});
 }
 function openWorld(){
   if(!enabled()||!["stairs","tower"].includes(current())||Rooms.transitioning()||Popups.count())return;
   sync(current());
   const S=BellExchangeSpatial;
   const space={...S,move:(s,v,input,dt)=>S.move(s,v,input,dt,actor),pick:(s,v)=>S.pick(s,v,2.4,actor),
     sprite:BellKeeperSprite.sprite,angle:BellKeeperFrames.index};
   BellView.open({
     position:()=>({...A.nodes[current()],room:current(),yaw:0,pitch:0}),
     state:()=>({deleted:live.deleted,rainCulvert:M.rainDoor(live,seed())==="stairs"}),actor:()=>actor,
     advance(v,dt){
       if(v.room!==live.room){
         const result=M.press(live,"step",v.room,seed());
         if(result!=="arrived"){
           v.room=live.room;Object.assign(v,A.nodes[live.room]);
         }
       }
       M.tick(live,dt,{inspecting:true});
       const e=A.tick(live,actor,dt,{seed:seed(),yaw:v.yaw,pitch:v.pitch,lamp:v.lamp,position:v,inspecting:v.room==="stairs",
         see:(a,b)=>S.see(live,a,b),
         resolveMotion:(proposal,before,player)=>S.resolveKeeper(live,proposal,before,player)});
       if(!live.proof&&["wash-archive","dry-archive"].includes(v.room)&&e.room===v.room&&!e.frozen&&
          Math.hypot(v.x-actor.position.x,v.z-actor.position.z)<.49){
         v.room="tower";live.room="tower";live.seen=true;Object.assign(v,A.nodes.tower);
         notice="Back on the stair. Your spool is safe.";
         return {caught:true};
       }
       return {caught:false};
     },
     leave(v,pick,lost){
       if(window.__QA__)delete window.__bellContact;
       const r=Object.hasOwn(ids,v.room)?v.room:"stairs";
       live.room=r;live.seen=r==="tower";live.lamp=v.lamp;
       persist();State.setRoom(ids[r]);Annex.visit(ids[r]);Rooms.render();Game.refreshHUD();
       if(lost)RoomFeedback.show("3D view ended. Your place and items are unchanged.");
       if(pick?.room===r&&["wash-folio","dry-folio"].includes(pick.name))act("proof");
       if(pick?.name==="rain-culvert"&&r==="stairs"&&M.rainDoor(live,seed())==="stairs")RainRoom.actions["rain-enter"]();
     }
   },{space,trace:window.__QA__?(v,e)=>{window.__bellContact={player:{x:v.x,z:v.z,room:v.room,yaw:v.yaw},
     keeper:{x:e.position.x,z:e.position.z,room:e.room,frozen:e.frozen,frame:BellKeeperFrames.index(v,e)},gap:S.bodyGap(live,e,v)};}:null});
 }
 const actions={"bell-walk-view":openWorld,"bell-enter":()=>go("stairs"),"bell-home":()=>go("home"),
   ...Object.fromEntries(Object.keys(ids).map(r=>["bell-"+r,()=>go(r)])),
   "bell-lamp":()=>act("lamp"),"bell-look":()=>act("look",!live.seen),
   "bell-left":()=>act("mark","left"),"bell-right":()=>act("mark","right"),
   "bell-chain":()=>act("part","chain"),"bell-wax":()=>act("part","wax"),
   ...Object.fromEntries(["splice","cover","restore","proof"].map(r=>["bell-"+r,()=>act(r)])),
   ...Object.fromEntries(["keyhole","step","rake"].map(r=>["bell-press-"+r,()=>act("stamp",r)])),
   ...Object.fromEntries(["wash-archive","dry-archive"].flatMap(r=>[["bell-swap-"+r,()=>act("exchange",r)],["bell-lure-"+r,()=>act("lure",r)]]))};
 return {enabled,owns,listed,linked,done,pending,rainDoor,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene,mount,suspend};
})();
