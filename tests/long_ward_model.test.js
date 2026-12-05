"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/LongWard");
test("all 1,000 solved floor plans still have a crossing at 0 pardon and no mandatory clock delay",()=>{
 for(let n=0;n<1000;n++){
  const s=M.fresh(0),action=(k,v)=>M.act(s,k,v,n),e=M.clues(String(n));
  a.ok(M.step(s,"east"));action("look");action("slat");
  a.ok(M.step(s,"west"));action("hinge");a.ok(M.step(s,"linen"));
  a.equal(action("polite"),"acknowledged");a.equal(action("polite"),"quiet");action("felt");
  a.ok(M.step(s,"west"));a.ok(M.step(s,"press"));a.equal(action("cradle"),"built");
  action("bed",(e.target+1)%3);
  for(let i=0;i<3;i++)a.equal(action("seat"),"misaligned");
  a.equal(s.pardon.value,0);a.equal(action("seat"),"jammed");
  a.ok(!M.step(s,"lower"));a.equal(action("cover"),"covered");
  a.equal(action("bed",e.target),"occupied");
  a.equal(action("cover"),"uncovered");
  action("bed",e.target);a.equal(action("seat"),"weight-set");a.equal(s.pardon.value,0);
  a.ok(M.step(s,"lower"));a.ok(M.step(s,"record"));a.equal(action("proof"),"filed");
  a.ok(M.step(s,"lower"));a.ok(M.step(s,"press"));a.ok(M.step(s,"east"));a.ok(M.step(s,"entry"));
 }
});
test("pause, hidden and inspection cannot move the figure or drain pardon",()=>{
 const s=M.fresh(12);const before=JSON.stringify(s.stalker);
 for(const k of ["paused","hidden","inspecting"])a.equal(M.tick(s,35,{[k]:true}).held,true);
 a.equal(JSON.stringify(s.stalker),before);a.equal(s.pardon.value,12);
 M.tick(s,.1);a.notEqual(JSON.stringify(s.stalker),before);
});
test("saved puzzle retries, courtesy uniqueness and Pardon survive without corrupting older visits",()=>{
 const s=M.fresh(4);s.room="linen";M.act(s,"polite",null,233);
 s.room="press";s.rubbed=s.hingeSeen=s.attached=true;
 M.act(s,"bed",(M.clues(233).target+1)%3,233);
 M.act(s,"seat",null,233);M.act(s,"seat",null,233);
 const z=M.restore(JSON.parse(JSON.stringify(M.pack(s))));
 a.equal(z.pardon.value,0);a.equal(z.pardon.visible,true);
 a.equal(z.pardon.strikes.get("ward-bay"),2);
 z.room="linen";a.equal(M.act(z,"polite",null,233),"quiet");
 const old=M.restore({room:"entry"});a.equal(old.pardon.value,100);a.equal(old.bed,1);
});
