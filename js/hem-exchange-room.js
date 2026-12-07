/* The full native encounter and the mapped room view use one save state. */
"use strict";
const HemExchangeRoom=(()=>{
 const H=HemExchange,art=HemExchangeArt,key="hem-exchange",room="hemhall",home="buttondesk";
 const owns=r=>r===room;
 const enabled=()=>State.flag("fullSurvey")===true&&ButtonLedgerRoom.done()&&!State.get().ending;
 const done=()=>H.restore(State.flag(key)).filed;
 const listed=()=>enabled()?[room]:[];
 const linked=(a,b)=>enabled()&&(a===room&&b===home||b===room&&a===home);
 const seed=()=>State.get().counts.code;
 const escapeCue=()=>"Back beneath the lintel."+(s.strip?" You kept both pieces.":s.guide?" You kept the guide strip.":"");
 const receipt="The returned strip belongs to Nell’s coat, not the later replacement. The porter kept the signed half behind the screen while the office listed her coat as already delivered.";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Hem Exchange</h3><p>'+receipt+'</p></section>':"";
 const objective=()=>owns(State.get().room)&&!done()?"Find the other half of the hem":null;
 const hints=[
   "Take the torn paper at the vestibule. Its broken edge is the reference for the hanging strips.",
   "The porter can’t move while you hold him in the light. The south aisle rejoins the vestibule, and the low lintel shelters you.",
   "Turn the screen at its low handle if you need cover. Bring the matching strip back to the vestibule slot."
 ];
 const homeArt=()=>enabled()?'<g id="v_hem-enter" data-wall-frame="1090,239,148,284">'+art.door(1090,239,148,284)+'</g>':"";
 const homeSpot=hs=>enabled()?hs("hem-entry",1082,234,164,296,"Follow the open passage to the hem exchange","v_hem-enter"):"";
 let source=null,s=null,actor=null,at="entry";
 function sync(){
   const raw=State.flag(key);
   if(s&&source===raw)return;
   source=raw;s={...H.restore(raw),seed:H.edition(seed()),actor:null};
   at=Object.hasOwn(H.stops,raw?.at)?raw.at:"entry";
   actor=H.keeper();
   const p=raw?.actor;
   if(p&&[p.x,p.z].every(Number.isFinite)&&H.solidPoint(s,p,.22,2.06)){
     actor.position={...actor.position,x:p.x,z:p.z};
   }
   const [x,z]=H.stops[at];
   if(Math.hypot(x-actor.position.x,z-actor.position.z)<.46)actor=H.keeper();
   s.actor={...actor.position};
 }
 function point(id){const [x,z]=H.stops[id];return {...H.spawn,x,z,room:H.floor(s,x,z),lamp:true,aspect:1.5};}
 function persist(){
   source={...H.restore(s),at,actor:{x:actor.position.x,z:actor.position.z}};
   State.setFlag(key,source);
 }
 function repaint(msg,priorFocus){
   Rooms.render();Game.refreshHUD();
   if(priorFocus)document.querySelector('#hotspots [data-hs="'+priorFocus+'"]')?.focus({preventScroll:true});
   if(msg)RoomFeedback.show(msg);
 }
 function allowed(){return enabled()&&owns(State.get().room)&&!Rooms.transitioning();}
 function enter(){if(linked(State.get().room,room)&&!Popups.count())Rooms.goto(room);}
 function walk(to){
   if(!allowed()||Popups.count())return;
   sync();if(!H.routes[at].includes(to))return;
   const v=point(at),goal=point(to),steps=Math.ceil(Math.hypot(goal.x-v.x,goal.z-v.z)/.081),focus=document.activeElement?.dataset?.hs;
   for(let i=0;i<steps;i++){
     const n=steps-i;
     H.slide(v,(goal.x-v.x)/n,(goal.z-v.z)/n,(x,z)=>H.solidPoint(s,{x,z})&&Math.hypot(x-actor.position.x,z-actor.position.z)>=.40);
     v.room=H.floor(s,v.x,v.z);
     v.yaw=Math.atan2(actor.position.x-v.x,actor.position.z-v.z);
     v.pitch=Math.atan2(actor.position.y-1.57,Math.hypot(actor.position.x-v.x,actor.position.z-v.z));
     if(H.advance(s,actor,v,.04).caught){
       at="entry";actor=H.keeper();persist();repaint(escapeCue(),focus);return;
     }
   }
   if(Math.hypot(v.x-goal.x,v.z-goal.z)>.14){persist();repaint("The porter stands in that opening.",focus);return;}
   at=to;persist();repaint("",focus);
 }
 const messages={guide:"The guide edge is cut, not printed.",wrong:"The edges overlap. That half belongs to another coat.",
   strip:"The torn edges fit.",filed:"You kept the porter’s signed half.",held:"The screen won’t drop while the rail is occupied.",
   covered:"The cloth drops into its track.",clear:"The cloth folds above the gap."};
 function action(v,id){
   const result=H.act(s,v,id,seed());
   if(result==="filed"){
     State.logEvent("survey","Joined the signed hem at the porter’s vestibule");
     AudioM.discover();
   }else if(["guide","covered","strip","clear"].includes(result))AudioM.woodCatch();
   if(!["ignored","exit","held"].includes(result)){
     at=nearStop(v);persist();
   }
   return result;
 }
 function flat(id){
   if(!allowed()||Popups.count())return;
   sync();
   const r=action(point(at),id);
   if(r==="exit"){at="entry";persist();Rooms.goto(home);return;}
   if(r!=="ignored")repaint(messages[r],document.activeElement?.dataset?.hs);
 }
 function nearStop(v){
   const canSnap=id=>{
     const [x,z]=H.stops[id];
     if(H.floor(s,x,z)!==v.room||Math.hypot(actor.position.x-x,actor.position.z-z)<.41)return false;
     const n=Math.ceil(Math.hypot(v.x-x,v.z-z)/.08)||1;
     for(let i=1;i<=n;i++)if(!H.solidPoint(s,{x:v.x+(x-v.x)*i/n,z:v.z+(z-v.z)*i/n}))return false;
     return true;
   };
   return Object.keys(H.stops).filter(canSnap)
     .sort((u,w)=>Math.hypot(v.x-H.stops[u][0],v.z-H.stops[u][1])-Math.hypot(v.x-H.stops[w][0],v.z-H.stops[w][1]))[0]||at;
 }
 function firstPerson(){
   if(!allowed()||Popups.count())return;
   sync();let snapshot={room:"hall",position:{...actor.position},facing:actor.facing||0,stride:actor.stride||0},caught=false;
   BellView.open({
     position:()=>point(at),state:()=>s,actor:()=>snapshot,
     advance(v,dt){
       const result=H.advance(s,actor,v,dt);
       if(result.caught){
         caught=true;at="entry";actor=H.keeper();persist();return result;
       }
       snapshot=result.actor;return result;
     },
     leave(v,pick,lost){
       if(window.__QA__)delete window.__hemView;
       if(!caught)at=nearStop(v);
       if(pick?.name==="leave"&&!lost){at="entry";persist();Rooms.goto(home);return;}
       persist();repaint(caught?escapeCue():lost?"The view ended. The mapped passage is still open.":"");
     }
   },{space:H,mesh:art.mesh,portrait:true,sprint:true,touchStrafe:true,title:"Walk the Hem Exchange",
     fallback:"3D is unavailable. The mapped passage is fully playable.",
     shelter:v=>H.refuge(s,v),
     use(pick,v){
       if(pick.name==="leave")return false;
       const r=action(v,pick.name);return messages[r]||true;
     },
     trace:window.__QA__?(v,q)=>{window.__hemView={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,room:v.room,
       ...H.restore(s),keeper:q?.position,frozen:q?.frozen,pace:q?.pace,frame:q?HemKeeperFrames.index(v,q):null};}:null
   });
 }
 const actions={"hem-entry":enter,"hem-world":firstPerson,
   ...Object.fromEntries(Object.keys(H.fittings).map(id=>["hem-"+id,()=>flat(id)])),
   ...Object.fromEntries(Object.keys(H.stops).map(id=>["hem-walk-"+id,()=>walk(id)]))};
 return {owns,enabled,listed,linked,done,objective,hints,homeArt,homeSpot,journal,actions,
   scene(hs){sync();return art.scene(s,at,actor.position,hs);}};
})();
