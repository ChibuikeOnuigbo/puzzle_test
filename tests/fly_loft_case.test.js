"use strict";
const C=require("../src/engine/FlyLoftCase"),F=require("../src/engine/FlyLoftFloor"),test=require("node:test"),a=require("node:assert/strict");
test("visible marks choose one upper rest, poor physical fit and distant pokes don't advance it",()=>{
 for(let n=0;n<48;n++){
   const s=C.restore(n),right=C.rail[s.e.correct],wrong=(s.e.correct+1)%3;
   a.equal(s.e.mark,s.e.order[s.e.correct]);
   a.equal(C.take(s,right),"blocked");a.equal(C.take(s,C.lower),"held");
   a.equal(C.seat(s,C.lower,wrong),"blocked");a.equal(C.read(s,C.note),"blocked");
   // For this rule-only check place the physically validated route end.
   s.held={...right,angle:0};a.equal(C.seat(s,right,s.e.correct),"blocked");
   s.held={...C.rail[wrong]};a.equal(C.seat(s,C.rail[wrong],wrong),"loose");
   s.held={...right};a.equal(C.seat(s,right,s.e.correct),"seated");
   a.equal(C.read(s,C.lower),"blocked");a.equal(C.read(s,C.note),"kept");
   const saved=C.restore(n,C.save(s));a.equal(saved.kept,true);a.equal(saved.held,null);
 }
});
test("loss or a mode change never confiscates a required item or leaves it embedded",()=>{
 const s=C.restore(1),a0=C.lower;
 a.equal(C.take(s,a0),"held");a.equal(C.release(s),true);a.equal(C.take(s,a0),"held");
 a.equal(C.restore(1,C.save(s)).held,null);
 for(let i=0;i<3;i++)a.ok(F.land(C.rail[i],C.rail[i].x,C.rail[i].z));
});
