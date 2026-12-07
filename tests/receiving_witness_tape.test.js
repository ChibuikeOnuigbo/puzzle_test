"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),T=require("../src/engine/ReceivingWitnessTape");
const F=Array.from({length:T.frames},(_,i)=>i);
const visual=(e,i,cb)=>F.find(k=>cb(T.frame(e,i,k)));
function play(e,s){
 T.act(e,s,"plate");
 for(let i=0;i<T.feeds.length;i++){
  T.act(e,s,"seek",i,visual(e,i,f=>f.needle));a.equal(T.act(e,s,"sync",i),"synced");
 }
 const fail=e.falseFeed,other=(fail+1)%3,first=visual(e,fail,f=>!f.relay&&f.door==="moved");
 T.act(e,s,"seek",fail,first);T.act(e,s,"mark",fail);
 const time=T.tick(s,fail),second=(s.aligned[other]+time-2+T.frames)%T.frames;
 T.act(e,s,"seek",other,second);T.act(e,s,"mark",other);
 a.equal(T.act(e,s,"file",fail,other),"found");
 a.equal(T.act(e,s,"take"),"kept");
}
test("the forgery is the only door that can move before the shared visible relay releases",()=>{
 for(let n=0;n<81;n++){
  const e=T.edition(n);
  for(let i=0;i<3;i++){
   a.equal(F.filter(k=>T.frame(e,i,k).needle).length,1);
   a.equal(F.some(k=>{const f=T.frame(e,i,k);return f.door==="moved"&&!f.relay;}),i===e.falseFeed);
  }
  const s=T.fresh();a.equal(T.act(e,s,"file",e.falseFeed,(e.falseFeed+1)%3),"compare-the-real-jaw");
  play(e,s);a.equal(T.restore(e,s).recovered,true);
 }
});
test("1,000 false, out-of-phase, and restored reports never remove the live route",()=>{
 for(let n=0;n<1000;n++){
  const e=T.edition(n),s=T.fresh();T.act(e,s,"plate");
  for(let i=0;i<3;i++){
   const chime=visual(e,i,f=>f.needle);
   a.equal(T.act(e,s,"seek",i,chime),"frame");a.equal(T.act(e,s,"sync",i),"synced");
   T.act(e,s,"seek",i,(chime+n%3+6)%T.frames);T.act(e,s,"mark",i);
  }
  const r=T.act(e,s,"file",e.falseFeed,(e.falseFeed+1)%3);
  a.notEqual(r,"found");
  const old={...s,filed:true,recovered:true,strips:[99,null,-1]},repaired=T.restore(e,old);
  a.equal(repaired.recovered,false);a.equal(T.act(e,repaired,"retreat"),"open");play(e,repaired);
 }
});
test("scrub distances are symmetric, stepped, and cannot exceed one reel",()=>{
 a.equal(T.scrubSteps(-38.99),0);
 a.equal(T.scrubSteps(38.99),0);
 a.equal(T.scrubSteps(-78),-2);
 a.equal(T.scrubSteps(78),2);
 a.equal(T.scrubSteps(100000),11);
 a.equal(T.scrubSteps(-100000),-11);
 a.equal(T.scrubSteps(NaN),0);
});
