"use strict";
const test=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/TwoTines");
test("each edition has one reachable actual matching tone, not a numeric combination",()=>{
 for(let i=0;i<96;i++){
  const e=M.edition(i),solutions=[];
  for(let material=0;material<3;material++)for(let slot=0;slot<8;slot++){
   if(M.equals(M.frequency(material,slot),e.reference))solutions.push([material,slot]);
  }
  a.deepEqual(solutions,[[e.material,e.slot]]);
 }
});
test("both evidence surfaces and the real phase are required but never trap the player",()=>{
 for(let i=0;i<96;i++){
  const e=M.edition(i),s=M.fresh(),act=(id,n)=>M.act(e,s,id,n);
  a.equal(act("strike"),"empty");
  act("material",e.material);act("slide",e.slot);
  a.equal(act("take"),"not-yet");
  while(s.phase!==e.phase)act("turn",1);
  a.equal(act("strike"),"unwitnessed");
  act("observe",0);act("observe",1);
  act("turn",1);a.equal(act("strike"),"phase");
  act("turn",-1);a.equal(act("strike"),"single");
  a.equal(act("take"),"filed");a.deepEqual(M.restore(e,s),s);
 }
});
test("visual ribbon and audible beats agree without a timer or a hidden state",()=>{
 const e=M.edition(28),s={...M.fresh(),material:e.material,slot:e.slot,phase:e.phase};
 for(const t of [0,.15,.2,180])a.deepEqual(M.measure(e,s,t),{beats:0,envelope:1,pitch:true,phase:true,picture:0});
 s.slot=(s.slot+2)%8;
 const q=M.measure(e,s);
 a.ok(q.beats>.06&&q.picture>=2);
 a.notEqual(M.measure(e,s,.5/q.beats).envelope,M.measure(e,s,0).envelope);
 a.equal(M.restore(e,{...s,joined:true,checked:true,seen:3,filed:true}).filed,false);
});

test("the rendered note uses bounded samples and audible beats derived from the same model",()=>{
 const e=M.edition(47),s={...M.fresh(),material:e.material,slot:e.slot,phase:e.phase};
 const full=M.tone(e,s,{rate:8000,seconds:.2}),offset=M.tone(e,{...s,phase:(s.phase+2)%4},{rate:8000,seconds:.2});
 a.equal(full.data.length,1600);a.equal(full.data[0],0);
 a.ok(full.data.some(x=>Math.abs(x)>.035));
 a.ok(full.data.every(x=>Number.isFinite(x)&&Math.abs(x)<=.12));
 a.ok(offset.data.every(x=>Math.abs(x)<.000001),"half-turn phase cancels at the same frequency");
 a.equal(M.tone(e,M.fresh()),null);
});
