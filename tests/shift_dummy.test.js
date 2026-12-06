"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),M=require("../src/engine/ShiftDummy");
const finish=t=>{let r;for(let i=0;i<32&&t.motion;i++)r=M.tick(t,.12);return r;};
const candidates=M.notches.flatMap(left=>M.notches.flatMap(right=>M.clutches.map(clutch=>({left,right,clutch}))));
test("the two separate physical contact clues and the independent clutch determine one fit",()=>{
 const fits=new Set();
 for(let seed=0;seed<M.rows.length;seed++){
   const e=M.edition(seed),ok=candidates.filter(s=>M.conditions(e,s).ready);
   assert.equal(ok.length,1);
   assert.ok(candidates.filter(s=>M.conditions(e,s).reach).length>1);
   assert.ok(candidates.filter(s=>M.conditions(e,s).stance).length>1);
   assert.equal(candidates.filter(s=>{const c=M.conditions(e,s);return c.reach&&c.stance&&!c.silent;}).length,2);
   fits.add(JSON.stringify(ok[0]));
 }
 assert.equal(fits.size,M.rows.length);
});
test("all 1,000 editions recover a misaligned or noisy rig and reject invalid saved results",()=>{
 for(let seed=0;seed<1000;seed++){
   const t=M.session(seed,{left:-1,right:"4",clutch:"exit",filed:true,seated:true});
   assert.equal(t.s.filed,false);
   assert.equal(M.act(t,"keep"),null);
   const good=candidates.find(s=>M.conditions(t.e,s).ready),wrong=M.clutches.find(c=>c!==good.clutch);
   for(const k of ["left","right"])M.act(t,k,good[k]);
   M.act(t,"clutch",wrong);assert.equal(M.act(t,"pull"),"start");
   assert.equal(M.act(t,"clutch",good.clutch),null);
   assert.equal(finish(t),"rings");
   const re=M.session(seed,t.s);assert.deepEqual(re,t);
   M.act(re,"clutch",good.clutch);
   assert.equal(M.act(re,"preview"),"start");assert.equal(finish(re),"preview");assert.equal(re.s.seated,false);
   assert.equal(M.act(re,"pull"),"start");
   assert.equal(M.at(re,.53).clear,true);
   assert.equal(finish(re),"punched");
   const kept=M.session(seed,re.s);
   assert.equal(M.act(kept,"keep"),"filed");
   assert.equal(M.session(seed,kept.s).s.filed,true);
 }
});

test("opening the rehearsal adds a reversible passage and no other room locks",()=>{
 assert.equal(M.linked(M.home,M.bay,false),false);
 assert.equal(M.linked(M.home,M.bay,true),true);
 for(const source of M.rooms){
   const seen=new Set([source]),queue=[source];
   while(queue.length){
     const at=queue.shift();
     for(const n of [M.home,...M.rooms])if(!seen.has(n)&&M.linked(at,n,false)){seen.add(n);queue.push(n);}
   }
   assert.ok(seen.has(M.home),source+" must still get back to the Cold Range");
 }
});
