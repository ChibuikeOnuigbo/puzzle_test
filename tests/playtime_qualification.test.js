"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {summarize,gateMs,guidedMode}=require("../scripts/qa/playtime-qualification");
const tree="b".repeat(40);
const iso=n=>new Date(Date.UTC(2026,11,5)+n).toISOString();
function sample(name,options={}){
  const slot=name.charCodeAt(0)-96, offset=slot*(gateMs+3000);
  return {file:name,data:{schemaVersion:3,commit:"a".repeat(40),sourceCheck:{verifiedResponses:181,sha256:"d".repeat(64)},runId:"00cc0000-0000-4000-8000-"+slot.toString(16).padStart(12,"0"),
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
test("archived V2 is smoke evidence, and V3 without a pinned response proof is invalid",()=>{
  const older=sample("a",{schemaVersion:2,sourceCheck:undefined});
  const adapted=sample("b",{sourceCheck:{verifiedResponses:2,sha256:"not a real fingerprint"}});
  const got=summarize([older,adapted]).runs;
  assert.equal(got[0].guidedPass,true);assert.equal(got[0].durationPass,false);
  assert.equal(got[1].guidedPass,false);assert.equal(got[1].durationPass,false);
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

test("sealed custody is independent smoke evidence, never a public duration pass",()=>{
  const alternate={routeVariant:"sealed-custody",
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,closingChecks:5,browserErrors:[]},
    dispatchReceipt:"The address held for review.",returnReceipt:"Received at the window archive."};
  const r=summarize([sample("a"),sample("b"),sample("c",alternate)]);
  assert.equal(r.runs[2].guidedPass,true);
  assert.equal(r.runs[2].durationPass,false);
  assert.equal(r.threeGuidedPasses,false);
  assert.equal(summarize([sample("x",{...alternate,returnReceipt:"Mara Hale’s signature"})]).runs[0].guidedPass,false);
  assert.equal(summarize([sample("x",{routeVariant:"unexpected"})]).runs[0].guidedPass,false);
});

test("Last Lamp verifies the optional proof without joining the public gate",()=>{
  const lamp={routeVariant:"last-lamp",optionalLastLamp:true,
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,closingChecks:3,browserErrors:[]},
    dispatchReceipt:"The register has accepted number 17.",returnReceipt:"Mara Hale’s signature is on the plate."};
  const r=summarize([sample("x",lamp)]).runs[0];
  assert.equal(r.guidedPass,true);
  assert.equal(r.durationPass,false);
  assert.equal(summarize([sample("x",{...lamp,optionalLastLamp:false})]).runs[0].guidedPass,false);
});

test("Street Index route must include its real index proof",()=>{
  const extra={routeVariant:"street-index",optionalStreetIndex:true,
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,closingChecks:3,browserErrors:[]},
    dispatchReceipt:"The register has accepted number 17.",returnReceipt:"Mara Hale’s signature is on the plate."};
  const r=summarize([sample("x",extra)]).runs[0];
  assert.equal(r.guidedPass,true);
  assert.equal(r.durationPass,false);
  assert.equal(summarize([sample("x",{...extra,optionalStreetIndex:false})]).runs[0].guidedPass,false);
});

test("the Annex variant must bring back the foil, and is never a duration pass",()=>{
  const annex={routeVariant:"ash-annex",optionalAshAnnex:true,
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,closingChecks:3,browserErrors:[]},
    dispatchReceipt:"The register has accepted number 17.",returnReceipt:"Mara Hale’s signature is on the plate."};
  const r=summarize([sample("x",annex)]).runs[0];
  assert.equal(r.guidedPass,true);
  assert.equal(r.durationPass,false);
  assert.equal(summarize([sample("x",{...annex,optionalAshAnnex:false})]).runs[0].guidedPass,false);
});

test("ERASE requires its own halted-dispatch proof and cannot qualify for duration",()=>{
  const erase={routeVariant:"erase-reel",ending:"erase",streetFrameShown:false,
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,closingChecks:0,browserErrors:[]},
    dispatchReceipt:"The dispatch stays in its slot.",returnReceipt:""};
  const r=summarize([sample("x",erase)]).runs[0];
  assert.equal(r.guidedPass,true);
  assert.equal(r.durationPass,false);
  assert.equal(summarize([sample("x",{...erase,streetFrameShown:true})]).runs[0].guidedPass,false);
});

test("Relief Clerk detour verifies all three receipts without inflating duration",()=>{
  const detour={routeVariant:"relief-clerk",optionalReliefClerk:true,semaphoreMargin:true,repairLetter:true,
    checks:{surveyCasesFiled:21,surveyCasesTotal:21,closingChecks:3,browserErrors:[]},
    dispatchReceipt:"The register has accepted number 17.",returnReceipt:"Mara Hale’s signature is on the plate."};
  const r=summarize([sample("x",detour)]).runs[0];
  assert.equal(r.guidedPass,true);assert.equal(r.durationPass,false);
  for(const key of ["optionalReliefClerk","semaphoreMargin","repairLetter"])
    assert.equal(summarize([sample("x",{...detour,[key]:false})]).runs[0].guidedPass,false);
});
