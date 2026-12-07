"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),G=require("../src/engine/CagedPendant");
test("all tiers form supported, closed local lamp meshes with bounded vertex cost",()=>{
 const size=[];
 for(const q of ["low","medium","high"]){
   const p={x:1.24,y:2.56,z:-2.19},faces=[];
   a.equal(G.build({...p,roof:2.9,q},(c,...v)=>faces.push({c,v})),true);
   const v=faces.flatMap(s=>s.v);
   a.ok(v.every(([x,y,z])=>Math.hypot(x-p.x,z-p.z)<.218&&y>=2.419&&y<=2.9));
   a.ok(v.some(([,y])=>y>2.893),"ceiling canopy reaches the ceiling");
   a.ok(v.some(([,y])=>y<2.43),"the guard meets the shaped lens base");
   a.ok(faces.every(f=>f.v.length===4&&f.c.every(x=>x>=0&&x<=1)));
   size.push(faces.length);
 }
 a.ok(size[0]<size[1]&&size[1]<size[2]&&size[2]<255);
});
test("changing the lamp glass shade does not move the rig or break its source",()=>{
 const get=cool=>{const out=[];G.build({x:0,y:2.58,z:0,q:"high",cool},(c,...v)=>out.push({c,v}));return out;};
 const warm=get(false),cool=get(true);
 a.deepEqual(warm.map(o=>o.v),cool.map(o=>o.v));
 a.notDeepEqual(warm.map(o=>o.c),cool.map(o=>o.c));
 a.equal(G.build({x:0,y:2.86,z:0},()=>{}),false);
});
