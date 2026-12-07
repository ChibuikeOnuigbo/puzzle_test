"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ServiceChime");
test("all exit orders have two distinct void tells per copy and always a valid Act I route at zero Pardon",()=>{
 for(let n=0;n<1000;n++){
  const order=n%3,pardon=n%2?0:100,p=M.start(order,pardon);
  a.equal(p.get().status,"escape");
  a.equal(p.get().remaining,pardon===0?85:90);
  for(let i=0;i<3;i++){
   const marks=new Set(p.tells(i).map(x=>x.channel));
   if(i===order)a.equal(marks.size,0);
   else{a.ok(marks.has("light"));a.ok(marks.has("motion"));}
  }
  a.equal(p.choose(order,false).reason,"clue-not-filed");
  a.equal(p.choose(order,true).status,"retreat");
  a.equal(p.takeCover().status,"retreat");a.equal(p.closeLatch(),true);a.equal(p.takeCover().status,"escaped");
 }
});
test("paused, hidden and opened hints cannot silently continue or restart the clock",()=>{
 const a1=M.start(2,0);a1.time(41.2);
 for(const state of [{paused:true},{hidden:true},{help:true}])a1.time(800,state);
 const s=a1.save();a.equal(s.remaining,85-41.2);
 const a2=M.start(2,0,s);a.equal(a2.get().remaining,s.remaining);
 a.equal(a2.time(50).status,"retry");
 a.equal(M.start(2,0,a2.save()).get().status,"retry");
});
test("a false observed door does not strand the player or remove their sight card",()=>{
 for(const falseDoor of [1,2]){
   const tr=M.start(0,22);
   a.equal(tr.choose(falseDoor,true).reason,"deleted-void");a.equal(tr.pardon(),2);
   const again=M.start(2,tr.pardon());
   a.equal(again.choose(2,true).status,"retreat");
   a.equal(again.closeLatch(),true);a.equal(again.takeCover().status,"escaped");
 }
});
test("latch and cover are ordered, time still runs on retreat, and reload preserves the latch",()=>{
 const trap=M.start(0,0);
 a.equal(trap.closeLatch(),false);
 trap.choose(0,true);
 a.equal(trap.takeCover().status,"retreat");
 a.equal(trap.closeLatch(),true);
 const saved=trap.save();
 const next=M.start(0,0,saved);
 a.equal(next.get().remaining,saved.remaining);
 a.equal(next.get().status,"retreat");a.equal(next.closed(),true);
 a.equal(next.time(.7).remaining,saved.remaining-.7);
 a.equal(next.takeCover().status,"escaped");
 const out=M.start(0,0,saved);
 a.equal(out.time(100).status,"retry");
 a.equal(out.takeCover().status,"retry");
});
