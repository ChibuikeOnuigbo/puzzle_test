"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/SecondShadow");
const L=[2,1,3,2],slots=L.map(n=>Array.from({length:6-n},(_,i)=>i)),all=slots.reduce((r,t)=>r.flatMap(v=>t.map(x=>[...v,x])),[[]]);
const join=x=>x.join(",");
function simulated(n){
 const bins=[Array(5).fill(0),Array(8).fill(0)];
 for(let r=0;r<L.length;r++)for(let k=0;k<L[r];k++){bins[0][n[r]+k]++;bins[1][r+n[r]+k]++;}
 return bins;
}
function reasons(e,s=M.init(e)){
 const at=(id,r=M.bench,...p)=>M.act(s,e,r,id,...p);
 const wanted=all.find(x=>simulated(x).every((r,i)=>join(r)===join(e.reference[i])));
 const set=x=>x.forEach((stop,row)=>at("slide",M.bench,row,stop));
 return {s,at,wanted,set};
}
test("both physical shadows are ambiguous alone and determine one rack in all 85 editions",()=>{
 a.equal(M.count,85);
 for(let i=0;i<M.count;i++){
  const e=M.edition(i),x=e.reference.map(join);
  const left=all.filter(n=>join(simulated(n)[0])===x[0]),right=all.filter(n=>join(simulated(n)[1])===x[1]);
  a.ok(left.length>1&&right.length>1);
  a.equal(left.filter(n=>join(simulated(n)[1])===x[1]).length,1);
  a.deepEqual(M.viewed(e,1),e.sideFlip?e.reference[1].slice().reverse():e.reference[1]);
 }
});
test("moving any blade unholds both exposures; cooling never loses evidence",()=>{
 for(let i=0;i<1000;i++){
  const e=M.edition(i),{s,at,wanted,set}=reasons(e);
  a.equal(at("expose"),"no-lens");
  a.equal(at("take",M.side),"lens");a.equal(at("fit"),"set");set(wanted);
  a.equal(at("expose"),"unseen");
  M.visit(s,M.front);M.visit(s,M.side);
  a.equal(at("expose"),"exposed");a.equal(at("axis"),"axis");a.equal(at("expose"),"whole");
  const wrong=[(wanted[0]+1)%slots[0].length,...wanted.slice(1)];
  set(wrong);a.equal(s.read,0);a.equal(at("lift"),"not-held");
  a.equal(at("expose"),"wrong");a.equal(at("expose"),"jammed");a.equal(at("expose"),"hot");
  a.equal(at("dark"),"cooled");a.equal(s.seen,3);a.ok(s.set&&s.lens);a.deepEqual(s.positions,wrong);
  set(wanted);
  a.equal(at("expose"),"exposed");a.equal(at("axis"),"axis");a.equal(at("expose"),"whole");
  a.equal(at("lift"),"filed");a.ok(M.init(e,s).done);
 }
});
test("room, world route, and save restore cannot file a fabricated pattern",()=>{
 const e=M.edition(9),{s,at,wanted,set}=reasons(e);
 a.equal(at("take",M.front),"");a.equal(at("expose",M.side),"");
 a.equal(at("slide",M.bench,-1,0),"");
 a.equal(M.linked(M.bench,M.home),false);
 a.equal(M.linked(M.bench,M.front),true);
 M.visit(s,M.front);M.visit(s,M.side);at("take",M.side);at("fit");set(wanted);
 a.ok(!M.init(e,{...s,read:3,done:true,seen:1}).done);
 a.ok(!M.init(e,{...s,read:3,done:true,lens:false}).done);
 a.ok(!M.init(e,{...s,read:3,done:true,positions:[-1,-1,-1,-1]}).done);
});
