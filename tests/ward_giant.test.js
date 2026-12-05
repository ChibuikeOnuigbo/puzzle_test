"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const W=require("../js/ward-giant"),M=require("../src/engine/LongWard");
test("each compass wedge is reachable, and reduced motion selects the same idle view",()=>{
 const actor={position:{x:0,z:0},facing:0,stride:2};
 for(let i=0;i<8;i++){
  const a1=i*Math.PI/4,view={x:Math.sin(a1)*2,z:Math.cos(a1)*2};
  a.equal(W.frameIndex(view,actor),i+16);a.equal(W.frameIndex(view,actor,true),i);
 }
});
test("the actual visible ward patrol is continuous at all four timings",()=>{
 for(const t of [0,2.3,5,6.6,9.1,18.2]){
  const l=M.patrolPose(t-1e-5),r=M.patrolPose(t+1e-5);
  a.ok(Math.hypot(l.x-r.x,l.z-r.z)<.0002,"no teleport at route boundary "+t);
 }
 const s=M.fresh(0);const q=M.tick(s,.05);a.ok(q.near);
 const stable=M.patrolPose(s.stalker.active);M.tick(s,10,{hidden:true});
 a.deepEqual(M.patrolPose(s.stalker.active),stable);
});
