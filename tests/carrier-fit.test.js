"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),C=require("../src/engine/CarrierFit");
test("the folded board is not a seatable object in any frame",()=>{
 for(let n=50;n<=105;n++){
   const spec=C.layout(n);
   a.equal(spec.board,n*2);
   for(const frame of spec.openings)a.equal(C.trial(spec,frame,false).kind,"folded");
 }
});
test("the same felt contact geometry rejects both crushed and loose board fits",()=>{
 for(let n=50;n<=105;n++){
  const spec=C.layout(n),[thin,good,wide]=spec.openings;
  a.deepEqual(C.trial(spec,thin,true),{kind:"pinched",free:-4});
  a.deepEqual(C.trial(spec,good,true),{kind:"seated",free:1});
  a.deepEqual(C.trial(spec,wide,true),{kind:"loose",free:8});
  a.deepEqual(C.trial(spec,NaN,true),{kind:"unset"});
  a.deepEqual(C.trial(spec,spec.board,true),{kind:"unset"});
 }
});
test("invalid folio dimensions cannot create a frame with negative clearance",()=>{
 for(const n of [49,106,NaN,50.5,Infinity,null])a.throws(()=>C.layout(n),RangeError);
});
