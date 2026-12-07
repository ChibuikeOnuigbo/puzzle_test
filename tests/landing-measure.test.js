"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),M=require("../src/engine/LandingMeasure");
test("the marked stair, not the copied landing, supplies exactly one bracket for every seed",()=>{
 const positions=new Set();
 for(let n=0;n<1000;n++){
   const marks=M.shape(n);
   assert.equal(new Set(marks).size,3);
   const expected=marks.indexOf("split circle");
   assert.deepEqual([0,1,2].filter(i=>M.press(i,n)==="witness"),[expected]);
   positions.add(expected);
 }
 assert.equal(positions.size,3);
 for(const i of [null,undefined,NaN,"1",-1,3,1.5])assert.equal(M.press(i,0),"choose");
});
