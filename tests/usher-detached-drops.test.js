"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const D=require("../src/engine/UsherDrops");
const actor=(x,room="east",facing=0)=>({position:{x,y:0,z:.13},room,facing,phase:.65});
const v=(s,q="high")=>D.view(s,q);
const run=(s,n,p,closed,clear)=>{for(let i=0;i<n;i++) D.step(s,.03,p,closed,clear);};
test("a detached drop falls in the room instead of following a sudden actor move",()=>{
 const s=D.fresh();run(s,10,actor(0));
 const before=v(s).air[0];a.ok(before.z>.13&&before.y>1.1);
 run(s,4,actor(2.2,"wet",2.1));
 const after=v(s).air[0];
 a.ok(after.x<.08,"leave it beside the original footstep");
 a.ok(after.y<before.y);
 run(s,17,actor(2.2,"wet",2.1));
 const traces=v(s).ground;
 a.ok(traces.some(g=>g.room==="east"&&g.x<.09&&g.y===.018));
 a.ok(traces.every(d=>d.fade>=0&&d.fade<=1));
});
test("draw caps, reduction step and erased rooms leave macroscopic movement untouched",()=>{
 const s=D.fresh();run(s,90,actor(0));const high=v(s),low=v(s,"low");
 a.ok(high.ground.length>low.ground.length);
 a.ok(low.air.length<=1&&low.ground.length<=1);
 const snap=JSON.stringify(s);D.step(s,0,actor(0));a.equal(JSON.stringify(s),snap);
 run(s,1,actor(1,"wet"),"east");a.equal(s.air.some(d=>d.room==="east"),false);
 a.equal(s.ground.some(d=>d.room==="east"),false);
 run(s,8,actor(1,"wet"),null,()=>false);a.equal(s.ground.length,0);
 run(s,30,actor(1,"wet"));a.ok(v(s).ground.length>0);
 run(s,125,null);a.equal(v(s).air.length,0);a.equal(v(s).ground.length,0);
});
