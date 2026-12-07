"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),C=require("../src/engine/FirstPlayActivity");

test("one input provides only one bounded window, even when a poll straddles the cutoff",()=>{
 const d=C.fresh();
 let b=C.graceMs;
 b=C.accrue(d,b,45000,"Delivery");
 b=C.accrue(d,b,48000,"Study");
 b=C.accrue(d,b,540000,"Study");
 a.equal(b,0);
 a.deepEqual(C.snapshot(d),{basis:C.basis,graceMs:90000,milliseconds:90000,chapters:{Delivery:45000,Study:45000}});
 a.equal(C.accrue(d,C.graceMs,32000,"Study"),58000);
 a.equal(d.milliseconds,122000);
});
test("passive pointer movement and synthesized events cannot extend the activity window",()=>{
 const e={isTrusted:true};
 for(const type of ["click","mouseover","visibilitychange"])a.equal(C.eventCounts({...e,type}),false);
 a.equal(C.eventCounts({...e,type:"keydown",key:"Alt"}),false);
 a.equal(C.eventCounts({type:"keydown",key:"ArrowUp",isTrusted:false}),false);
 a.equal(C.eventCounts({...e,type:"pointerdown",isPrimary:false,button:0}),false);
 a.equal(C.eventCounts({...e,type:"pointermove",movementX:3,movementY:0}),false);
 a.equal(C.eventCounts({...e,type:"pointermove",movementX:3,movementY:0},true),true);
 a.equal(C.eventCounts({...e,type:"keydown",key:"ArrowUp"}),true);
 a.equal(C.eventCounts({...e,type:"pointerdown",isPrimary:true,button:0}),true);
 a.equal(C.eventCounts({...e,type:"wheel",deltaX:0,deltaY:7}),true);
});
test("legacy or malformed activity is not retroactively estimated",()=>{
 const d={...C.fresh(),basis:"old"};
 a.equal(C.accrue(d,C.graceMs,50000,"Room"),0);
 a.equal(C.snapshot(d),null);
 a.equal(C.accrue(C.fresh(),C.graceMs,-50,"Room"),0);
});
