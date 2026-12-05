"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), M=require("../src/engine/OffsetPrint");
test("1,000 editions have one shared pin and one decoy at each station",()=>{
 const coverage=new Set();
 for(let n=0;n<1000;n++){
  const e=M.edition(n);coverage.add(e.answer);
  assert.equal(e.matches[0].length,2);
  assert.equal(e.matches[1].length,2);
  assert.equal(e.matches[0].filter(i=>e.matches[1].includes(i)).length,1);
  for(let side=0;side<2;side++){
   const witness=M.screen(side,e.witness);
   for(let i=0;i<3;i++){
    const dx=Math.abs(M.screen(side,e.places[i])-witness);
    assert.ok(M.screen(side,e.places[i])>291&&M.screen(side,e.places[i])<939);
    if(e.matches[side].includes(i))assert.ok(dx<1e-8);
    else assert.ok(dx>36,"the false pin needs a readable separation");
   }
  }
 }
 assert.equal(coverage.size,3);
});
test("false print ejects the carrier without closing ordinary retreat",()=>{
 const e=M.edition(4);let s=M.state();
 const apply=(r,a)=>{const m=M.step(s,e,r,a);s=m.next;return m.result;};
 assert.equal(apply(M.bay,"print"),"empty");
 assert.equal(apply(M.view,"record"),"ignored");
 assert.equal(M.linked(M.bay,M.view,true,s),false);
 assert.equal(apply(M.bay,(e.answer+1)%3),"seat");
 assert.equal(apply(M.bay,"print"),"false");
 assert.equal(s.seat,null);
 assert.ok(M.linked(M.bay,M.home,true,s));
 assert.ok(M.linked(M.view,M.bay,true,s));
 assert.equal(apply(M.bay,"right"),"look");
 assert.equal(apply(M.bay,e.answer),"seat");
 assert.equal(apply(M.bay,"print"),"real");
 assert.equal(M.linked(M.bay,M.view,true,s),true);
 assert.equal(apply(M.bay,(e.answer+1)%3),"ignored");
 assert.equal(apply(M.view,"record"),"record");
 assert.equal(M.state(s).met,true);
 assert.equal(M.linked(M.home,M.bay,false,s),false);
 assert.equal(M.linked(M.home,M.view,true,s),false);
});
