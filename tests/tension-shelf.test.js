"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),T=require("../src/engine/TensionShelf");
function advance(s){let end="";for(let i=0;i<140&&!end;i++)end=T.tick(s,.021);return end;}
test("all three strands recover from premature approach, a loose cord and an interrupted lure",()=>{
 for(let seed=0;seed<45;seed++){
   const t=T.session(seed);a.equal(T.action(t,"take"),"");
   a.equal(T.action(t,"cross"),"stepping");a.equal(advance(t),"caught");a.deepEqual(t.actor,T.perch);
   a.equal(T.action(t,"rod"),"rod");
   for(const n of T.slots.filter(n=>n!==t.e.sound))a.equal(T.action(t,"line-"+n),"loose");
   a.equal(T.action(t,"line-"+t.e.sound),"attached");a.equal(T.action(t,"release"),"lured");
   T.tick(t,.04);a.equal(T.session(seed,t.state).state.latched,false);
   for(const n of [-1,NaN,Infinity])a.equal(T.tick(t,n),"");
   a.equal(advance(t),"held");a.deepEqual(t.actor,T.decoys[t.e.sound]);
   const restored=T.session(seed,t.state);a.deepEqual(restored.actor,t.actor);
   a.equal(T.action(t,"cross"),"stepping");a.equal(advance(t),"cross");a.equal(T.action(t,"take"),"");
   a.equal(T.action(t,"reach"),"stepping");a.equal(advance(t),"reach");a.equal(T.action(t,"take"),"filed");
   a.equal(T.session(seed,t.state).state.filed,true);
   a.equal(T.linked(T.room,T.home,false),true);
 }
});
test("the closed cage and unfinished strand cannot be manufactured by leaving the chamber",()=>{
 for(const seed of [0,2,4]){
   const e=T.edition(seed);
   a.equal(T.restore({latched:true,filed:true},e).filed,false);
   const g=T.session(seed,{rod:true});
   a.equal(T.action(g,"release"),"");
   a.equal(T.action(g,"reach"),"");a.equal(T.action(g,"take"),"");
 }
});
