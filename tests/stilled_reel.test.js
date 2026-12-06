"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/StilledReel");
test("the late image must be compared with the physical rack to file the missing move",()=>{
 const patterns=new Set();
 for(let n=0;n<1000;n++){
   const e=M.edition(n),s=M.fresh(),f=e.stale,wrong=(f+1)%3;
   patterns.add(JSON.stringify(e));
   a.deepEqual(M.choices.filter(i=>e.before[i]===e.late[i]),[f]);
   a.deepEqual(M.choices.filter(i=>e.actual[i]!==e.late[i]),[f]);
   a.ok(M.choices.every(i=>e.actual[i]!==e.before[i]));
   const act=(id,v,room="reelbooth")=>M.act(s,n,room,id,v);
   a.equal(act("print"),"no-strip");
   a.equal(act("sample",f),"ignored");a.equal(act("feed",f),"tuned");
   a.equal(M.visible(s,e),e.before[f]);
   act("sample",wrong,"reelbay");a.equal(act("print"),"both-frames");
   act("switch");a.equal(M.visible(s,e),e.late[f]);
   a.equal(act("print"),"mismatch");
   act("sample",f,"reelbay");act("feed",wrong);
   a.equal(act("print"),"both-frames");
   act("switch");a.equal(act("print"),"mismatch");
   act("feed",f);a.equal(act("print"),"printed");
   a.equal(act("sample",wrong,"reelbay"),"ignored");
   act("feed",wrong);
   const restored=M.normalize(JSON.parse(JSON.stringify(s)),n);
   a.equal(restored.filed,true);
   a.deepEqual(restored.sample,{feed:f,slot:e.actual[f]});
 }
 a.ok(patterns.size>=100);
});
test("normalization rejects a pressure mark incompatible with its real rack or an invented print",()=>{
 const e=M.edition(0);
 const candidate={feed:e.stale,sample:{feed:e.stale,slot:e.before[e.stale]},earlySeen:-1,lateSeen:128,filed:true};
 a.deepEqual(M.normalize(candidate,0),M.fresh());
});
