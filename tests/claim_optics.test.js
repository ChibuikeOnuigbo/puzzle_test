"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/claim-optics");
const P=M.props;
const arrangements=P.flatMap(p=>P.filter(q=>q!==p).map(q=>[p,q,P.find(r=>r!==p&&r!==q)])).flatMap(order=>Array.from({length:4},(_,i)=>[...order.slice(0,i),null,...order.slice(i)]));
test("three independent evidence sites and a single answer in all patterns",()=>{
 for(let i=0;i<1000;i++){
  const e=M.edition(i),solved=arrangements.filter(r=>M.matches(e,r));
  a.deepEqual(solved,[e.lineup]);
  for(const omitted of M.evidence)a.ok(arrangements.filter(r=>M.matches(e,r,M.evidence.filter(x=>x!==omitted))).length>1);
 }
});
test("both mounted tools and three exposures gate completion, wrong attempts never lose props",()=>{
 const e=M.edition(9),B=M.parts;let s=M.fresh();
 const act=(verb,arg)=>{const r=M.reduce(e,s,verb,arg);s=r.state;return r.notice;};
 const ready=()=>{
  M.evidence.forEach(x=>act("observe",x));B.forEach(x=>{act("take",x);act("fit",x);});
 };
 a.equal(act("expose"),"incomplete");a.equal(s.faults,0);
 ready();
 const bad=[...e.lineup].reverse();
 bad.forEach((prop,hook)=>{if(prop)act("hang",{prop,hook});});
 for(let i=0;i<3;i++)a.equal(act("expose"),i===2?"jammed":"wrong");
 const saved=JSON.parse(JSON.stringify(s));
 a.deepEqual(M.clean(saved),s);
 a.equal(act("observe","plate"),"observed");
 a.equal(act("expose"),"jammed");
 a.equal(act("release"),"released");
 a.deepEqual(s.slots,bad);
 for(let i=0;i<4;i++)act("unhang",i);
 e.lineup.forEach((prop,hook)=>{if(prop)act("hang",{prop,hook});});
 for(const part of B){const trial={...s,fitted:B.filter(x=>x!==part)};a.equal(M.reduce(e,trial,"expose").notice,"incomplete");}
 a.equal(act("expose"),"filed");a.equal(s.filed,true);
});

test("a malformed saved strike counter cannot skip the catch or invent a hook",()=>{
 const r=M.clean({slots:["coat","coat","none","umbrella"],faults:600,jammed:false,taken:["filter"],fitted:["filter","mount"]});
 a.deepEqual(r.slots,["coat",null,null,"umbrella"]);
 a.deepEqual(r.fitted,["filter"]);
 a.equal(r.faults,3);a.equal(r.jammed,true);
 a.equal(M.reduce(M.edition(0),r,"expose").notice,"jammed");
});
