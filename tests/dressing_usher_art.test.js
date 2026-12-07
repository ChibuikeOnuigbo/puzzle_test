"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const S=require("../js/dressing-usher-art");
test("the original usher has thirty-two shots, no front mask on a rear frame and one floor plane",()=>{
 const poses=Array.from({length:32},(_,i)=>S.design(i));
 a.equal(new Set(poses.map(p=>p.id)).size,32);
 a.ok(poses.slice(12,24).every(p=>!p.face));
 a.ok(poses.slice(0,8).every(p=>p.face));
 a.ok(poses.every(p=>p.floor===108));
 a.equal(S.design(-1).phase,3);
 a.ok(Math.abs(S.design(4).profile-S.design(28).profile)<1e-10);
 a.equal(S.design(21).footA,S.design(5).footA);
});
