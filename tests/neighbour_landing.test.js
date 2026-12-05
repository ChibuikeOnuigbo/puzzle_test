"use strict";
const test=require("node:test");
const a=require("node:assert/strict");
const M=require("../src/engine/NeighbourLanding");
test("both line editions require a linked grip and a withdrawn receiving bolt",()=>{
  for(let seed=0;seed<1000;seed++){
    const correct=M.socket(seed), fresh=M.state();
    a.equal(M.step(fresh,seed,M.landing,"pull").phase,"rest");
    a.equal(M.step(fresh,seed,M.landing,"latch").latch,false);
    a.equal(M.step(fresh,seed,M.refuge,"meet").met,false);
    const set=M.step(fresh,seed,M.landing,correct);
    a.equal(M.step(set,seed,M.landing,"pull").phase,"blocked");
    const clear=M.step(set,seed,M.refuge,"latch");
    const capped=M.step(clear,seed,M.landing,1-correct);
    a.equal(M.step(capped,seed,M.landing,"pull").phase,"echo");
    const crossed=M.step(clear,seed,M.landing,"pull");
    a.equal(crossed.phase,"crossed");
    a.deepEqual(M.step(crossed,seed,M.refuge,"latch"),crossed);
    a.deepEqual(M.step(crossed,seed,M.landing,1-correct),crossed);
    a.deepEqual(M.step(crossed,seed,M.landing,"meet"),crossed);
    const met=M.step(crossed,seed,M.refuge,"meet");
    a.equal(met.met,true);
    a.deepEqual(M.step(met,seed,M.refuge,"meet"),met);
  }
});
test("public return routes never depend on the shutter or resident state",()=>{
  for(const id of [M.home,M.landing,M.refuge,"gallery","refugeloft"]){
    for(const to of [M.home,M.landing,M.refuge,"gallery","refugeloft"]){
      a.equal(M.linked(id,to,false),false);
      a.equal(M.linked(id,to,true),M.linked(to,id,true));
      if(M.linked(id,to,true))a.ok(id===M.landing||to===M.landing);
    }
  }
  a.equal(M.linked(M.landing,M.home,true),true);
  a.equal(M.linked(M.refuge,M.landing,true),true);
  a.deepEqual(M.state({met:true,latch:"false",phase:"typo",slider:4}),M.state());
  a.deepEqual(M.state({met:true,phase:"crossed",slider:1}),{met:true,phase:"crossed",latch:true,slider:1});
});
