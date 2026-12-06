"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FalseRookery");
test("all 36 original/reversed layouts, two necessary clues and unique physical landing",()=>{
 const seen=new Set();
 for(let seed=0;seed<36;seed++){
  const t=F.state(seed),e=t.e;seen.add(JSON.stringify(e));
  a.equal(new Set(e.trails.map(v=>v.join())).size,3);
  a.equal(F.act(t,"branch",e.branch),"unaligned");
  F.act(t,"strip");a.equal(F.act(t,"align"),"need");F.act(t,"vane");
  if(e.flip){a.equal(F.act(t,"align"),"misaligned");F.act(t,"turn");}
  a.equal(F.act(t,"align"),"aligned");
  a.equal(F.act(t,"branch",(e.branch+1)%3),"shadow");
  a.equal(F.act(t,"branch",e.branch),"route");a.equal(F.act(t,"file"),"file");
  a.equal(F.state(seed,t.s).s.receipt,true);
 }
 a.equal(seen.size,36);
});

test("all evidence stays reachable; wrong-room actions and false perches cannot open the recess",()=>{
 for(let seed=0;seed<1000;seed++){
  const t=F.state(seed);
  a.equal(F.link(F.home,F.indoor,false,t),false);
  a.equal(F.link(F.indoor,F.home,false,t),true);
  a.equal(F.link(F.outdoor,F.indoor,false,t),true);
  a.equal(F.link(F.nest,F.outdoor,false,t),true);
  a.equal(F.act(t,"strip",null,F.outdoor),"");
  F.act(t,"strip",null,F.indoor);
  F.act(t,"vane",null,F.outdoor);
  if(t.e.flip)F.act(t,"turn",null,F.indoor);
  a.equal(F.act(t,"align",null,F.indoor),"aligned");
  a.equal(F.act(t,"branch",(t.e.branch+1)%3,F.outdoor),"shadow");
  a.equal(F.link(F.outdoor,F.nest,true,t),false);
  a.equal(F.act(t,"branch",t.e.branch,F.outdoor),"route");
  a.equal(F.link(F.outdoor,F.nest,true,t),true);
  a.equal(F.act(t,"file",null,F.outdoor),"");
  a.equal(F.act(t,"file",null,F.nest),"file");
  a.ok(F.state(seed,t.s).s.receipt);
 }
});
test("a reflectance viewing reverses time stamps without changing pulse meaning",()=>{
 const f=F.edition(0),r=F.edition(18);
 const track=e=>F.timing(e.trails[e.branch]).marks;
 a.deepEqual(track(r).map(m=>m.note),track(f).map(m=>m.note).reverse());
 a.deepEqual(track(r).map(m=>m.duration),track(f).map(m=>m.duration).reverse());
 a.equal(F.state(18,{viewed:true,opened:true,receipt:true}).s.receipt,false);
});
