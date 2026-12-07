"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/HeldStool");
const actions=[["move",0],["move",1],["clip"],["turn"],["cross"],["leave"],["help"]];
const step=(s,cmd,n)=>M.act(s,cmd[0],cmd[1],n).s;
test("unsecured stool vanishes even when real; a clipped copy cannot hold weight",()=>{
  for(const seed of [0,1]){
    const real=M.real(seed),a=M.restore();
    let s=step(a,["move",real],seed);
    for(const action of ["turn","leave"])assert.equal(step(s,[action],seed).stool,null);
    s=step(step(a,["move",1-real],seed),["clip"],seed);
    assert.equal(M.act(s,"cross",null,seed).result,"untested");
    assert.equal(step(s,["turn"],seed).stool,null);
    assert.equal(step(s,["leave"],seed).hook,false);
  }
});
test("all reachable stool states allow a route to safety and help; wrong choices cannot destroy it",()=>{
  for(const seed of [0,1]){
    const start=M.restore(),q=[start],ids=new Map([[JSON.stringify(start),0]]),inbound=[[]];
    for(let i=0;i<q.length;i++){
      for(const cmd of actions){
        const next=step(q[i],cmd,seed),k=JSON.stringify(next);
        if(!ids.has(k)){ids.set(k,q.length);q.push(next);inbound.push([]);}
        inbound[ids.get(k)].push(i);
      }
      const s=q[i];
      assert.equal(M.links(M.bay,M.home,{available:false,s}),true);
      assert.equal(M.links(M.landing,M.bay,{available:false,s}),true);
      assert.equal(M.links(M.home,M.bay,{available:false,s}),false);
      assert.equal(M.links(M.bay,M.landing,{available:true,s}),s.stood);
      if(s.stood)assert.equal(s.stool,M.real(seed));
    }
    assert.ok(q.length>=12);
    const back=q.flatMap((s,i)=>s.helped?[i]:[]),finished=new Set(back);
    for(let i=0;i<back.length;i++)for(const n of inbound[back[i]])if(!finished.has(n)){finished.add(n);back.push(n);}
    assert.equal(finished.size,q.length);
  }
});
test("malformed saves cannot certify a stool, and a prior visitor can get out",()=>{
  const s=M.restore({stool:27,hook:true,held:true,helped:true});
  assert.deepEqual(s,M.restore());
  assert.equal(M.links(M.landing,M.bay,{s,available:false}),true);
});
