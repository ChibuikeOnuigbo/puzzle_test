"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {summarize,gateMs,guidedMode}=require("../scripts/qa/playtime-qualification");
const tree="b".repeat(40);
function sample(name,options={}){
  return {file:name,digest:name,data:{mode:guidedMode,tree,activeMs:gateMs,elapsedMs:gateMs+1,
    excluded:["alternate ending"],ending:"remember",dispatchReceipt:"dispatch",returnReceipt:"return",
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,browserErrors:[]},...options}};
}
test("short but healthy smoke checks are never duration passes",()=>{
  const r=summarize([sample("one",{activeMs:337207})]);assert.equal(r.runs[0].guidedPass,true);
  assert.equal(r.runs[0].durationPass,false);assert.equal(r.consecutiveDurationPassesOnLatestTree,0);
});
test("three different same-tree receipts are needed even for the guided threshold",()=>{
  const r=summarize(["a","b","c"].map(n=>sample(n)));
  assert.equal(r.threeGuidedPasses,true);
  assert.equal(r.firstPlayVerified,false);assert.equal(r.allModesCovered,false);
  assert.equal(summarize(["a","b","b"].map(n=>sample(n))).consecutiveDurationPassesOnLatestTree,0);
  assert.equal(summarize([sample("a"),sample("b"),sample("c",{tree:"c".repeat(40)})]).consecutiveDurationPassesOnLatestTree,1);
});
test("invalid, incomplete, and errored receipts cannot count",()=>{
  for(const invalid of [
    {checks:{surveyCasesFiled:20,surveyCasesTotal:21,browserErrors:[]}},
    {checks:{surveyCasesFiled:21,surveyCasesTotal:21,browserErrors:["page fault"]}},
    {ending:"erase"},{activeMs:NaN},{returnReceipt:""},{mode:"simulator"}
  ])assert.equal(summarize([sample("x",invalid)]).runs[0].guidedPass,false);
});
