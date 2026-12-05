"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ChimeHall.js");
const R=M.rooms;
test("canonical chime, genuine landing, separate latch and hiding, paused time, saved route",()=>{
 for(let trueDoor=0;trueDoor<3;trueDoor++)for(const pardon of [0,10,24,25,67,100]){
   let e=M.create(trueDoor,pardon);
   a.equal(e.room(),R.escape);a.equal(e.clock().allotted,pardon<25?85:90);
   a.equal(e.act("cross",trueDoor),"need-tells");
   e.act("sill",trueDoor);a.equal(e.act("cross",trueDoor),"need-tells");e.act("tap",trueDoor);
   a.equal(e.act("cross",trueDoor),"crossed");a.equal(e.room(),R.landing);
   a.equal(e.act("hide"),"blocked");a.equal(e.act("walk"),"blocked");
   e.tick(7);e=M.create(trueDoor,pardon,e.snapshot());
   a.equal(e.clock().remaining,(pardon<25?85:90)-7);
   a.equal(e.room(),R.landing);a.equal(e.closed(),false);
   a.equal(e.act("latch"),"latched");a.equal(e.act("walk"),"moved");
   const before=e.clock().remaining;
   for(const flag of ["paused","hidden","help"]){e.tick(999,{[flag]:true});a.equal(e.clock().remaining,before);}
   e=M.create(trueDoor,pardon,e.snapshot());
   a.equal(e.room(),R.cover);a.equal(e.closed(),true);
   a.equal(e.act("hide"),"escaped");a.equal(e.room(),R.escaped);
 }
});
test("observed wrong door always has two deterministic tells; either failure finds fixed tether",()=>{
 for(let trueDoor=0;trueDoor<3;trueDoor++)for(const pardon of [0,17,100]){
   for(const kind of ["copy","time"]){
     const r=M.create(trueDoor,pardon);
     for(let i=0;i<3;i++){
       a.equal(r.tells(i).length,i===trueDoor?0:3);
       r.act("sill",i);r.act("tap",i);
     }
     if(kind==="copy")a.equal(r.act("cross",(trueDoor+1)%3),"failed");
     else {
       r.act("cross",trueDoor);r.act("latch");r.act("walk");
       a.equal(r.tick(91),"failed");
     }
     a.equal(r.room(),R.retry);a.equal(r.snapshot().failed,kind);
     a.equal(r.pardon(),kind==="copy"?Math.max(0,pardon-20):pardon);
     const restored=M.create(trueDoor,r.pardon(),r.snapshot());
     a.equal(restored.room(),R.retry);a.deepEqual(restored.snapshot().inspect,[3,3,3]);
   }
 }
});
test("old canonical retreat snapshots and malformed inspection metadata remain safe",()=>{
 const legacy=M.create(1,100,{timer:{correct:1,remaining:23,retreat:true,closed:true},inspect:[9,null,2],cover:true});
 a.equal(legacy.room(),R.cover);a.equal(legacy.clock().remaining,23);
 a.deepEqual(legacy.snapshot().inspect,[0,0,2]);a.equal(legacy.act("hide"),"escaped");
 const wrong=M.create(1,25,{timer:{correct:1,remaining:70,retreat:false,closed:false},cover:true});
 a.equal(wrong.room(),R.escape);a.equal(wrong.act("hide"),"blocked");
});

test("with the stone visible, the physical route accepts a direct jamb tap without recording an Inspect step",()=>{
 const hall=M.create(1,0,null,{visibleSills:true});
 a.equal(hall.act("cross",1),"need-tells");
 a.equal(hall.act("tap",1),"tap");
 a.equal(hall.snapshot().inspect[1],2);
 const restored=M.create(1,0,JSON.parse(JSON.stringify(hall.snapshot())),{visibleSills:true});
 a.equal(restored.act("cross",1),"crossed");
});
