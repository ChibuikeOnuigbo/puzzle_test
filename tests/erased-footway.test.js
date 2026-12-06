"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),F=require("../src/engine/ErasedFootway");
test("every footway edition has one route with two sound returns and a valid opening at both marks",()=>{
  const signatures=new Set();
  for(let seed=0;seed<12;seed++){
    const t=F.session(seed),signature=t.e.panels.map(p=>[p.ring,F.clear(p,0),F.clear(p,1)]);
    signatures.add(JSON.stringify(signature));
    a.equal(signature.filter(([n,left,right])=>n===2&&left&&right).length,1);
    a.equal(signature.filter(([n,left,right])=>n===1&&left&&right).length,1);
    a.equal(signature.filter(([,left,right])=>left!==right).length,1);
    a.equal(F.act(t,"pull"+t.e.kind),"stuck");
    a.equal(F.act(t,"knock"+t.e.kind),"knock");
    a.equal(F.act(t,"pull"+t.e.kind),"stuck","one marked position is not enough");
    for(const [v,id] of ["left","right"].entries()){
      a.equal(F.act(t,id),"moved");
      for(let i=0;i<3;i++){
        a.equal(F.act(t,"knock"+i),"knock");
        a.equal(t.pulse.rings,F.clear(t.e.panels[i],v)?t.e.panels[i].ring:0);
        if(i!==t.e.kind)a.equal(F.act(t,"pull"+i),"stuck");
      }
    }
    a.equal(F.act(t,"pull"+t.e.kind),"open");
    a.ok(F.linked(F.room,F.yard,true,t.s.open));
    a.ok(F.linked(F.yard,F.room,false,false));
    a.ok(F.linked(F.room,F.home,false,false));
    a.equal(F.act(t,"file"),"filed");a.equal(F.session(seed,t.s).s.filed,true);
  }
  a.equal(signatures.size,12);
});
test("premature, corrupted and abandoned turns never remove the genuine return",()=>{
  const t=F.session(0,{views:1,side:0,sounds:[1,5,-1],open:true,filed:true});
  a.equal(t.s.open,false);a.equal(t.s.filed,false);
  F.act(t,"knock0");F.tick(t,.09);a.equal(F.session(0,t.s).pulse,null);
  a.equal(F.linked(F.home,F.room,false,true),false);
  a.equal(F.linked(F.room,F.yard,true,false),false);
  a.equal(F.linked(F.room,F.home,false,false),true);
  for(let j=0;j<80;j++)F.tick(t,.05);a.equal(t.pulse,null);
});
test("the near-bank shortcut opens with the passage, not with the tally or other yard gates",()=>{
  a.equal(F.linked(F.yard,F.chalk,true,false),false);
  a.equal(F.linked(F.chalk,F.yard,true,false),false);
  a.equal(F.linked(F.yard,F.chalk,false,true),true,"already across retains a safe exit");
  a.equal(F.linked(F.chalk,F.yard,false,true),false,"Standard and ended games cannot enter");
  a.equal(F.linked(F.chalk,F.yard,true,true),true);
  a.equal(F.linked(F.chalk,F.room,true,true),false,"no bypass between non-adjacent rooms");
});
