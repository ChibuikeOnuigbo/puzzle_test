"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ReturnShunt");
const {home,desk,cover}=M.rooms;
function prepare(seed,{sheet=false}={}){
 const e=M.edition(seed),s=M.initial(),go=r=>a.ok(M.arrive(s,r),r);
 const at=(v,expected)=>a.equal(M.act(s,s.room,v,seed),expected,v);
 const clock=(dt,o)=>M.pulse(s,seed,dt,o);
 go(desk);at("trip","unready");go(e.live);go(desk);go(e.lost);go(desk);
 go(cover);at("wind","wound");go(desk);at("trip","unready");
 at("face","instruments");at("trip","lost");
 a.deepEqual(M.missing(s),{room:e.lost,tells:["still-thread","dead-rebound"]});
 a.equal(M.arrive(s,e.lost),false);
 if(sheet){
  at("swap","no-weight");go(cover);at("hide","hidden");at(e.tone,"lure");
  a.equal(clock(2.5),"scale-loaded");go(desk);at("swap","observed");
  at("face","instruments");at("swap","traded");
  a.equal(M.visible(s),false);go(e.lost);at("lift","lifted");go(desk);
 }
 return {e,s,go,at,clock};
}
test("every edition files by survey, lure, trade, retrieve and recognise, with actor identity intact",()=>{
 for(let seed=0;seed<384;seed++){
  const {s,e,go,at}=prepare(seed,{sheet:true});
  const stored={...s.runner};const save=M.restore(JSON.parse(JSON.stringify(s)),seed,s.room);
  a.deepEqual(save.runner,stored);a.equal(save.gone,e.live);
  at("return","restored");
  a.equal(M.visible(s),true);a.equal(s.runner.id,stored.id);a.equal(s.runner.steps,stored.steps);
  a.equal(s.runner.room,stored.room);at("verify","same-runner");go(cover);at("file","filed");
  a.ok(s.done);a.ok(M.linked(s,desk,home));
 }
});
test("an overdue automatic swap waits while the player is in the returning chamber",()=>{
 const seed=39,{s,e,go,at,clock}=prepare(seed,{sheet:true});go(e.lost);
 for(const signal of ["paused","hidden","inspecting"]){
  const old=s.timer;a.equal(clock(80,{[signal]:true}),"");a.equal(s.timer,old);
 }
 a.equal(clock(80),"");a.equal(s.timer,0);a.equal(s.gone,e.live);
 go(desk);a.equal(clock(.01),"restored");at("verify","same-runner");go(cover);at("file","filed");
});
test("unlit mistakes and close approach are reversible, without returning the world or losing the strip",()=>{
 const seed=3,{s,e,go,at,clock}=prepare(seed);
 go(cover);at(e.tone,"keep-low");at("hide","hidden");
 at(e.tone==="cup"?"reed":"cup","wrong-ring");a.equal(clock(2.5),"found-desk");
 go(desk);a.equal(clock(2.9),"retreat");a.equal(s.room,cover);a.ok(s.covered);
 at(e.tone,"lure");a.equal(clock(2.5),"scale-loaded");go(desk);
 at("face","instruments");at("swap","traded");go(e.lost);at("lift","lifted");
 go(desk);at("return","restored");go(e.live);a.equal(clock(3),"retreat");
 a.equal(M.carried(s),"inventory");a.ok(s.retreats>=2);go(desk);at("verify","same-runner");
 go(cover);at("file","filed");
});
test("a partial old save cannot fabricate the circuit or keep a missing checkpoint",()=>{
 const s=M.restore({done:true,phase:"traded",sheet:true,checkedReturn:true},0,M.rooms.east);
 a.equal(s.phase,"survey");a.equal(s.done,false);a.equal(s.sheet,false);
 const {e,s:t}=prepare(0,{sheet:true});
 const safe=M.restore(t,0,e.live);a.equal(safe.room,desk);
});
