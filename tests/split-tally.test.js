"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),T=require("../src/engine/SplitTally");
test("every seeded wooden tally has exactly one physical match and a near-match with false grain",()=>{
 const positions=new Set();
 for(let seed=0;seed<1000;seed++){
   const {stock,foils,correct}=T.edition(seed);
   const outcomes=foils.flatMap((f,i)=>[false,true].map(turn=>[i,turn,T.mismatch(stock,T.reflected(f,turn))]));
   a.deepEqual(outcomes.filter(([, ,r])=>!r.edge&&!r.grain).map(([i,turn])=>[i,turn]),[[correct,false]]);
   a.equal(foils[correct].turn,true);
   a.ok(outcomes.some(([i,,r])=>i!==correct&&!r.edge&&r.grain));
   positions.add(correct);
 }
 a.deepEqual([...positions].sort(),[0,1,2]);
});
