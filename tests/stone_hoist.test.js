"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const m=require("../src/engine/StoneHoist");
const {HOME,HUB,APRON,LEDGER}=m;
test("1000 editions have distinct height and clearance failures, one valid socket, and a safe return",()=>{
  for(let seed=0;seed<1000;seed++){
    const s=m.fresh(), use=(r,id,v)=>m.action(s,r,id,v,seed), d=m.layout(seed);
    const wrongFoot=d.options.findIndex(x=>x.foot!==d.datum);
    const wrongLip=d.options.findIndex(x=>x.lip<d.shoulder);
    const good=d.options.findIndex(x=>x.foot===d.datum&&x.lip>=d.shoulder);
    assert.equal(new Set([wrongFoot,wrongLip,good]).size,3);
    assert.equal(m.leads(s,HUB,LEDGER),false);
    assert.equal(m.leads(s,HUB,APRON),true);
    assert.equal(use(HUB,"transfer"),"unready");
    assert.equal(use(HUB,"gauge"),"gauge");
    assert.equal(use(HUB,"seam"),"seam");
    assert.equal(use(APRON,"bob"),"bob");
    assert.equal(use(HUB,"assemble"),"assembled");
    assert.equal(use(HUB,"transfer"),"unready");
    assert.equal(use(APRON,"underside"),"underside");
    for(const [slot,failure] of [[wrongFoot,"floor"],[wrongLip,"shoulder"]]){
      assert.equal(use(HUB,"select",slot),"selected");
      assert.equal(use(HUB,"transfer"),failure);
      assert.equal(use(HUB,"select",good),"ignored");
      assert.equal(use(HUB,"transfer"),"held");
      assert.equal(m.leads(s,HUB,APRON),true);
      assert.equal(use(HUB,"release"),"released");
    }
    assert.equal(use(HUB,"select",good),"selected");
    assert.equal(use(HUB,"transfer"),"shifted");
    assert.equal(m.leads(s,HUB,APRON),false);
    assert.equal(m.leads(s,APRON,HUB),true);
    assert.equal(m.leads(s,HUB,LEDGER),true);
    assert.equal(m.leads(JSON.parse(JSON.stringify(s)),HUB,HOME),true);
    assert.equal(use(HUB,"proof"),"ignored");
    assert.equal(use(LEDGER,"proof"),"filed");
    assert.equal(use(LEDGER,"proof"),"ignored");
  }
});
test("a forced shift may not strand an uncollected plumb bob",()=>{
  assert.equal(m.topology({...m.fresh(),parts:1,moved:true}),null);
});
