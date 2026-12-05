"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {summarize,gateMs,guidedMode}=require("../scripts/qa/playtime-qualification");
const tree="b".repeat(40);
const iso=n=>new Date(Date.UTC(2026,11,5)+n).toISOString();
function sample(name,options={}){
  const slot=name.charCodeAt(0)-96, offset=slot*(gateMs+3000);
  return {file:name,data:{schemaVersion:2,runId:"00cc0000-0000-4000-8000-"+slot.toString(16).padStart(12,"0"),
    startedAt:iso(offset),completedAt:iso(offset+gateMs+1200),mode:guidedMode,tree,activeMs:gateMs,elapsedMs:gateMs+1,
    excluded:["alternate ending"],ending:"remember",dispatchReceipt:"dispatch",returnReceipt:"return",
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,browserErrors:[]},...options}};
}
test("short but healthy smoke checks are never duration passes",()=>{
  const r=summarize([sample("a",{activeMs:337207})]);assert.equal(r.runs[0].guidedPass,true);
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

test("archived V1 receipts show smoke evidence but cannot qualify",()=>{
  const d=sample("a");delete d.data.schemaVersion;delete d.data.runId;
  const r=summarize([d]).runs[0];assert.equal(r.guidedPass,true);assert.equal(r.durationPass,false);
});
test("rewrapped copies and overlapping runs cannot inflate a streak",()=>{
  const x=sample("a"), y=sample("b"), z=sample("c");
  const copied={file:"another.json",data:Object.fromEntries(Object.entries(x.data).reverse())};
  assert.equal(summarize([x,copied]).runs[1].duplicate,true);
  copied.data.publishedCommit="a".repeat(40);
  assert.equal(summarize([x,copied]).runs[1].duplicate,true);
  y.data.startedAt=x.data.startedAt;
  assert.equal(summarize([x,y,z]).consecutiveDurationPassesOnLatestTree,1);
});

test("archived streaks cannot qualify a different checkout",()=>{
  const xs=["a","b","c"].map(n=>sample(n));
  const r=summarize(xs,"d".repeat(40));assert.equal(r.consecutiveDurationPassesOnLatestTree,3);
  assert.equal(r.meetsExpectedTree,false);assert.equal(r.threeGuidedPasses,false);
});
