"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/PrintmakerSurvey");
const go=(s,...rs)=>rs.forEach(r=>a.equal(M.travel(s,r),true));
test("1,000 editions open two real arches and retain the fixed exits",()=>{
 for(let n=0;n<1000;n++){
  const s=M.fresh(),n1=M.design(n);
  go(s,"ledger");a.equal(M.look(s,"pin"),true);
  go(s,"plate");a.equal(M.look(s,"drain"),true);
  a.equal(M.take(s,"linen"),true);go(s,"gantry","atelier");
  a.equal(M.take(s,"roller"),true);a.equal(M.join(s),true);go(s,"gantry");
  a.equal(M.align(s,n1.upper,n,false),"unready");
  const wrong=M.bays.find(b=>b!==n1.upper);
  for(const outcome of ["miss","miss","clamped"])a.equal(M.align(s,wrong,n,true),outcome);
  go(s,"atelier");a.equal(M.unjam(s),true);go(s,"gantry");
  const from="gantry";
  if(n1.upper!=="hold"){
   a.equal(M.travel(s,n1.upper),false);
   a.ok(M.graph(s).d.reachable(from,[]).has("stair"));
  }
  a.equal(M.align(s,n1.upper,n,true),"aligned");go(s,n1.upper);
  a.equal(M.imprint(s,n),true);
  a.ok(M.graph(s).d.reachable(s.room,[]).has("stair"));
  if(n1.upper!=="hold")go(s,"hold");
  go(s,"gantry","plate");a.equal(M.travel(s,"archive"),false);
  a.equal(M.align(s,n1.lower,n,true),"aligned");go(s,n1.lower);
  a.equal(M.imprint(s,n),true);
  if(n1.lower!=="hold")go(s,"hold");
  go(s,"gantry","plate","archive");a.equal(M.take(s,"record"),true);a.equal(M.seal(s),true);
  go(s,"plate","ledger","stair");
 }
});
test("an original dropped after reprinting protects its last return arch",()=>{
 const n=6,d=M.design(n),s=M.fresh();
 s.opened=true;s.records=[d.upper,d.lower];s.room="archive";
 a.equal(M.take(s,"record"),true);go(s,"plate");
 const bay=s.records.find(b=>b!=="hold");
 const alternate=s.records.find(b=>b!==bay);
 a.equal(M.reprint(s,bay),"restored");go(s,bay);
 a.equal(M.drop(s,"record"),true);go(s,"hold","gantry","plate");
 a.equal(M.reprint(s,alternate),"protect-record");a.equal(s.visible,bay);
 a.equal(M.reprint(s,bay),"restored");go(s,bay);
 a.equal(M.take(s,"record"),true);go(s,"plate","archive");a.equal(M.seal(s),true);
});
