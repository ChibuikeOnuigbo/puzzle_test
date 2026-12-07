"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),S=require("../src/engine/PromptSignal");
function hear(t,i){
 a.ok(S.strike(t,i));const heard=[],seen=[];
 for(let k=0;k<70&&t.pulse;k++){
   const f=S.tick(t,(k%4)*17+19);
   heard.push(...f.beat.map(b=>b.at));
   seen.push(...f.needle.map(b=>b.start));
 }
 a.deepEqual(heard,seen);
 a.equal(t.pulse,null);
 return heard;
}
test("240 editions have one convincing coupled decoy and one independent response",()=>{
 for(let n=0;n<240;n++){
  const t=S.fresh(n*37),e=t.e,open=[],damped=[];
  for(const i of S.mouth){if(S.matched(e,hear(t,i)))open.push(i);}
  a.deepEqual(open,[e.dry,e.fake].sort((a,b)=>a-b));
  a.equal(S.file(t,e.dry),false);
  a.ok(S.takeFelt(t));a.ok(S.blanket(t,1-e.felt));
  for(const i of S.mouth)a.equal(S.matched(e,hear(t,i)),open.includes(i));
  a.equal(S.file(t,e.dry),false);
  S.remove(t);a.ok(S.blanket(t,e.felt));
  for(const i of S.mouth){if(S.matched(e,hear(t,i)))damped.push(i);}
  a.deepEqual(damped,[e.dry]);
  a.equal(S.file(t,e.fake),false);a.equal(S.file(t,e.dry),true);
  const r=S.fresh(n*37,S.save(t));a.equal(r.done,true);
  a.equal(S.fresh(n*37+1,S.save(t)).done,false);
 }
});
test("no overlapping ringing, phantom result from restarting, or lockout from a wrong choice",()=>{
 const t=S.fresh(17),i=t.e.dry;
 a.ok(S.strike(t,i));a.equal(S.strike(t,i),false);a.equal(S.takeFelt(t),false);
 a.equal(S.file(t,i),false);
 const r=S.fresh(17,S.save(t));a.equal(r.pulse,null);a.equal(r.seen[i],0);
 a.ok(S.takeFelt(r));a.ok(S.blanket(r,t.e.felt));a.ok(S.remove(r));
 hear(r,i);S.takeFelt(r);S.blanket(r,t.e.felt);hear(r,i);
 for(let j=0;j<25;j++)a.equal(S.file(r,r.e.fake),false);
 a.equal(S.file(r,i),true);
});
