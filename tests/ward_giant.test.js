"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const W=require("../js/ward-giant"),M=require("../src/engine/LongWard");
test("each compass wedge is reachable, and reduced motion selects the same idle view",()=>{
 const actor={position:{x:0,z:0},facing:0,distance:.33*W.cycle};
 for(let i=0;i<8;i++){
  const a1=i*Math.PI/4,view={x:Math.sin(a1)*2,z:Math.cos(a1)*2};
  a.equal(W.frameIndex(view,actor),i+32);a.equal(W.frameIndex(view,actor,true),i);
 }
});
test("the actual visible ward patrol is continuous at all four timings",()=>{
 for(const t of [0,2.3,5,6.6,9.1,18.2]){
  const l=M.patrolPose(t-1e-5),r=M.patrolPose(t+1e-5);
  a.ok(Math.hypot(l.x-r.x,l.z-r.z)<.0002,"no teleport at route boundary "+t);
  a.ok(r.distance>=l.distance&&r.distance-l.distance<.0002,"continuous walk distance "+t);
 }
 const s=M.fresh(0);const q=M.tick(s,.05);a.ok(q.near);
 const stable=M.patrolPose(s.stalker.active);M.tick(s,10,{hidden:true});
 a.deepEqual(M.patrolPose(s.stalker.active),stable);
});

test("one sole stays planted independent of the other foot across the entire gait",()=>{
 for(let i=0;i<1000;i++){
  const f=W.gait(i/1000),n=W.gait((i+.25)/1000);
  a.equal(f.feet.filter(v=>v.plant).length,1);
  for(const [j,boot] of f.feet.entries()){
   a.ok(Math.abs(boot.depth)<=.15500001&&boot.lift>=0&&boot.lift<=.153);
   if(boot.plant&&n.feet[j].plant){
    a.equal(boot.lift,0);
    a.ok(Math.abs(n.feet[j].depth-boot.depth+W.cycle*.25/1000)<1e-10);
   }
  }
  a.ok(f.body>=-4&&f.body<=0,"silhouette never clips the cap");
 }
});
test("all gait bins are reachable without exceeding the atlas bounds",()=>{
 const view={x:0,z:2},position={x:0,z:0};
 const bins=new Set(Array.from({length:1000},(_,i)=>W.frameIndex(view,{position,distance:W.cycle*i/1000,facing:0})));
 a.equal(bins.size,W.poseCount-1);
 for(const n of bins)a.ok(n>0&&n<W.frameCount);
});
