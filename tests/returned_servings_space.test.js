"use strict";
const test=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ReturnedServings"),S=require("../src/engine/ReturnedServingsSpace");
const s=M.initial(M.edition(3000));
test("the two world partitions admit feet only through the real portals",()=>{
 for(const b of S.holes){const z=(b.z0+b.z1)*.5;a.ok(S.canStand(s,.01,z));a.ok(!S.canStand(s,1.11,z));}
 a.ok(S.canStand(s,.97,-1.24));a.ok(!S.canStand(s,.02,-1.24));
});
test("all positions preserve a side route across the wagon passage",()=>{
 for(let stage=0;stage<3;stage++){
   const q={...s,station:stage};
   for(let z=-2.43;z<3.57;z+=.075)a.ok(S.canStand(q,1.06,z),"side route "+stage+":"+z);
 }
});
test("the camera cannot roll the wagon through its own body",()=>{
 a.equal(S.canRoll(s,{x:0,z:.30},1),false);
 a.equal(S.canRoll(s,{x:1,z:.30},1),true);
 a.equal(S.canRoll(s,{x:1,z:.30},-1),false);
 const bounds=S.swept(0,1),moved={...s,station:1};
 a.equal(S.canStand(moved,0,-1.24),true);
 a.equal(S.canStand(moved,0,-1.24,bounds),false);
 a.equal(S.canStand(moved,1,-1.24,bounds),true);
});
test("the real aim point reaches the right item but does not see it through a partition",()=>{
 const v={x:1,z:-1.12,eyeY:1.6,room:S.R},p=S.spots(s).find(o=>o.kind==="turn"&&o.n===1);
 v.yaw=Math.atan2(p.x-v.x,p.z-v.z);v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));
 a.equal(S.pick(s,v)?.n,1);a.equal(S.pick(s,{...v,room:S.N}),null);
});
