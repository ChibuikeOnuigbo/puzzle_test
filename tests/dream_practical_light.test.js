"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/DreamPracticalLight");
const light=D.config({x:7.7,y:2.50,z:1.135,zone:[3.52,11.07,.98,2.8],level:.57,phase:2});
test("a native practical is a downward, local pool rather than an unrelated ambient lift",()=>{
 const close=D.pool(light,{x:7.7,z:1.135,y:0},"high",0,true);
 const distant=D.pool(light,{x:9.8,z:1.135,y:0},"high",0,true);
 a.ok(close>distant&&distant>0);
 a.equal(D.pool(light,{x:7.7,z:-1.9,y:0},"high"),0,"never crosses the stone wall to the north path");
 a.equal(D.pool(light,{x:7.7,z:1.135,y:2.7},"high"),0,"no upward cone into the ceiling");
 a.equal(D.pool(light,{x:7.7,z:1.135,y:0},"low"),0,"low still uses the existing ambient and torch");
 a.ok(Math.abs(D.pool(light,{x:7.7,z:1.135,y:0},"medium")/close-.68)<1e-9);
});
test("the subtle high-quality shimmer is continuous, bounded, and disabled by reduced motion",()=>{
 let prior=D.power(light,"high",0);
 for(let i=0;i<30000;i++){
   const t=i/80,q=D.power(light,"high",t);
   a.ok(q>=light.level*.95&&q<=light.level*1.05);
   a.ok(Math.abs(q-prior)<.0005);
   a.equal(D.power(light,"high",t,true),light.level);
   a.equal(D.power(light,"medium",t),D.power(light,"medium",0));
   prior=q;
 }
 a.throws(()=>D.config({...light,zone:[6,3,1,5]}),TypeError);
});
