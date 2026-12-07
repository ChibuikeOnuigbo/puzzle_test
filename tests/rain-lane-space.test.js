"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),R=require("../src/engine/RainLane"),Q=require("../src/engine/RainLaneSpace");
function walk(s,p,x,z,dt){
 let response="";
 for(let i=0;i<1200&&Math.hypot(x-p.x,z-p.z)>.09;i++){
  const yaw=Math.atan2(x-p.x,z-p.z),r=Q.move(s,p,{turn:yaw-p.yaw,forward:1},dt);
  if(r)response=r;
  if(r==="caught")return r;
 }
 a.ok(Math.hypot(x-p.x,z-p.z)<.12,JSON.stringify({s,p,x,z,dt}));
 return response;
}
test("capsule-routed feet use the real downpour masks at three movement frame rates",()=>{
 for(const wet of [0,1])for(const dt of [.016,.049,.084]){
  const s=R.restore({lane:wet},0),v=Q.spawn(s),x=wet?1.62:-1.62;
  walk(s,v,x,-2.55,dt);
  a.equal(walk(s,v,x,-.74,dt),"masked");a.equal(walk(s,v,x,.9,dt),"masked");a.equal(s.alert,0);
  walk(s,v,x,2.48,dt);walk(s,v,.12,2.85,dt);
  a.equal(s.at,5);v.yaw=0;v.pitch=Math.atan2(1.18-v.eyeY,3.71-v.z);
  a.equal(Q.pick(s,v)?.id,"letter");a.equal(R.act(s,"take"),"kept");
  walk(s,v,x,2.5,dt);walk(s,v,x,-2.52,dt);walk(s,v,0,-3.19,dt);
  a.equal(s.at,0);a.ok(s.kept);
 }
});
test("the dry grate alerts in place, depth transition catches, and constant forward input cannot cross the center wall",()=>{
 for(const dt of [.016,.049,.084]){
  const s=R.restore({lane:0},0),v=Q.spawn(s);
  for(let i=0;i<230;i++)Q.move(s,v,{forward:1},dt);
  a.equal(s.at,0);a.ok(v.z<-1.84);a.equal(Q.floor(0,0),false);
  walk(s,v,0,-2.5,dt);walk(s,v,1.62,-2.5,dt);
  a.equal(walk(s,v,1.62,-.92,dt),"heard");a.equal(s.alert,1);
  a.equal(walk(s,v,1.62,.9,dt),"caught");a.equal(s.at,0);a.equal(v.z,Q.pads[0].z);
  a.equal(Q.sight({x:-1.7,y:.75,z:.8},{x:1.7,y:.75,z:.8}),false);
 }
});
