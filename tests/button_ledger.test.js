"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ButtonLedger");
test("a physical sleeve and the three matching counts print exactly one allowance",()=>{
 const editions=new Set();
 for(let seed=0;seed<384;seed++){
   const e=M.edition(seed),s=M.fresh(),act=(id,i,room="buttondesk")=>M.act(s,seed,room,id,i);
   editions.add(JSON.stringify(e));
   a.equal(act("seat"),"ignored");
   a.equal(act("set",0),"ignored");
   a.equal(act("lift",null,"buttonhooks"),"lifted");
   a.equal(act("seat"),"placed");
   a.equal(act("pull"),"unset");
   const answer=e.order.map(i=>e.buttons[i]);
   for(let n0=1;n0<=4;n0++)for(let n1=1;n1<=4;n1++)for(let n2=1;n2<=4;n2++){
     const attempt={...s,dials:[n0,n1,n2]};
     const isAnswer=attempt.dials.every((n,i)=>n===answer[i]);
     a.equal(M.act(attempt,seed,"buttondesk","pull"),isAnswer?"printed":"mismatch");
     a.equal(attempt.filed,isAnswer);
   }
   for(const [i,v] of answer.entries())for(let n=0;n<v;n++)a.equal(act("set",i),"turned");
   a.equal(act("pull"),"printed");
   a.deepEqual(M.normalize(JSON.parse(JSON.stringify(s)),seed),s);
   a.equal(act("pull"),"filed");
 }
 a.equal(editions.size,384);
});
test("the wrong room and malformed old saves cannot file the receipt",()=>{
 const s=M.fresh();
 a.equal(M.act(s,13,"rainarchive","lift"),"ignored");
 a.equal(M.act(s,13,"buttonhooks","seat"),"ignored");
 a.deepEqual(M.normalize(null,13),s);
 a.equal(M.normalize({placed:true,filed:true,dials:[1,2,3]},13).filed,false);
 a.deepEqual(M.normalize({sleeve:true,placed:true,dials:[7,"4",2],filed:true},13).dials,[0,0,2]);
});
