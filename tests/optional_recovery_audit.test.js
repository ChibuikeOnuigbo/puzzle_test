"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),{specs,inspect,run}=require("../scripts/qa/live-optional-seeds");
test("a wrong step and reload never cost the ordinary exit or the original evidence",()=>{
 const rows=run(20,987);
 a.equal(rows.length,5);
 for(const row of rows){
  a.equal(row.passed,20);a.equal(row.failed,0);
  a.ok(row.smallestGraph>10&&row.largestGraph>=row.smallestGraph);
  a.ok(row.failureKinds.length>=2);
  a.ok(row.minimumActions>=3);
  a.equal(row.browserTrials,0);a.equal(row.humanTrials,0);
 }
});
test("a deliberately severed roof return makes the coverage check fail",()=>{
 const source=specs(91).find(c=>c.name==="MovingPoint");
 const mutated={...source,link:(from,to,...rest)=>from==="roofwitness"?false:source.link(from,to,...rest)};
 a.throws(()=>inspect(mutated),/loses the ordinary route back/);
});

test("an accidental promotion of the initial proof is rejected",()=>{
 const c=specs(3).find(x=>x.name==="ColdStroke");
 const mutated={...c,done:()=>true};
 a.throws(()=>inspect(mutated),/fewer than three puzzle actions/);
});
