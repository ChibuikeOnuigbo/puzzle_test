"use strict";
const test=require("node:test"),a=require("node:assert/strict"),W=require("../src/engine/WalkInput");
test("the stick has a dead zone, gradual response and capped diagonal speed",()=>{
 a.deepEqual(W.vector(0,0,30),{x:0,y:0,side:0,forward:0});
 a.equal(W.vector(3,2,30).side,0);
 const near=W.vector(0,-9,30),far=W.vector(0,-21,30),limit=W.vector(0,-70,30);
 a.ok(near.forward>0&&far.forward>near.forward&&far.forward<limit.forward);
 a.equal(limit.forward,1);
 const diag=W.vector(64,-64,30);
 a.ok(diag.side>0&&diag.forward>0);a.ok(Math.abs(Math.hypot(diag.side,diag.forward)-1)<1e-12);
 a.deepEqual(W.combine(-1,-1),{forward:-1/Math.SQRT2,strafe:-1/Math.SQRT2});
 a.equal(W.vector(2,3,0).forward,0);
});
test("look smoothing preserves turns at different frame rates",()=>{
 const end=(ms,dt)=>{let left=1;for(let t=0;t<ms;t+=dt)left*=1-W.fraction(dt/1000,true);return left;};
 a.ok(Math.abs(end(240,8)-end(240,20))<1e-12);
 a.equal(W.fraction(20,true),W.fraction(.085,true));
 a.equal(W.fraction(0,true),0);
});
test("starting a deliberate drag preserves its travel across fine or coalesced pointer samples",()=>{
 const gesture=()=>({moved:0,pendingX:0,pendingY:0});
 const fold=steps=>{
   const g=gesture(),sum=[0,0];
   for(const [x,y] of steps)W.dragStep(g,x,y).forEach((d,i)=>sum[i]+=d);
   return sum;
 };
 a.deepEqual(fold([[2,0],[1,-1]]),[0,0],"four pixels still count as a tap");
 a.deepEqual(fold([[1,0],[1,-1],[1,0],[1,0],[1,-1],[1,0]]),fold([[6,-2]]));
 a.deepEqual(fold([[2,0],[-2,0],[0,2]]),[0,2],"reversed jitter does not drift");
});
