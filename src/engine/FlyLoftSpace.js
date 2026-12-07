/* Unified floor contact and carry controller. The overview uses the same
 * swept staff as the first-person view; its path is not a teleport. */
"use strict";
const FlyLoftSpace=((F,R,C,AI)=>{
 const room="flyloft",key="fly-loft",eye=1.54,enemyEye=1.53,tau=2*Math.PI,bounds=F.bounds;
 const P=(x,y,z)=>({x,y,z}),ground=(i)=>({...R.ground[i]});
 const origin=ground(0),loader=ground(4),perch=ground(5),stageHeight=F.deck.y;
 const takePlace={...C.lower},stairTurn=P(-2.06,stageHeight,2.135),turnClear=P(-1.70,stageHeight,2.135);
 const rests=C.rail.map(p=>P(p.x,p.y,p.z));
 const readPlace=P(C.note.x,C.note.y,C.note.z-.24);
 const exitSpec={dock:{p:P(-2.07,1.24,bounds.z0+.041),stand:origin,label:"Back to the Scenery Dock"},
    loader:{p:P(.78,1.21,bounds.z1-.06),stand:loader,label:"Down to the Glass Siding"},
    audience:{p:P(1.78,1.23,bounds.z0+.054),stand:P(1.78,0,-3.21),label:"Enter the Audience Gallery"}};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 const radius={r:.172,h:1.7},enemyFoot=p=>P(p.x,p.y-enemyEye,p.z);
 const number=v=>Number.isFinite(v)?v:0;
 const angleDelta=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
 const live=(t)=>t.case.seated&&!t.case.kept;
 const safe=(p)=>p.y<.08&&(p.z<-2.95&&p.x<-1.65||p.z>2.57&&Math.abs(p.x-.78)<.35);
 function fresh(seed,state){
  const q=C.restore(seed,state);
  return {case:q,actor:new AI({position:R.reach(perch),room,speed:1.54,hearingRadius:19,memorySeconds:3.7,
      unseenPace:{delay:2,ramp:1.05,creep:.22}}),clock:0,lastSound:-2,rattle:0,lastFeet:null,
      actorPath:null,actorNext:-1,caught:false,cue:false,stride:0,facing:-.8,job:null};
 }
 function initial(){return {...origin,yaw:0,pitch:0,eyeY:eye,lamp:true,room,aspect:16/9,watch:false};}
 function set(v,p,dt){
  v.x=p.x;v.y=p.y;v.z=p.z;v.support=p.support;
  const target=p.y+eye;
  if(dt===undefined)v.eyeY=target;
  else v.eyeY=Math.max(target-.09,Math.min(target+.09,v.eyeY+(target-v.eyeY)*Math.min(1,dt*19)));
 }
 function tryMove(t,v,dx,dz,dt){
  const next=F.move(v,dx,dz);
  if(live(t)&&next!==v){
   const actor=enemyFoot(t.actor.position),before=distance(v,actor),after=distance(next,actor);
   if(Math.abs(next.y-actor.y)<.35&&after<.345&&after<before){set(v,v,dt);return false;}
  }
  if(t.case.held&&next!==v){
   const old=t.case.held;
   if(C.carry(t.case,v,next,0)===old){set(v,v,dt);return false;}
  }
  set(v,next,dt);return true;
 }
 function move(t,v,input,dt){
  v.yaw=(v.yaw+number(input.turn)+tau)%tau;
  v.pitch=Math.min(1.21,Math.max(-1.22,v.pitch+number(input.pitch)));
  const u=number(input.forward),w=number(input.strafe),norm=Math.hypot(u,w)||1;
  if(t.caught||!u&&!w){set(v,v,dt);return;}
  const max=Math.min(1,norm)*Math.min(.085,Math.max(0,dt))*(t.case.held?1.46:2.24);
  const dx=max*(Math.sin(v.yaw)*u+Math.cos(v.yaw)*w)/norm,dz=max*(Math.cos(v.yaw)*u-Math.sin(v.yaw)*w)/norm;
  if(!tryMove(t,v,dx,dz,dt)&&dx&&dz)if(!tryMove(t,v,dx,0,dt))tryMove(t,v,0,dz,dt);
 }
 function turnStaff(t,v,target,h=.126){
  const a=t.case.held;if(!a)return false;
  const d=angleDelta(target,a.angle);
  return Math.abs(d)<.012||C.carry(t.case,v,v,Math.min(h,Math.max(-h,d)))!==a;
 }
 const pathTo=(a,b)=>R.search(a,b);
 function queue(t,v,id,arg){
  if(t.job||t.caught)return false;
  const to=arg??({take:takePlace,note:readPlace,dock:origin,loader})[id];
  if(to==null)return false;
  let phase=[],here=v;
  const walk=(p)=>{
   const sub=pathTo(here,p);if(!sub.length)return false;
   phase.push(...sub.map(to=>({to})));here=p;return true;
  };
  if(id.startsWith("slot")&&t.case.held){
   if(v.y<stageHeight-.018){
    if(!walk(stairTurn)||!walk(turnClear))return false;
    phase.push({turn:Math.PI/2});
   }else if(Math.abs(angleDelta(t.case.held.angle,Math.PI/2))>.035){
    if(!walk(turnClear))return false;
    phase.push({turn:Math.PI/2});
   }
  }
  if(!walk(to))return false;
  t.job={id,phase,age:0,n:0};return true;
 }
 function pathStep(t,v,dt){
  const job=t.job;if(!job)return null;
  const p=job.phase[job.n];
  if(!p){t.job=null;return job.id;}
  if(p.turn!==undefined){
   if(Math.abs(angleDelta(t.case.held?.angle??p.turn,p.turn))<.014){job.n++;job.age=0;}
   else if(turnStaff(t,v,p.turn,dt*1.82))job.age=0;
   else job.age+=dt;
  }else{
   const x=p.to.x-v.x,z=p.to.z-v.z,d=Math.hypot(x,z),begin=P(v.x,v.y,v.z);
   if(d<.009&&Math.abs(p.to.y-v.y)<.022){job.n++;job.age=0;}
   else{
    const step=Math.min(d,dt*(t.case.held?1.64:2.27));
    if(!v.watch)v.yaw=Math.atan2(x,z);
    if(d>.0001)tryMove(t,v,x*step/d,z*step/d,dt);
    job.age=distance(begin,v)>.0002?0:job.age+dt;
   }
  }
  if(job.age>.68){t.job=null;return "blocked";}
  return null;
 }
 function tick(t,v,dt){
  if(t.caught||!live(t))return t.caught?{caught:true}:{};
  t.clock+=dt;t.rattle=Math.max(0,t.rattle-dt);
  let ring=false;
  const a=t.actor,before=a.position,prev=enemyFoot(before);
  const protectedPlace=safe(v);
  if(v.watch){v.yaw=Math.atan2(before.x-v.x,before.z-v.z);v.pitch=Math.atan2(before.y-v.eyeY,Math.hypot(before.x-v.x,before.z-v.z));}
  if(protectedPlace){a.target=null;a.noises=[];a.unseenSeconds=0;return {};}
  const cam=P(v.x,v.eyeY,v.z),forward=P(Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch));
  if(t.clock-t.lastSound>.51){
   const tray=rests[t.case.e.correct],volume=R.soundTransfer(prev,tray);
   if(volume>.08)a.hear({position:R.reach(tray),room,loudness:volume*2.15,kind:"ringing cue tray"});
   if(t.lastFeet&&distance(t.lastFeet,v)>.12){
    const step=R.soundTransfer(prev,v);
    if(step>.13)a.hear({position:cam,room,loudness:step*1.22,kind:"footstep"});
   }
   t.lastFeet=P(v.x,v.y,v.z);t.lastSound=t.clock;
   t.rattle=.27;ring=distance(tray,v)<4.2;
  }
  const LOS=(x,y)=>!F.occluded(x,y);
  const snapshot=a.update(dt,{camera:{position:cam,forward,fovY:1.19,aspect:v.aspect||1.65},
     flashlight:{enabled:v.lamp===true,range:6.4,halfAngle:.58},player:{position:cam,room},
     hasLineOfSight:LOS,waypoint(pos,target){
        const start=enemyFoot(pos),bands=F.groundAt(target.x,target.z);
        const y=bands.reduce((a,b)=>Math.abs(a.y+eye-target.y)<Math.abs(b.y+eye-target.y)?a:b).y,end=P(target.x,y,target.z);
        if(t.clock>t.actorNext){
         t.actorPath=R.search(start,end,radius);t.actorNext=t.clock+.4;
        }
        const trail=t.actorPath;
        if(trail?.length>1&&distance(trail[0],start)<.075)trail.shift();
        return trail?.length?R.reach(trail[0]):a.position;
     },nextPosition(p,old){
        const res=F.move(enemyFoot(old),p.x-old.x,p.z-old.z,radius);
        return safe(res)?false:R.reach(res);
     }});
  const now=enemyFoot(snapshot.position),step=Math.hypot(now.x-prev.x,now.z-prev.z);
  t.stride+=step;if(step>.0006)t.facing=Math.atan2(now.x-prev.x,now.z-prev.z);
  if(!a.frozen&&distance(cam,a.position)<.38&&LOS(cam,a.position)){t.caught=true;t.job=null;return {caught:true};}
  if(t.clock>.31&&!t.cue){t.cue=true;return {ring,cue:"The tray keeps ringing. A sole scrapes below the boards."};}
  return {ring};
 }
 const nearExit=(v,p)=>distance(v,p)<1.06;
 const at=(p,h)=>P(p.x,p.y+h,p.z);
 function controls(t){
  const items=Object.entries(exitSpec).filter(([id])=>id!=="audience"||t.case.kept).map(([id,v])=>({id,...v,apt:.37,reach:1.39}));
  if(!t.case.seated&&!t.case.held)items.push({id:"take",p:at(takePlace,1.06),label:"Pick up the marked cue staff",apt:.18,reach:.61,stand:takePlace});
  if(t.case.held)rests.forEach((stand,i)=>items.push({id:"slot"+i,stand,p:P(stand.x,stand.y+1.105,2.342),label:"Fit the staff to the "+t.case.e.order[i]+" rest",apt:.095,reach:.66}));
  if(t.case.seated&&!t.case.kept)items.push({id:"note",p:P(C.note.x,C.note.y+1.25,C.note.z-.069),label:"Read the original cue slip",apt:.19,reach:.70,stand:readPlace});
  return items;
 }
 function pick(t,v){
  const cam=P(v.x,v.eyeY,v.z),b=P(Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch));
  return controls(t).map(k=>{
    const d=P(k.p.x-cam.x,k.p.y-cam.y,k.p.z-cam.z),dot=d.x*b.x+d.y*b.y+d.z*b.z;
    const off=Math.sqrt(Math.max(0,d.x*d.x+d.y*d.y+d.z*d.z-dot*dot));
    return {k,dot,off};
  }).filter(({k,dot,off})=>dot>.025&&dot<k.reach&&off<k.apt&&!F.occluded(cam,k.p))
    .sort((a,b)=>a.off-b.off||a.dot-b.dot)[0]?.k||null;
 }
 function act(t,v,id){
  if(id==="take")return C.take(t.case,v);
  if(id==="drop")return C.release(t.case)?"set down":"blocked";
  if(id==="note")return C.read(t.case,v);
  if(id.startsWith("slot"))return C.seat(t.case,v,Number(id.slice(4)));
  if(exitSpec[id]&&(id!=="audience"||t.case.kept))return nearExit(v,exitSpec[id].stand)?id:"blocked";
  return "blocked";
 }
 const actor=t=>live(t)?{position:t.actor.position,feet:t.actor.position.y-enemyEye,facing:t.facing,stride:t.stride,room,frozen:t.actor.frozen}:null;
 return Object.freeze({fresh,initial,move,turnStaff,controls,pick,tick,queue,pathStep,act,actor,safe,key,room,bounds,
    origin,loader,readPlace,rests,takePlace,stairTurn,turnClear,stageHeight,exitSpec});
})(...(typeof module==="object"&&module.exports?[require("./FlyLoftFloor"),require("./FlyLoftRoute"),require("./FlyLoftCase"),require("./EntityAI")]:
   [FlyLoftFloor,FlyLoftRoute,FlyLoftCase,EntityAI]));
if(typeof module==="object"&&module.exports)module.exports=FlyLoftSpace;
