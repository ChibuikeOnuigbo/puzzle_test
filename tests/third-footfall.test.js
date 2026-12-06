"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),F=require("../src/engine/ThirdFootfall");
test("each edition offers one and only one matching trail, with visibly different decoys",()=>{
 const keys=new Set();
 for(let seed=0;seed<36;seed++){
  const {e}=F.session(seed);keys.add(JSON.stringify(e));
  a.equal(e.paths.filter(v=>JSON.stringify(v)===JSON.stringify(e.trueTrack)).length,1);
  a.equal(new Set(e.paths.map(x=>JSON.stringify(x))).size,3);
  for(const id of F.steps)a.equal(F.act(F.session(seed),id),"indistinct");
  for(let wash=0;wash<4;wash++){
   const t=F.session(seed,{washes:wash});a.equal(F.act(t,"rub"),"rub");
   for(let i=0;i<e.turn;i++){a.equal(F.act(t,"press"),"pins");F.act(t,"turn");}
   a.equal(F.act(t,"press"),"print");
   if(wash){a.equal(F.act(t,F.steps[e.route]),"dark");F.act(t,"lamp");}
   for(const [i,id]of F.steps.entries())if(i!==e.route)a.equal(F.act(t,id),"false");
   a.equal(F.act(t,F.steps[e.route]),"cross");a.ok(F.linked(F.room,F.ward,true,t));
   a.equal(F.act(t,"read",F.ward),"read");a.ok(F.session(seed,t.s).s.spoken);
  }
 }
 a.equal(keys.size,36);
});
test("absent scrubbing changes light needed, never deletes evidence, room or return",()=>{
 const t=F.session(713);a.equal(F.observeReturn(t,1000,17999),false);
 a.equal(F.observeReturn(t,1000,18000),true);
 a.equal(t.s.washes,1);
 for(let n=0;n<5;n++)F.observeReturn(t,1000,22000);
 a.equal(t.s.washes,3);
 a.ok(F.linked(F.room,F.home,false,t));a.ok(F.linked(F.ward,F.room,false,t));
 a.equal(F.session(713,{spoken:true,printed:true,crossed:true}).s.spoken,false);
});
