"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FrameBudget");
test("persistent slow frames reduce the pixel buffer with hysteresis",()=>{
 const b=F.create();const all=[];
 for(let i=0;i<120;i++){
   const v=b.sample(64);
   if(v!==null)all.push(v);
 }
 a.deepEqual(all,[.84,.70,.60]);a.equal(b.current(),.60);
 for(let i=0;i<90;i++)a.equal(b.sample(i%4===0?54:24),null);
 a.equal(b.current(),.60);
 for(let i=0;i<650;i++)b.sample(18);
 a.equal(b.current(),1);
});
test("a hidden tab, bad sample or isolated moment cannot lower the buffer",()=>{
 const b=F.create();
 for(let i=0;i<150;i++){
  a.equal(b.sample(82,false),null);
  a.equal(b.sample(NaN),null);
  a.equal(b.sample(920),null);
  a.equal(b.sample(53),null);
  a.equal(b.sample(20),null);
 }
 a.equal(b.current(),1);
});
