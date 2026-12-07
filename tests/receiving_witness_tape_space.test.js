"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),
 S=require("../src/engine/ReceivingWitnessTapeSpace"),T=require("../src/engine/ReceivingWitnessTape");
const aim=(v,p)=>({...v,yaw:Math.atan2(p.x-v.x,p.z-v.z),pitch:Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z))});
test("the Witness Office opening is real, stable and reversible",()=>{
 const v=S.start(S.corridor);
 const lane=(x,z)=>{for(let i=0;i<350&&Math.hypot(v.x-x,v.z-z)>.051;i++){
   Object.assign(v,aim(v,{x,z,y:v.eyeY}));S.move(v,{forward:1},.017);
 }};
 lane(-1.11,1.32);a.equal(v.room,S.booth);
 lane(-1.11,3.56);a.ok(v.z<S.console.z0);
 lane(-1.11,-1.47);a.equal(v.room,S.corridor);
 const bypass={...S.start(S.corridor),x:1.90,z:-1.14};
 for(let i=0;i<200;i++)S.move(bypass,{forward:1,sprint:true},.065);
 a.equal(bypass.room,S.corridor);
});
test("every recorder control belongs to its own visible plane and is actually reachable",()=>{
 const s=T.fresh(),seat={...S.start(S.booth),z:1.92};
 for(const lane of S.deck){
  for(const o of Object.values(lane).filter(v=>v.id)){
   const v={...seat,x:o.x};a.equal(S.pick(aim(v,o),s),o);
  }
 }
 a.equal(S.pick(aim({...S.start(S.booth),x:.07,z:2.15},S.read),s),S.read);
 a.equal(S.pick(aim({...S.start(S.corridor),x:1.2,z:-1.63},S.take),s),null);
 s.filed=true;a.equal(S.pick(aim({...S.start(S.corridor),x:1.2,z:-1.63},S.take),s),S.take);
});

test("floor reel sits in walkable staff space, has its own closer aim, and cannot be used through the front wall",()=>{
 const st=T.fresh(),v={...S.start(S.corridor),x:1.19,z:-1.87};
 a.equal(S.walk(S.debris.x,S.debris.z),true);
 a.equal(S.pick(aim(v,S.debris),st),S.debris);
 a.equal(S.pick(aim(v,S.debris),st,true),null);
 a.equal(S.pick(aim(v,S.debrisMoved),st,true),S.debrisMoved);
 const other={...v,room:S.booth,z:.3};
 a.notEqual(S.pick(aim(other,S.debris),st),S.debris);
 a.notEqual(S.pick(aim({...v,x:-1.75},S.debris),st),S.debris);
});
