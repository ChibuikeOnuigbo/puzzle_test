"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),Q=require("../src/engine/QuietCircuit");
const step=(t,id)=>a.ok(Q.walk(t,id),id);
test("1,000 seeded recoveries: observation and wrong brake, contact, refuge, lure, tag and return",()=>{
 for(let seed=0;seed<1000;seed++){
  const t=Q.session(seed);a.equal(Q.linked(Q.home,Q.throat,false,t),false);
  step(t,"near");a.equal(Q.act(t,"plan"),"plan");step(t,"blind");a.equal(Q.act(t,"wheel"),"wheel");
  step(t,"near");step(t,"bend");step(t,"relay");
  for(const i of [0,1,2].filter(i=>i!==t.e.side)){Q.act(t,"pin",i);a.equal(Q.act(t,"balance"),"jam");a.equal(Q.walk(t,"table"),false);}
  Q.act(t,"pin",t.e.slots.indexOf(t.e.mark));a.equal(Q.act(t,"balance"),"balance");
  let caught=0;
  for(let i=0;i<110;i++)if(Q.tick(t,.1)==="retreat")caught++;
  a.equal(caught,1);a.equal(t.at,"cover");
  step(t,"bend");step(t,"near");step(t,"hall");
  step(t,"near");step(t,"bend");Q.act(t,"distract");step(t,"relay");step(t,"table");
  for(let i=0;i<30;i++)a.notEqual(Q.tick(t,.1),"retreat");
  Q.act(t,"tag");step(t,"relay");a.equal(Q.act(t,"file"),"file");
  step(t,"bend");step(t,"near");step(t,"hall");a.equal(Q.session(seed,t.s).s.recorded,true);
  a.ok(Q.linked(Q.press,Q.bend,false,t));
 }
});
test("clue flags plus matching weight are necessary; an unsupported old flag does not manufacture a report",()=>{
 const t=Q.session(23,{recorded:true,balanced:true,tag:true});
 a.equal(t.s.recorded,false);a.equal(Q.linked(Q.bend,Q.press,true,t),false);
 step(t,"near");step(t,"bend");step(t,"relay");
 Q.act(t,"pin",t.e.side);a.equal(Q.act(t,"balance"),"missing");
});
test("light holds only a visible keeper; dropping the aim resumes pursuit",()=>{
 const t=Q.session(4,{saw:true,heard:true,balanced:true,pin:Q.edition(4).side},Q.press);
 t.watch=t.at;t.grace=0;a.equal(Q.act(t,"aim"),"aim");
 for(let i=0;i<150;i++)a.equal(Q.tick(t,.1),"");
 a.equal(t.at,"table");a.equal(t.exposed,0);
 Q.act(t,"aim");for(let i=0;i<75;i++)Q.tick(t,.1);
 a.equal(t.at,"cover");
});
