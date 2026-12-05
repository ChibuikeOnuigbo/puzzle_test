"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),R=require("../src/engine/brass-reader");
test("hardware, clues, every pin, and the witness detent are substantive",()=>{
 for(let seed=0;seed<1000;seed++){
  const e=R.edition(seed);
  const ready={...R.fresh(),seen:R.sources,taken:R.tools,mounted:R.tools,pins:e.path,sled:e.notch};
  a.equal(R.apply(e,ready,"read").notice,"accepted");
  for(const item of R.tools)a.equal(R.apply(e,{...ready,mounted:R.tools.filter(t=>t!==item)},"read").notice,"incomplete");
  for(const clue of R.sources)a.equal(R.apply(e,{...ready,seen:R.sources.filter(c=>c!==clue)},"read").notice,"incomplete");
  a.equal(R.apply(e,{...ready,sled:(e.notch+1)%4},"read").notice,"no-contact");
  for(let i=0;i<3;i++){const pins=[...e.path];pins[i]=(pins[i]+1)%5;a.equal(R.apply(e,{...ready,pins},"read").notice,"no-contact");}
 }
});
test("look, partly mounted setup, and reload never spend attempts or lose parts",()=>{
 const e=R.edition(3),ready={...R.fresh(),seen:R.sources,taken:R.tools,mounted:R.tools,sled:e.notch,pins:e.path};
 let s={...ready,pins:[null,null,null]};
 a.equal(R.apply(e,s,"read").state.fault,0);
 s={...ready,sled:(e.notch+1)%4};
 for(let i=0;i<3;i++)s=R.apply(e,s,"read").state;
 a.equal(s.held,true);
 a.equal(R.apply(e,s,"look","clock").state.fault,3);
 s=R.apply(e,JSON.parse(JSON.stringify(s)),"release").state;
 a.deepEqual(s.mounted,R.tools);a.deepEqual(s.pins,e.path);a.equal(s.fault,0);
 s=R.apply(e,s,"advance",-1).state;
 a.equal(R.apply(e,s,"read").notice,"accepted");
});
test("the real stopped time changes the phase, and both directions remain distinguishable at 8:17",()=>{
 for(let n=0;n<30;n++){
  const e=R.edition(n),later=R.edition(n,[8,1,8]);
  a.notEqual(e.notch,later.notch);
  const other=e.hand===1?(e.detent+1)%4:(e.detent+3)%4;
  a.notEqual(e.notch,other);
 }
});
test("stops are direct, don't spend attempts, and cannot move while the catch holds",()=>{
 const e=R.edition(12);
 let s=R.fresh();
 for(const i of [3,1,0,2]){
  s=R.apply(e,s,"stop",i).state;
  a.equal(s.sled,i);
  a.equal(s.fault,0);
 }
 for(const invalid of [-1,4,1.2,"0",null])a.equal(R.apply(e,s,"stop",invalid).state.sled,2);
 a.equal(R.apply(e,{...s,fault:3},"stop",1).state.sled,2);
});
