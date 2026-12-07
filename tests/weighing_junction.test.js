"use strict";
const assert=require("node:assert/strict");
const {test}=require("node:test");
const W=require("../src/engine/WeightJunction.js");
const {HOME,HUB,BELL,LEDGER}=W;
test("every edition reverses to one visible front-side relief",()=>{
  const variants=new Set();
  for(let seed=0;seed<1000;seed++){
    const {front,back}=W.evidence(seed);
    variants.add(String(front));
    assert.equal(front.filter(r=>String(r)===String(back.slice().reverse())).length,1);
  }
  assert.equal(variants.size,6);
});
test("both the carried and dropped critical weight are protected, as are player and return",()=>{
  assert.equal(W.graph(BELL,HUB),null);
  assert.equal(W.graph(BELL,BELL,3),null);
  assert.equal(W.graph(BELL,HUB,3,false,{"bell-weight":BELL}),null);
  assert.equal(W.graph(LEDGER,HUB,3),null);
  assert.equal(W.graph(HOME,HUB,3,true),null);
  const folded=W.graph(BELL,LEDGER,3);
  assert.ok(folded.reachable(LEDGER).has(HOME));
  assert.equal(folded.rooms.has(BELL),false);
  assert.equal(folded.edges.has("ledger-shadow"),false);
  assert.equal(folded.edges.has("ledger-weighted"),true);
  assert.deepEqual(folded.voidTells("bell-draft").map(x=>x.id),["no-shadow","no-rebound","still-draft"]);
});
test("1,000 interrupted visits retain evidence and the exact watcher across both sorts of return",()=>{
  for(let i=0;i<1000;i++){
    const s=W.fresh();
    const {front,back}=W.evidence(i);
    const fit=front.findIndex(r=>String(r)===String(back.slice().reverse()));
    const a=(room,op,value)=>W.use(s,room,op,value,i);
    assert.equal(a(LEDGER,"file"),"ignored");
    a(HUB,"hook");a(BELL,"bob");a(LEDGER,"trace");a(HUB,"fit");
    const wrong=(fit+1)%3;
    a(HUB,"align",wrong);a(HUB,"align",wrong);assert.equal(a(HUB,"align",wrong),"held");
    assert.ok(W.linked(s,HUB,HOME));assert.equal(a(HUB,"align",fit),"ignored");
    assert.equal(a(HUB,"cover"),"recovered");
    assert.equal(a(HUB,"align",fit),"aligned");
    assert.equal(a(HUB,"fold"),"wait");
    a(HUB,"ring");assert.equal(a(HUB,"fold"),"wait");
    assert.equal(W.tick(s,1.31),"arrived");
    const keeper=s.watcher.id;
    assert.equal(a(HUB,"fold"),"folded");
    assert.equal(W.linked(s,HUB,BELL),false);
    assert.ok(W.linked(s,HUB,LEDGER));
    assert.ok(s.watcher.suspended);
    assert.equal(s.remaining,17);
    W.tick(s,(i%118)/10);
    if(i%2)assert.equal(a(HUB,"restore"),"restored");
    else assert.equal(W.tick(s,17),"restored");
    assert.equal(s.watcher.id,keeper);
    assert.equal(s.watcher.room,BELL);
    assert.equal(s.watcher.suspended,false);
    assert.equal(a(LEDGER,"file"),"ignored");
    assert.equal(a(HUB,"fold"),"folded");
    assert.equal(a(LEDGER,"file"),"filed");
    assert.equal(s.returnedProof,false);
    assert.equal(a(HUB,"restore"),"restored");
    assert.equal(s.filed,true);
    assert.equal(s.returnedProof,true);
    assert.ok(W.linked(s,HUB,BELL));
  }
});
