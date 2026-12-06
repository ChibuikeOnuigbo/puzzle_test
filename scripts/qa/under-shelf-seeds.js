"use strict";
const assert=require("node:assert/strict");
const K=require("../../src/engine/UnderShelf"), G=require("../../src/engine/UnderShelfGeometry");
const actions=[...G.rails.map((_,i)=>["cart",i]),["plate"],["approach"],["take"],["retreat"]];
const token=s=>s.cart+":"+s.phase;
const clone=s=>JSON.parse(JSON.stringify(s));

function reach(d){
 const initial=K.fresh(),states=new Map([[token(initial),initial]]),edge=new Map(),todo=[initial];
 for(const s of todo){
   const key=token(s),next=new Set();
   for(const [act,i] of actions){
     const copy={...s};
     K.act(copy,d,K.room,act,i);
     assert.deepEqual(K.restore(clone(copy),d),copy);
     const id=token(copy);
     next.add(id);
     if(!states.has(id)){states.set(id,copy);todo.push(copy);}
   }
   edge.set(key,next);
 }
 // Backward search from every filed state proves that a normal route back
 // to the evidence exists even from a bad setup, not just from one script.
 const canFile=new Set(todo.filter(s=>s.phase==="filed").map(token));
 let changed=true;
 while(changed){
   changed=false;
   for(const [key,to] of edge)if(!canFile.has(key)&&[...to].some(x=>canFile.has(x))){
     canFile.add(key);changed=true;
   }
 }
 assert.equal(canFile.size,states.size,"reachable state cannot recover the original wax");
 for(const s of todo){
   assert.equal(K.linked(K.room,K.returnRoom,false),true,"ordinary return must not require optional evidence");
   const out={...s},r=K.act(out,d,K.returnRoom,"plate");
   assert.equal(r,"ignore");assert.deepEqual(out,s);
 }
 return todo.length;
}

function run(seed,count,n){
 const d=G.layout(seed),correct=G.rails.findIndex((_,i)=>K.sheltered(d,i));
 assert.ok(correct>=0);assert.equal(G.rails.filter((_,i)=>K.sheltered(d,i)).length,1);
 count.statesChecked+=reach(d);
 let s=K.fresh(),rand=(n+1)>>>0;
 const pick=limit=>{rand=(Math.imul(rand,1664525)+1013904223)>>>0;return (rand>>>8)%limit;};
 const use=(k,v)=>K.act(s,d,K.room,k,v);
 const reload=()=>{
   const saved=clone(s);
   s=K.restore(saved,d);
   assert.deepEqual(s,saved);count.reloads++;
 };
 const leave=()=>{
   assert.ok(K.linked(K.room,K.returnRoom,false));
   const before=s.cart;
   if(s.phase==="close")assert.equal(use("retreat"),"retreated");
   assert.equal(s.cart,before);
   assert.ok(K.linked(K.returnRoom,K.room,true));count.ordinaryReturns++;
 };
 // At least one contrary move and save per seed. Alternating inputs below
 // then explore aborts, complete play, retreat, and repeated test actions.
 const wrong=(correct+1+pick(2))%3;
 assert.equal(use("cart",wrong),"rolled");assert.equal(use("plate"),"clang");
 assert.equal(use("approach"),"flinch");assert.equal(s.cart,wrong);count.flinches++;
 reload();leave();
 for(let i=0;i<27;i++){
   const [kind,which]=actions[pick(actions.length)],r=use(kind,which);
   if(r==="flinch")count.flinches++;
   count.attempts++;
   if(pick(4)===0)reload();
   if(pick(7)===0)leave();
 }
 if(s.phase!=="filed"){
   if(s.phase==="close")assert.equal(use("retreat"),"retreated");
   if(s.cart!==correct)assert.equal(use("cart",correct),"rolled");
   if(s.phase==="quiet")assert.equal(use("plate"),"clang");
   assert.equal(use("approach"),"covered");
   assert.equal(use("take"),"kept");
 }
 reload();leave();
 assert.equal(s.phase,"filed");
 assert.equal(K.restore({cart:wrong,phase:"filed"},d).phase,"quiet");
}
module.exports={reach,run};
