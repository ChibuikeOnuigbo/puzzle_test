/* Native first-person route and the illustrated accessibility route use the same save. */
"use strict";
const UnheardFloorRoom=(()=>{
 const H=UnheardFloor,A=UnheardFloorArt,id="unheardfloor",home="tidecabinet",key="unheard-floor";
 const owns=r=>r===id;
 const enabled=()=>State.flag("fullSurvey")===true&&TideCabinetRoom.done()&&!State.get().ending;
 const listed=()=>enabled()?[id]:[];
 const linked=(a,b)=>enabled()&&(a===id&&b===home||b===id&&a===home);
 const done=()=>H.restore(State.flag(key)).filed;
 const objective=()=>owns(State.get().room)&&!done()?"Find which tread confirms the porter’s dispatch":null;
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Unheard Floor</h3><p>Nell did not leave at midnight. The porter’s tread receipt shows that he brought her downstairs before the dispatch bell. He held back the original record so the office could not book it as an empty delivery.</p></section>':"";
 const hints=[
   "The dispatch plaque has a number of raised bars above the three tread marks, visible before you leave the landing.",
   "Step on each marked tread in the far bay. Beside each matching shape, the witness counter holds the same count as the knocks. Return to the plaque and file the matching mark.",
   "The north passage has lower stone you can stand beneath. The south is clear enough to move quickly. A gate won’t lower around an occupied passage, and the return door never locks."
 ];
 const seed=()=>State.get().counts.code;
 const feedback={held:"Something is still in that passage.",shift:"A shutter closes; the other track is clear.",open:"The shutter rises.",
   wrong:"The tread count does not match the dispatch.",filed:"The original tread receipt slides free."};
 let source=null,s=null,actor=null,at="entry",last=null;
 const square=p=>p&&[p.x,p.z].every(Number.isFinite);
 const near=(v,e,search=at)=>{
   const points=Object.keys(H.nodes).filter(id=>{
     const q=H.point(id);
     return H.clear(s,v,q)&&(!e||Math.hypot(q.x-e.x,q.z-e.z)>.43);
   });
   return points.sort((a,b)=>{
     const u=H.point(a),w=H.point(b);
     return Math.hypot(v.x-u.x,v.z-u.z)-Math.hypot(v.x-w.x,v.z-w.z);
   })[0]||search;
 };
 function sync(){
   const raw=State.flag(key);
   if(s&&source===raw)return;
   source=raw;s={...H.restore(raw),edition:H.edition(seed())};
   actor=H.watch();
   const p=raw?.actor;
   if(square(p)&&H.fit(s,p,.23,2.05)&&H.roomAt(s,p.x,p.z)!=="entry"&&H.roomAt(s,p.x,p.z)!==s.closed){
     actor.position={x:p.x,z:p.z,y:H.perch.y};
   }
   last=null;
   if(square(raw?.view)&&[raw.view.yaw,raw.view.pitch].every(Number.isFinite)&&H.fit(s,raw.view)
       &&H.roomAt(s,raw.view.x,raw.view.z)!==s.closed){
     last={x:raw.view.x,z:raw.view.z,yaw:raw.view.yaw,pitch:Math.max(-.91,Math.min(.91,raw.view.pitch)),
        lamp:raw.view.lamp!==false,room:H.roomAt(s,raw.view.x,raw.view.z)};
   }
   at=Object.hasOwn(H.nodes,raw?.at)&&H.roomAt(s,...H.nodes[raw.at])!==s.closed?raw.at:"entry";
   const q=last||H.point(at);
   if(Math.hypot(q.x-actor.position.x,q.z-actor.position.z)<.43){
     // Prefer restoring the player exactly; a keeper may not wake inside a shoulder.
     const landing=[{x:11.87,y:H.perch.y,z:-1.92},{x:11.87,y:H.perch.y,z:1.9},H.perch].find(o=>
       Math.hypot(q.x-o.x,q.z-o.z)>.53&&H.fit(s,o,.23,2.05));
     if(landing)actor.position={...landing};
   }
   s.actor={x:actor.position.x,z:actor.position.z};
 }
 function point(id){
   const p=H.point(id);
   return {...H.start,...p,room:H.roomAt(s,p.x,p.z),lamp:true,aspect:1.55};
 }
 function persist(v=last){
   if(v)last={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,lamp:v.lamp!==false,room:v.room};
   source={...H.restore(s),at,actor:{x:actor.position.x,z:actor.position.z},view:last};
   State.setFlag(key,source);
 }
 function reset(){
   at="entry";last=null;actor=H.watch();s.actor={...actor.position};persist(null);
 }
 function repaint(message,prior){
   Rooms.render();Game.refreshHUD();
   if(prior)document.querySelector('#hotspots [data-hs="'+prior+'"]')?.focus({preventScroll:true});
   if(message)RoomFeedback.show(message);
 }
 const allowed=()=>enabled()&&owns(State.get().room)&&!Rooms.transitioning()&&!Popups.count();
 const sampleText=i=>H.names[i]+": "+s.edition.rhythm[i]+(s.edition.rhythm[i]===1?" knock":" knocks");
 function sound(sample){
   if(sample===null)return null;
   AudioM.unheardTread(s.edition.rhythm[sample]);
   return sampleText(sample);
 }
 function action(v,k){
   const result=H.act(s,v,actor.position,k);
   if(result==="filed") {
     AudioM.discover();State.logEvent("survey","Kept the porter’s real dispatch receipt");
   }else if(result==="shift"||result==="open")AudioM.woodCatch();
   return result;
 }
 function actFlat(k){
   if(!allowed())return;
   sync();const v=point(at),result=action(v,k);
   if(result==="out"){at="entry";last=null;persist(null);Rooms.goto(home);return;}
   if(result==="ignored")return;
   if(result==="filed"||result==="shift"||result==="open")persist(last);
   repaint(feedback[result],document.activeElement?.dataset?.hs);
 }
 function enter(){if(linked(State.get().room,id)&&!Popups.count())Rooms.goto(id);}
 function walk(to){
   if(!allowed())return;
   sync();if(!H.links[at].includes(to))return;
   const v=point(at),goal=point(to),focus=document.activeElement?.dataset?.hs;
   if(!H.clear(s,v,goal))return;
   let message=null;
   const n=Math.ceil(Math.hypot(goal.x-v.x,goal.z-v.z)/.058);
   for(let i=0;i<n;i++){
     H.slide(v,(goal.x-v.x)/(n-i),(goal.z-v.z)/(n-i),p=>H.fit(s,p)&&Math.hypot(p.x-actor.position.x,p.z-actor.position.z)>.41);
     v.room=H.roomAt(s,v.x,v.z);
     v.yaw=Math.atan2(actor.position.x-v.x,actor.position.z-v.z);
     v.pitch=Math.atan2(actor.position.y-1.57,Math.hypot(actor.position.x-v.x,actor.position.z-v.z));
     const result=H.advance(s,actor,v,.035);
     if(result.sample!==null)message=sound(result.sample);
     if(result.caught){reset();repaint("Back at the landing. The readings stayed.",focus);return;}
   }
   at=near(v,actor.position);last=null;persist(null);
   repaint(message||(at!==to?"The keeper fills that approach.":""),
     focus);
 }
 function firstPerson(arrival){
   if(!allowed())return;
   sync();
   if(arrival){at=near(arrival,actor.position);persist(arrival);}
   let drawn={...actor.snapshot(),facing:actor.facing,stride:actor.stride},caught=false,age=0;
   BellView.open({
     position:()=>arrival||last||point(at),state:()=>s,actor:()=>drawn,
     advance(v,dt){
       age+=dt;
       if(H.crossing(v))return {passage:"out"};
       if(H.toDresser(s,v))return {passage:"dresser"};
       const r=H.advance(s,actor,v,dt);drawn=r.actor;
       if(r.caught){caught=true;reset();return r;}
       if(r.sample!==null||age>1.18){
         at=near(v,actor.position);persist(v);age=0;
       }
       return r.sample!==null?{...r,cue:sound(r.sample)}:r;
     },
     leave(v,k,lost){
       if(window.__QA__)delete window.__unheardView;
       if(caught){repaint("Back at the landing. The readings stayed.");return;}
       if(k?.name==="dresser"&&!lost&&DressersDoubleRoom.available()){
         at="entry";last=null;persist(null);
         DressersDoubleRoom.openFromNative();return;
       }
       if(k?.name==="out"&&!lost){
         at="entry";last=null;persist(null);
         if(k.walked){
           const into={x:7.46,z:TideCabinetSpatial.passage.center+v.z-H.passage.center,
             yaw:v.yaw,pitch:v.pitch,lamp:v.lamp,room:"tidecabinet"};
           Rooms.goto(home,null,null,()=>TideCabinetRoom.resumeNative(into));return;
         }
         Rooms.goto(home);return;
       }
       at=near(v,actor.position);persist(v);
       repaint(lost?"The illustrated route is still open.":"");
     }
   },{space:H,mesh:A.mesh,title:"Walk the Unheard Floor",portrait:true,touchStrafe:true,sprint:true,
     fallback:"3D is unavailable. The illustrated route still reaches all three treads.",
     shelter:v=>H.shelter(s,v),
     use(p,v){
       if(p.name==="out")return false;
       const r=action(v,p.name);
       if(r!=="ignored"){at=near(v,actor.position);persist(v);}
       return feedback[r]||true;
     },
     trace:window.__QA__?(v,p)=>{window.__unheardView={x:v.x,z:v.z,room:v.room,yaw:v.yaw,pitch:v.pitch,
       ...H.restore(s),keeper:p?.position,frozen:p?.frozen,pace:p?.pace};}:null
   });
 }
 const actions={"tide-unheard":enter,"unheard-world":firstPerson,
   ...Object.fromEntries(Object.keys(H.fittings).map(k=>["unheard-"+k,()=>actFlat(k)])),
   ...Object.fromEntries(Object.keys(H.nodes).map(k=>["unheard-walk-"+k,()=>walk(k)]))};
 return {owns,enabled,listed,linked,done,journal,objective,hints,actions,resumeNative:firstPerson,
   scene(hs){sync();return A.map(s,at,hs);}};
})();
