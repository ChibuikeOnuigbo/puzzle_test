"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const A=require("../src/engine/QuietMaskWood"),C=require("../src/engine/MaskCradle");
test("the compact diffuse veneer keeps smooth tonal landmarks without high-frequency noise",()=>{
 a.equal(A.grain(-1,-1),A.grain(0,0));a.equal(A.grain(3,4),A.grain(1,1));
 const spread=new Set();
 for(let j=0;j<28;j++)for(let i=0;i<60;i++){
  const g=A.grain(i/60,j/28);
  spread.add(Math.round(g*35));a.ok(g>=0&&g<=1);
  const close=A.grain((i+.01)/60,j/28);a.ok(Math.abs(g-close)<.02);
 }
 a.ok(spread.size>=25);
});
test("veneer stays on the real table surface, has shared vertices, and is free on Low",()=>{
 const t=C.table, base=[.33,.25,.18],p=[];
 a.equal(A.surface(t,"low",base,()=>a.fail("Low shouldn't draw extra geometry")),0);
 a.equal(A.surface(t,"high",base,(v,palette)=>p.push({v,palette})),288);
 a.equal(A.surface(t,"medium",base,()=>{}),112);
 a.deepEqual(p[0].v[1],p[1].v[0]);
 a.deepEqual(p[0].palette[1],p[1].palette[0]);
 for(const q of p)for(const v of q.v){
   a.ok(v.x>=t.x0-1e-8&&v.x<=t.x1+1e-8&&v.z>=t.z0-1e-8&&v.z<=t.z1+1e-8);
   a.ok(v.y>t.height&&v.y-t.height<.004);
 }
});
