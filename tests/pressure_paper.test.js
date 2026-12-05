"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/pressure-paper");
const permutations=([[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]).map(xs=>xs.map(i=>m.PLACES[i]));
const put=(e,script,s=m.fresh())=>script.reduce((z,[k,v])=>m.reduce(e,z,k,v).state,s);
const prerequisites=[[ "inspect",m.SOURCE],...m.PLACES.map(p=>["inspect",p]),...m.ITEMS.map(p=>["take",p]),...m.ITEMS.map(p=>["fit",p]),["lamp"]];
const assemble=(order,mask)=>[...order.map(p=>["place",p]),...order.filter((_,i)=>mask&(1<<i)).map(p=>["flip",p]),["clamp"]];
test("Each edition has one physical assembly, not an accidental matching chain",()=>{
 for(let n=-500;n<500;n++){
  const e=m.edition(n),p=put(e,prerequisites);const valid=[];
  for(const order of permutations)for(let mask=0;mask<8;mask++){
   const s=put(e,assemble(order,mask),p);
   if(m.reduce(e,s,"press").state.filed)valid.push([order,mask]);
  }
  a.equal(valid.length,1);
  if(n>=0&&n<48)for(let i=0;i<prerequisites.length;i++){
   const s=put(e,prerequisites.filter((_,j)=>i!==j).concat(assemble(...valid[0])));
   a.equal(m.reduce(e,s,"press").state.filed,false);
  }
 }
});
test("A jam is recoverable, without discarding anything or rolling back clues",()=>{
 const e=m.edition(2),p=put(e,prerequisites),wrong=put(e,assemble([...m.PLACES].reverse(),0),p);
 a.equal(m.fits(e,wrong),false);
 const jam=put(e,[["press"],["press"],["press"]],wrong);
 a.equal(jam.jammed,true);
 const unlocked=put(e,[["release"],...m.PLACES.map(p=>["remove",p])],jam);
 a.deepEqual(unlocked.held,m.ITEMS);
 a.equal(unlocked.jammed,false);a.equal(unlocked.order.length,0);
 a.ok(permutations.some(order=>Array.from({length:8},(_,i)=>i).some(mask=>m.reduce(e,put(e,assemble(order,mask),unlocked),"press").state.filed)));
});
