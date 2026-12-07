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
test("a window spill has a normalized, steady, cool axis and cannot cross its shadow boundary",()=>{
 const source=D.config({x:-2.54,y:2.42,z:2.081,axis:[.15,-.66,-.87],
   tint:[.37,.63,1],level:.46,phase:0,steady:true,zone:[-3.56,-.15,-.24,2.12]});
 a.ok(Math.abs(Math.hypot(...source.axis)-1)<1e-9);
 a.deepEqual(source.tint,[.37,.63,1]);
 const at=y=>({x:-2.37,z:.72,y});
 a.ok(D.pool(source,at(1.42),"high")>.20);
 a.equal(D.pool(source,{x:.02,y:1.42,z:.72},"high"),0);
 a.equal(D.pool(source,{x:-2.37,y:1.42,z:-.3},"high"),0);
 a.equal(D.pool(source,{x:-2.54,y:2.8,z:2.1},"high"),0);
 a.equal(D.pool(source,at(1.42),"low"),0);
 for(const t of [0,6.21,9.913,19])a.equal(D.power(source,"high",t),source.level);
 a.throws(()=>D.config({...source,axis:[0,0,0]}),TypeError);
 a.throws(()=>D.config({...source,tint:[0,2,0]}),TypeError);
});
