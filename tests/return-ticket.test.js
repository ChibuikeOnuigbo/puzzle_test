"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/ReturnTicket");
test("each physical die has one original and two convincing ink copies",()=>{
 const dies=new Set(),orders=new Set();
 for(let i=0;i<1024;i++){
  const e=M.edition(i);
  a.equal(e.die.length,6);a.equal(e.die.filter(Boolean).length,3);
  const hits=e.cards.map((_,card)=>M.matches({card},e));
  a.equal(hits.filter(Boolean).length,1);orders.add(hits.indexOf(true));dies.add(e.die.join(" "));
  a.ok(e.cards.every(c=>c.length===6&&c.filter(Boolean).length===3));
  for(const c of e.cards.filter((_,j)=>!hits[j]))a.equal(c.filter((yes,j)=>yes&&e.die[j]).length,2);
 }
 a.equal(orders.size,3);a.ok(dies.size>=10);
});
test("a wrong copy never consumes a ticket, the lamp or the way back",()=>{
 const e=M.edition("Mara"),s=M.normalize({card:"0"});
 const good=e.cards.findIndex((_,card)=>M.matches({card},e)),bad=(good+1)%3;
 a.equal(M.step(s,e,"recover"),"");a.equal(M.step(s,e,"seat",bad),"seat");
 a.equal(M.step(s,e,"recover"),"");a.equal(M.step(s,e,"lamp"),"lamp");
 a.equal(M.step(s,e,"recover"),"copy");a.deepEqual(s,{lit:true,card:bad,filed:false});
 a.equal(M.step(s,e,"seat",bad),"seat");a.equal(s.card,null);
 a.equal(M.step(s,e,"seat",good),"seat");a.equal(M.step(s,e,"recover"),"filed");
 a.deepEqual(M.normalize(s),s);a.equal(M.step(s,e,"lamp"),"");
});
