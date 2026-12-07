"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const B=require("../src/engine/BorrowedOutline"),W=require("../src/engine/OutlineWalk"),D=require("../src/engine/DreamPracticalLight");
const Art=vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../js/outline-walk-art.js"),"utf8")+"\nOutlineWalkArt;",{BorrowedOutline:B,OutlineWalk:W,DreamPracticalLight:D});
test("the lantern’s emitted light, visible lens and geometric projection originate at one real point",()=>{
 for(const q of ["low","medium","high"]){
  const m=Art.mesh(q),both=m.activePracticals({s:{mask:3}}),off=m.activePracticals({s:{mask:0}});
  a.equal(both.length,2);a.equal(off.length,0);
  for(const i of [0,1]){
   const lit=m.activePracticals({s:{mask:1<<i}});a.equal(lit.length,1);
   const L=lit[0],{x,y,z}=B.lamps[i];a.deepEqual([L.x,L.y,L.z],[x,y,z]);
   a.ok(Math.abs(Math.hypot(...L.axis)-1)<1e-9);
   const {pos}=m.buildMesh({s:{mask:1<<i,slot:4,open:false,filed:false},ed:B.edition(11)});
   let corners=0;
   for(let k=0;k<pos.length;k+=3)if(Math.abs(pos[k+2]-z)<.001&&Math.abs(Math.abs(pos[k]-x)-.104)<.001&&Math.abs(Math.abs(pos[k+1]-y)-.11)<.001)corners++;
   a.ok(corners>=4,"a visible lens faces the stage at the projection origin");
   const caster={x:0,y:1.65,z:2.5},projected=B.proj(L,caster);
   a.deepEqual({...projected},{...B.proj(B.lamps[i],caster)});
  }
 }
});
