"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),{summarize}=require("../scripts/qa/first-play-receipts");
const hash="1".repeat(64);
function sample(n,mins=211,runtime=hash){
 const foregroundMilliseconds=mins*60000,start=Date.UTC(2026,0,1,0,0,n);
 return {file:"receipt-"+n,data:{build:"house17-blind-v1",format:2,playtestMode:"self-attested-first-play",attestedFirstPlay:true,attestNoOutsideSolutions:true,
  runId:n.toString(16).padStart(32,"0"),runtimeAtStart:runtime,runtimeAtFinish:runtime,mode:"full-survey",ending:"remember",destination:"register",route:"public-remember",
  checksFiled:{survey:21,closing:3},startedAt:new Date(start).toISOString(),finishedAt:new Date(start+foregroundMilliseconds+9000).toISOString(),
  foregroundMilliseconds,chapterMilliseconds:{A:foregroundMilliseconds-42000,B:42000}}};
}
test("five same-build eligible runs are necessary; reports scope without claiming independent verification",()=>{
 const runs=[sample(1,220),sample(2,211),sample(3,210),sample(4,209),sample(5,198)];
 const report=summarize(runs,hash);a.equal(report.cohorts[0].samples,5);a.equal(report.cohorts[0].medianMinutes,210);
 a.equal(report.cohorts[0].medianTargetMet,true);a.equal(report.independentlyVerified,false);
 a.equal(summarize(runs.slice(0,4)).cohorts[0].medianTargetMet,false);
});
test("duplicate, changed, partial, older and inconsistent receipts do not inflate results",()=>{
 const bad=sample(2);bad.data.runtimeAtFinish="3".repeat(64);
 const older=sample(3);older.data.format=1;
 const partial=sample(4);partial.data.checksFiled.closing=2;
 const mismatched=sample(5);mismatched.data.foregroundMilliseconds=10;
 const other=sample(6,211,"2".repeat(64));
 const cfg=summarize([sample(1),sample(1),bad,older,partial,mismatched,other],hash);
 a.equal(cfg.cohorts[0].samples,1);a.equal(cfg.receipts.filter(r=>r.usable).length,1);
 a.equal(summarize([sample(1),other]).cohorts.length,2);
});

test("chapter coverage does not turn an optional absence, a duplicate or an old gap into time",()=>{
 const runs=Array.from({length:6},(_,i)=>sample(i+31));
 for(const [i,r] of runs.entries()){
  if(i>=2){
   r.data.chapterMilliseconds.A+=r.data.chapterMilliseconds.B;
   delete r.data.chapterMilliseconds.B;
  }
 }
 runs[2].data.chapterMilliseconds["Earlier time (chapter not recorded)"]=15000;
 runs[2].data.chapterMilliseconds.A-=15000;
 const result=summarize([runs[0],runs[0],...runs.slice(1),sample(40,211,"2".repeat(64))],hash);
 const group=result.cohorts[0];
 a.equal(group.samples,6);
 a.equal(group.receiptsWithEarlierUnassignedTime,1);
 a.deepEqual(group.chapterTiming.B,{receiptsWithTime:2,timeMedianMinutes:null});
 a.equal(group.chapterTiming.A.receiptsWithTime,6);
 a.equal(group.chapterTiming.A.timeMedianMinutes,210.875);
 a.equal(Object.hasOwn(group.chapterTiming,"Earlier time (chapter not recorded)"),false);
});

test("checkpoint evidence never qualifies as completion and uses the latest per run",()=>{
 const checkpoint=(n,chapter,mins)=>{
   const {file,data:d}=sample(n,mins);
   const {finishedAt,route,runtimeAtFinish,attestedFirstPlay,attestNoOutsideSolutions,...rest}=d;
   return {file:file+"-"+chapter,data:{...rest,format:3,playtestMode:"first-play-checkpoint",
     ending:null,destination:null,route:"in-progress",capturedAt:finishedAt,chapter,runtimeAtCapture:runtimeAtFinish}};
 };
 const cpA=checkpoint(70,"The Delivery",3),cpB=checkpoint(70,"The Service Court",12);
 const cpC=checkpoint(71,"The Last Reply",220),cpD=checkpoint(72,"The Transfer Book",1);
 const wrong=checkpoint(73,"The Service Court",5);wrong.data.runtimeAtCapture="2".repeat(64);
 const inconsistent=checkpoint(74,"The Service Court",19);inconsistent.data.foregroundMilliseconds=100;
 const parsed=summarize([sample(72),cpB,cpA,cpC,cpD,wrong,inconsistent],hash);
 a.equal(parsed.cohorts[0].samples,1);
 a.equal(parsed.cohorts[0].medianTargetMet,false);
 a.deepEqual(parsed.checkpointCohorts,[{runtime:hash,distinctRuns:2,latestChapterCounts:{"The Last Reply":1,"The Service Court":1}}]);
 a.equal(parsed.receipts.filter(x=>x.kind==="checkpoint"&&x.usable).length,4);
 a.equal(parsed.receipts.filter(x=>!x.usable).length,2);
 const interrupted=summarize([cpC],hash);
 a.deepEqual(interrupted.cohorts,[]);
 a.equal(interrupted.checkpointCohorts[0].distinctRuns,1);
});
