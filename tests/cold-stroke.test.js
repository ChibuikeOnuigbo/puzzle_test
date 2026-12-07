"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),m=require("../src/engine/ColdStroke");
test("each frame stays reversible, and separated cooling and a traced return are both required",()=>{
 let n=0;
 for(let seed=0;seed<6;seed++){
  const commands=[["clip"],["mode","jacket"],["mode","separate"],["hose",0],["hose",1],["cycle"],["proof"]];
  const next=([r,s])=>{
   return [...Object.values(m.room).filter(to=>m.links(r,to,true,s)).map(to=>[to,s]),
    ...commands.map(([op,x])=>m.act(s,r,op,x,seed)).filter(t=>t.why).map(t=>[r,t.s])];
  };
  function search(start){
   const q=[start],seen=new Set(q.map(JSON.stringify));
   for(const u of q)for(const v of next(u)){const key=JSON.stringify(v);if(!seen.has(key)){seen.add(key);q.push(v);}}
   return q;
  }
  const start=[m.room.gallery,m.restore()];
  const q=search(start);
  for(const state of q){
   const after=search(state);
   assert.ok(after.some(([r])=>r===m.room.home));
   assert.ok(after.some(([,s])=>s.proof));
  }
  n+=q.length;
  let s={mode:"jacket",hose:m.show(seed,0),pinned:true};
  let t=m.act(s,m.room.bench,"cycle",null,seed);assert.equal(t.why,"cold-cylinder");assert.equal(t.s.runs,0);
  s={mode:"separate",hose:1-m.show(seed,0),pinned:true};
  t=m.act(s,m.room.bench,"cycle",null,seed);assert.equal(t.why,"ghost-return");assert.equal(t.s.runs,0);
 }
 console.log("enumerated",n,"reachable configurations, each can leave and retrieve the original");
});
