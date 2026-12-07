"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/SecondHeadcount");
test("each edition shows two wet arrivals, one dry inward trail and one fresh departure",()=>{
 const pairs=new Set(),layouts=new Set();
 for(let i=0;i<1000;i++){
  const e=M.edition(i);a.equal(new Set(e.shape).size,4);
  const letters=e.trails.filter(t=>t.wet&&t.inward);
  a.equal(letters.length,2);a.equal(e.trails.filter(t=>!t.inward&&t.wet).length,1);a.equal(e.trails.filter(t=>t.inward&&!t.wet).length,1);
  letters.forEach(t=>a.equal(e.shape[t.house],t.profile));
  pairs.add(M.mask(e));layouts.add(e.trails.map(t=>t.profile+String(t.inward)+String(t.wet)).join("|"));
 }
 a.equal(pairs.size,6);
 a.ok(layouts.size>50);
});
test("wrong entries and old saves cannot grant a receipt or lock a room",()=>{
 const e=M.edition(41),s=M.restore({},e),goal=M.mask(e),wrong=(15^goal);
 a.equal(M.act(s,e,"paper"),"");a.equal(M.act(s,e,"stamp"),"incomplete");
 for(let j=0;j<4;j++)if(wrong&(1<<j))M.act(s,e,j);
 a.equal(M.act(s,e,"stamp"),"wrong");a.equal(M.restore({selected:wrong,stamped:true,filed:true},e).filed,false);
 for(let j=0;j<4;j++)M.act(s,e,j);
 a.equal(s.selected,goal);a.equal(M.act(s,e,"stamp"),"stamped");a.equal(M.act(s,e,"paper"),"filed");
 a.deepEqual(M.restore(s,e),s);
 a.equal(M.act(s,e,"paper"),"");
 a.equal(M.linked(M.parent,M.outer,true),true);
 a.equal(M.linked(M.parent,M.outer,false),false);
 for(const [from,to] of [[M.outer,M.parent],[M.outer,M.inner],[M.inner,M.outer]])a.equal(M.linked(from,to,false),true);
});
