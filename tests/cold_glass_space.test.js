"use strict";
const test=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ColdGlass"),S=require("../src/engine/ColdGlassSpace");
test("the partition admits the body at the real opening only",()=>{
 a.ok(S.stand(0,-2.75));a.ok(!S.stand(1.1,-2.75));
 a.ok(!S.stand(.01,.72));
 for(let z=-.4;z<1.72;z+=.1)a.ok(S.stand(1.09,z));
});
test("the reverse side is reached by a walk, and its band is mirrored in world space",()=>{
 const go=(x,z,delta=false)=>S.face({x,z,room:delta?S.prep:S.bay});
 a.equal(go(0,-.29),0);a.equal(go(0,1.65),1);
 a.equal(go(1.53,.69),null);a.equal(go(0,1.55,true),null);
 for(let i=0;i<8;i++)a.equal(S.wipe(0,i).x,S.wipe(1,7-i).x);
});
test("a point cannot target the front fittings through the back pane",()=>{
 const s=M.fresh(),v={x:.85,z:1.68,eyeY:1.6,room:S.bay},p=S.cloth;
 v.yaw=Math.atan2(p.x-v.x,p.z-v.z);v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));
 a.equal(S.pick(s,v),null);
 v.z=.04;v.yaw=Math.atan2(p.x-v.x,p.z-v.z);v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));
 a.equal(S.pick(s,v)?.id,"cloth");
});
