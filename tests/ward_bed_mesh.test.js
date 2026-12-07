"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),G=require("../src/engine/LongWardGeometry"),B=require("../src/engine/WardBedMesh");
test("every graphics tier uses the same three collision envelopes",()=>{
 const tiers=["low","medium","high"];
 for(let i=0;i<3;i++){
  const b=G.bed(i),m=b.parts[0],counts=[];
  const supported=(x,z)=>b.parts.slice(1).some(s=>x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1);
  for(const q of tiers){
   const faces=[];
   const n=B.draw((color,...v)=>faces.push({color,v}),b,q);
   a.equal(n,faces.length);counts.push(n);
   a.ok(faces.flatMap(p=>p.color).every(x=>Number.isFinite(x)&&x>=0&&x<=1));
   for(const [x,y,z] of faces.flatMap(p=>p.v)){
    a.ok(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(z));
    a.ok(x>=m.x0-.0001&&x<=m.x1+.0001&&z>=m.z0-.0001&&z<=m.z1+.0001,
      "rail, loose folds and caster stay inside the shared footprint");
    if(y>.025&&y<m.y0)a.ok(supported(x,z),"the under-bed lane is clear between the existing four leg colliders");
   }
   a.ok(Math.min(...faces.flatMap(p=>p.v.map(v=>v[1])))<.013,"has floor-level wheels");
   a.ok(Math.max(...faces.flatMap(p=>p.v.map(v=>v[1])))>1,"has a rail across the headboard");
  }
  a.ok(counts[0]<counts[1]&&counts[1]<counts[2],"Low really renders fewer folds and simpler fittings");
 }
});
