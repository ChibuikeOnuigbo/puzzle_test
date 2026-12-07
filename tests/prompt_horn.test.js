"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/PromptHorn");
const normal=(u,v)=>({x:u.y*v.z-u.z*v.y,y:u.z*v.x-u.x*v.z,z:u.x*v.y-u.y*v.x});
const diff=(a,b)=>({x:b.x-a.x,y:b.y-a.y,z:b.z-a.z});
test("lip, hollow throat and depth remain physical in all detail tiers and orientations",()=>{
 const p={x:.3,y:1.2,z:-.83};
 for(const d of [{x:-1,y:0,z:0},{x:.56,y:0,z:-1},{x:0,y:0,z:1}]){
  for(const [q,n] of [["low",8],["medium",12],["high",24]]){
   const faces=H.build(p,d,q),frame=H.frame(p,d);
   a.equal(faces.filter(v=>v.tag==="lip").length,n);
   a.equal(faces.filter(v=>v.tag==="throat").length,n);
   for(const f of faces){
    const u=normal(diff(f.v[0],f.v[1]),diff(f.v[0],f.v[2]));
    a.ok(Math.hypot(u.x,u.y,u.z)>.000002);
   }
   const dark=faces.filter(v=>v.tag==="throat")[0].v.at(-1);
   const tip=frame.at(H.X.at(-1),H.R.at(-1),0);
   a.ok(Math.hypot(dark.x-tip.x,dark.y-tip.y,dark.z-tip.z)>.30);
  }
 }
});
test("visible foil deflection never detaches the two brass mounting points",()=>{
 const p={x:0,y:1.4,z:0},d={x:1,y:0,z:0};
 for(let i=0;i<=99;i++){
   const v=H.diaphragm(p,d,(i-40)/30);
   a.deepEqual(v[0][0],H.diaphragm(p,d,0)[0][0]);
   a.deepEqual(v[1][1],H.diaphragm(p,d,0)[1][1]);
   a.ok(Math.abs(v[0][1].x-.071)<=.0160001);
 }
});
