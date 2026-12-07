"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),F=require("../src/engine/BlindInterval");
const stable=t=>{for(let i=0;i<9&&t.motion;i++)F.tick(t,.07);return t;};
const queue=F.pins.map(v=>v.id).concat(["feed","rewind","brace","cross"]);
test("every reachable machine state has a recoverable passage and keeps the ordinary exit",()=>{
 for(let seed=0;seed<18;seed++){
  const e=F.edition(seed);a.ok(e.gate>e.deck);
  const seen=new Set();
  function solve(t,findAll){
   const q=[t],tested=new Set();
   while(q.length){
     const v=q.shift(),k=JSON.stringify(v.s);
     if(tested.has(k))continue;
     tested.add(k);if(findAll)seen.add(k);
     a.ok(F.linked(F.main,F.home,false,v));
     if(v.s.crossed){a.ok(F.linked(F.witness,F.main,false,v));if(!findAll)return true;}
     for(const id of queue){
      const w=F.session(seed,v.s);F.act(w,id);stable(w);
      if(!tested.has(JSON.stringify(w.s)))q.push(w);
     }
   }
   return false;
  }
  solve(F.session(seed),true);a.ok(seen.size>=20);
  for(const s of seen)a.ok(solve(F.session(seed,JSON.parse(s)),false));
 }
});
test("a forgotten carry cannot manufacture a held gate, and an interrupted time shift remains at its starting stop",()=>{
 const t=F.session(4,{hold:true,pin:"short",phase:1,filed:true});a.equal(t.s.filed,false);
 F.act(t,"feed");F.tick(t,.06);a.notEqual(F.draw(t).phase,t.s.phase);
 a.equal(F.session(4,t.s).s.phase,1);
});

test("all 18 combinations are unique and no single action solves a fresh edition",()=>{
 const designs=Array.from({length:18},(_,seed)=>F.edition(seed));
 a.equal(new Set(designs.map(e=>JSON.stringify(e))).size,18);
 for(let seed=0;seed<18;seed++)for(const id of queue){
  const t=F.session(seed);F.act(t,id);stable(t);
  a.equal(t.s.crossed,false);a.equal(t.s.filed,false);
  a.equal(F.linked(F.main,F.witness,true,t),false);
 }
});
