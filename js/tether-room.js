/* A protected cast walkway surrounds the moving bays. */
"use strict";
const TetherRoom=(()=>{
 const M=TetherCourt(HouseDirector),key="tether-court",home="transomsill";
 const ids={cross:"tethercross",upper:"tetherupper",lower:"tetherlower",fitting:"tetherfit",dispatch:"tetherdispatch",
   stairs:"tetherstairs",retort:"tetherretort",stacks:"tetherstacks",trolley:"tethertrolley"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const current=()=>lookup[State.get().room],owns=id=>Object.hasOwn(lookup,id),seed=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&TransomRoom.done();
 const done=()=>State.flag(key)?.items?.witness==="inventory";
 const pending=()=>enabled()&&State.flag("tetherCourtRequired")===true&&!done()&&!State.flag("finalOpen");
 function data(r=current()){
   const fresh=M.fresh(),prev=State.flag(key);
   return {...fresh,...prev,items:{...fresh.items,...prev?.items},actor:{...fresh.actor,...prev?.actor},room:r||"cross"};
 }
 function listed(){return enabled()?Object.entries(ids).filter(([r])=>r!==data().missing&&(r!=="dispatch"||data().next===2)).map(([,id])=>id):[];}
 function linked(from,to){
   if(from===ClaimRoom.room||to===ClaimRoom.room)return ClaimRoom.links(from,to);
   if(!enabled())return false;
   if(from===home||to===home)return (from===home?to:from)===ids.cross||(from===ids.stairs&&to===home);
   if(!owns(from)||!owns(to))return false;
   return M.step(data(lookup[from]),lookup[to]);
 }
 const verdict="The returning room kept its old number. The ward ledger lists rooms by where they were moved, not by who was sent there.";
 const receipt=()=>done()?"<p>"+verdict+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Returning Room</h3>'+receipt()+
   (State.flag(key).note?"<p>The loose strip marks a second departure. Nell was transferred through the service court, not out of the house.</p>":"")+"</section>":"";
 const objective=()=>current()&&!done()?"Follow the room that returns":null;
 const hints=[
   "The upper comb gives the starting shape and how many teeth to count. The lower link shows which way that count goes.",
   "Take the swivel and the spring jaw to the fitting bench. Use the joined tether on the upper bay reached by the count, then operate the next bay clockwise from the lower track.",
   "The wrong movement holds the mechanism after three attempts. Crouch behind the rail before trying again. A missing threshold has no shadow and its cord hangs dead."
 ];
 const homeArt=()=>enabled()?TetherArt.homeArt():"";
 const homeSpot=hs=>enabled()?hs("tether-enter",837,232,147,260,"Walk through the open service court","v-tether-enter"):"";
 const message={offset:"The jaws catch on the wrong edge.",indexed:"The original track takes the room’s weight.",
   jammed:"The clamp sticks. Hide below the rail to release it.",unready:"The marked jaw cannot turn yet.",
   "protected-room":"A weighted cord holds this bay in place."};
 let live=null,holder=null,identity=null,known=null,frame=0,last=0,exposed=0,recovered="";
 function sync(room){
   const old=State.flag(key);
   if(!live||known!==old||identity!==State.get().flags){
     live=data(room);identity=State.get().flags;known=old;last=0;
   }
   if(live.room!==room){
      live.room=room;live.covered=false;exposed=0;
   }
   return live;
 }
 function persist(){
   if(!live)return;
   known={...live,items:{...live.items},actor:{...live.actor,position:{...live.actor.position}}};State.setFlag(key,known);
 }
 function go(r){
   const now=current(),from=State.get().room,to=r==="home"?home:ids[r];
   if(!linked(from,to))return;
   if(now){sync(now);persist();}
   Rooms.goto(to);
 }
 function act(id,value){
   const room=current();if(!enabled()||!room||Popups.count()||Rooms.transitioning())return;
   const s=sync(room),e=M.layout(seed());
   let result=null,paper="";
   if(id==="jaw"||id==="swivel"){if(M.take(s,id))result="taken";}
   else if(id==="join"){if(M.assemble(s))result="fitted";}
   else if(id==="teeth"){
     if(M.inspect(s,"upper"))paper="The comb starts at the "+TetherArt.marks[e.base]+" and has "+e.teeth+" "+(e.teeth===1?"tooth.":"teeth.");
   }else if(id==="reverse"){
     if(M.inspect(s,"lower"))paper="The lower drive turns "+(e.reverse?"counterclockwise":"clockwise")+". Its second catch advances one bay clockwise.";
   }else if(id==="shift"){
     result=M.change(s,value,seed());if(["indexed","shifted","offset","jammed"].includes(result))AudioM.woodCatch();
   }else if(id==="cover"){if(M.cover(s))result="covered";}
   else if(id==="restore"){if(M.restore(s)){result="restored";AudioM.woodCatch();}}
   else if(id==="proof"&&s.next===2&&M.take(s,"witness")){
     result="filed";State.setCheckpoint(verdict);State.logEvent("survey","The room’s old number was verified.");AudioM.discover();
   }else if(id==="note"&&s.room===e.path[0]&&s.next>=2){s.note=true;result="note";AudioM.discover();}
   if(!result&&!paper)return;
   persist();Rooms.render();Game.refreshHUD();
   if(paper||message[result])RoomFeedback.show(paper||message[result]);
 }
 function paint(){
   const actor=live.actor,s=live;
   const node=holder.querySelector("[data-tether-watcher]");if(!node)return;
   const viewing=["upper","lower"].includes(s.room)||s.room===actor.room;
   const visible=viewing&&actor.room!==s.missing&&!s.covered;
   const x=632-145*actor.position.z;
   const y=(s.room==="upper"?383:s.room==="lower"?403:472)+(3.4-actor.position.x)*27;
   const tr="translate("+Math.round(x)+" "+Math.round(y)+") scale("+(s.room==="upper"?".66":s.room==="lower"?".77":"1")+")";
   if(node.getAttribute("visibility")!==(visible?"visible":"hidden"))node.setAttribute("visibility",visible?"visible":"hidden");
   if(visible&&node.getAttribute("transform")!==tr)node.setAttribute("transform",tr);
 }
 function tick(now){
   frame=0;
   if(!holder?.isConnected||!current()||!live)return;
   const dt=last?Math.min(.12,(now-last)/1000):0;last=now;
   if(!document.hidden&&!Popups.count()&&!Rooms.transitioning()&&!holder.closest("[inert],.hidden")){
     const s=sync(current());
     if(M.tickHouse(s,dt)){
       persist();Rooms.render();Game.refreshHUD();RoomFeedback.show("The empty bay returns.");return;
     }
     // Preserve the exact held actor, including its age, facing track and travel phase.
     const before=s.actor.room;
     M.patrol(s,dt);
     if(M.risk(s)){
       if(exposed===0)AudioM.woodCatch();
       exposed+=dt;
       if(exposed>=.74){
         exposed=0;recovered="The rail holds. Your tether and readings are safe.";persist();go("cross");return;
       }
     }else exposed=0;
     if(before!==s.actor.room&&s.actor.room==="lower"&&s.room==="lower"&&!s.covered)AudioM.woodCatch();
     paint();
   }
   frame=requestAnimationFrame(tick);
 }
 function suspend(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;holder=null;}
 function mount(el,id){
   suspend();if(!owns(id)||!enabled())return;
   holder=el;sync(lookup[id]);paint();
   if(recovered){RoomFeedback.show(recovered);recovered="";}
   frame=requestAnimationFrame(tick);
 }
 function scene(hs){
   const r=current(),s=enabled()?sync(r):data(r);
   return TetherArt.scene(r,s,M.layout(seed()),M,hs,{enabled:enabled(),link:to=>linked(State.get().room,to==="home"?home:ids[to])});
 }
 function previewDispatch(){
   const r="dispatch",s=data(r);
   return RoomArt.preview(()=>TetherArt.scene(r,s,M.layout(seed()),M,()=>"",{enabled:enabled(),link:to=>linked(ids.dispatch,to==="home"?home:ids[to])}));
 }
 window.addEventListener("pagehide",()=>{if(current()&&live&&identity===State.get().flags)persist();});
 const actions={"tether-enter":()=>go("cross"),
   ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["tether-to-"+r,()=>go(r)])),
   ...Object.fromEntries(["jaw","swivel","join","teeth","reverse","cover","restore","proof","note"].map(x=>["tether-"+x,()=>act(x)])),
   ...Object.fromEntries(M.bays.map((b,i)=>["tether-shift-"+i,()=>act("shift",b)]))};
 return {enabled,owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene,previewDispatch,mount,suspend};
})();
