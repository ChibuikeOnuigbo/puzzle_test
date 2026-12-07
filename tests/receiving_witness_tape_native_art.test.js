"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),T=require("../src/engine/ReceivingWitnessTape"),
 S=require("../src/engine/ReceivingWitnessTapeSpace"),A=require("../js/receiving-witness-tape-native-art");
const quads=(e,s,q)=>{const r=[];A.sheet(s,[0,1],e,q,(ink,...v)=>r.push({ink,v}));return r;};
test("both native tubes keep their view on fixed world planes in all graphic tiers",()=>{
 for(const q of ["low","medium","high"]){
  for(let n=0;n<81;n++){
   const e=T.edition(n),s=T.fresh(),r=quads(e,s,q);
   a.ok(r.length>30&&r.length<=64);
   a.ok(r.flatMap(x=>x.v).every(v=>v.every(Number.isFinite)));
   // Screen art is in front of the case and has the same physical area
   // regardless of camera state; no screen frame rebuilds that case.
   for(const x of r)for(const v of x.v)a.ok(v[2]<-2.38||(v[2]<S.deck[0].tube.z&&v[2]>2.94));
  }
  const shell=A.build(q);a.equal(shell.pos.length,shell.color.length);a.ok(shell.pos.every(Number.isFinite));
 }
});
test("fixed geometry and camera movement do not invalidate a native CRT; reeling does",()=>{
 const e=T.edition(1),s=T.fresh(),r0=quads(e,s,"high"),k=A.signature(e,s,[0,1],"high");
 const static0=A.build("high");a.equal(A.signature(e,s,[0,1],"high"),k);a.deepEqual(quads(e,s,"high"),r0);
 s.local[0]=6;
 a.notEqual(A.signature(e,s,[0,1],"high"),k);a.notDeepEqual(quads(e,s,"high"),r0);
 a.deepEqual(A.build("high"),static0);
});

test("the change order appears on its real staff mount only after filing",()=>{
 const e=T.edition(0),s=T.fresh(),filtered=x=>quads(e,x,"high").filter(o=>o.v.every(v=>v[0]>1.10&&v[0]<1.30&&v[2]<-2.40));
 a.equal(filtered(s).length,0); s.filed=true; a.equal(filtered(s).length,4);
 s.recovered=true;a.equal(filtered(s).length,0);
});

test("the discarded reel slides in place across the staff-room floor, independently of the working CRT frames",()=>{
 for(const q of ["low","medium","high"]){
   const before=A.build(q),after=A.build(q,true),sample=a=>Array.from(a.pos).slice(-27);
   a.notDeepEqual(sample(before),sample(after));
   const delta=sample(before).filter((_,i)=>i%3===1);
   a.ok(delta.every(y=>y>=0&&y<.09));
   a.deepEqual(delta,sample(after).filter((_,i)=>i%3===1));
   const st=T.fresh(),ed=T.edition(0);
   a.deepEqual(quads(ed,st,q),quads(ed,{...st,reelMoved:true},q));
 }
});
