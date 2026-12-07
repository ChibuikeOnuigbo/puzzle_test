"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),E=require("../src/engine/OrchardEnvironment");
const mesh=f=>{const out=[];f((c,...p)=>out.push({c,p}));return out;};
test("the planar, depth-tested film remains within the water and below every plank",()=>{
 const b=E.bounds;let last=0;
 for(const q of ["low","medium","high"]){
  for(const t of [-2,0,.25,3.27,7,45,1e9,NaN]){
   const marks=mesh(emit=>E.flume(t,q,false,{x:5.1,z:2.23},emit));
   a.ok(marks.length>=last&&marks.length<=64);
   a.ok(marks.every(({c,p})=>c.every(n=>n>=0&&n<=1)&&p.length===4&&p.every(([x,y,z])=>Number.isFinite(x+y+z)&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&y>b.level&&y<0)));
  }
  last=mesh(emit=>E.flume(0,q,false,{x:5.1,z:2.23},emit)).length;
 }
});
test("flow translates over time, reduced motion fixes the phase, and the wake really follows the actor",()=>{
 const run=(t,calm,x)=>mesh(emit=>E.flume(t,"high",calm,{x,z:2.3},emit));
 a.notDeepEqual(run(0,false,4),run(1,false,4));
 a.deepEqual(run(0,true,4),run(92,true,4));
 a.deepEqual(run(1,false,4).slice(0,24),run(1,false,5).slice(0,24));
 a.notDeepEqual(run(1,false,4).slice(24),run(1,false,5).slice(24));
});
test("tree crowns and rooted trunks stay outside the playable bank and board strip",()=>{
 let n=0;
 for(const q of ["low","medium","high"]){
  const wood=mesh(emit=>E.forest(q,emit));
  a.ok(wood.length>n&&wood.length<850);n=wood.length;
  a.ok(wood.some(({p})=>p.some(([,y])=>y===-.043)));
  for(const {p,c} of wood){
   a.ok(p.every(([x,y,z])=>Number.isFinite(x+y+z)&&Math.abs(z)>3.0));
   a.ok(c.every(n=>n>=0&&n<=1));
  }
 }
});
