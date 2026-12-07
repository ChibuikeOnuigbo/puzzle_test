"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),{summarize}=require("../scripts/qa/first-play-receipts");
const hash="1".repeat(64);
function sample(n,mins=211,runtime=hash){
 const foregroundMilliseconds=mins*60000,start=Date.UTC(2026,0,1,0,0,n);
 return {file:"receipt-"+n,data:{build:"house17-blind-v2",format:2,playtestMode:"self-attested-first-play",attestedFirstPlay:true,attestNoOutsideSolutions:true,
  runId:n.toString(16).padStart(32,"0"),runtimeAtStart:runtime,runtimeAtFinish:runtime,mode:"full-survey",ending:"remember",destination:"register",route:"public-remember",
  checksFiled:{survey:21,closing:3},startedAt:new Date(start).toISOString(),finishedAt:new Date(start+foregroundMilliseconds+9000).toISOString(),
  foregroundMilliseconds,chapterMilliseconds:{A:foregroundMilliseconds-42000,B:42000},
  activity:{basis:"recent-input-v1",graceMs:90000,milliseconds:foregroundMilliseconds,chapters:{A:foregroundMilliseconds-42000,B:42000}}}};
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
   r.data.activity.chapters.A+=r.data.activity.chapters.B;
   delete r.data.activity.chapters.B;
  }
 }
 runs[2].data.chapterMilliseconds["Earlier time (chapter not recorded)"]=15000;
 runs[2].data.chapterMilliseconds.A-=15000;
 runs[2].data.activity.chapters.A-=15000;
 runs[2].data.activity.milliseconds-=15000;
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

test("idle foreground and legacy receipts never put a cohort over the active target",()=>{
 const idle=Array.from({length:5},(_,i)=>sample(i+100,250));
 for(const {data} of idle){data.activity.milliseconds=207*60000;data.activity.chapters={A:207*60000};}
 const historical=Array.from({length:5},(_,i)=>sample(i+110,300));
 for(const {data} of historical){data.build="house17-blind-v1";delete data.activity;}
 const report=summarize([...idle,...historical],hash);
 a.deepEqual(report.cohorts.map(c=>[c.clockBasis,c.medianMinutes,c.medianTargetMet]),
  [["recent-input-v1",207,false],["foreground-only",300,false]]);
 a.equal(report.receipts.filter(x=>x.usable).length,10);
});

test("impossible, detached and re-labeled activity totals do not qualify",()=>{
 const bad=[sample(151),sample(152),sample(153),sample(154),sample(155)];
 bad[0].data.activity.graceMs=600000;
 bad[1].data.activity.milliseconds++;
 bad[2].data.activity.chapters.extra=1;
 bad[3].data.activity=null;
 bad[4].data.activity.chapters.A+=700000;
 a.equal(summarize(bad,hash).receipts.filter(x=>x.usable).length,0);
});

test("completion and checkpoint receipts can cover every currently named chapter",()=>{
 const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
 const config=fs.readFileSync(path.join(__dirname,"../js/config.js"),"utf8").split("/* Per-room presentation config")[0];
 const chapterList=[...vm.runInNewContext(config+"\nCHAPTER_TIMINGS;")];
 a.ok(chapterList.length>100,"reproduce rejection of the actual campaign's complete chapter ledger");
 const scenarios=Array.from({length:5},(_,i)=>sample(170+i,211+i));
 for(const {data} of scenarios){
  const each=Math.floor(data.foregroundMilliseconds/chapterList.length);
  const c=Object.fromEntries(chapterList.map((name,i)=>[name,each+(i===0?data.foregroundMilliseconds%chapterList.length:0)]));
  data.chapterMilliseconds=c;data.activity.chapters={...c};
 }
 const d=scenarios[0].data;
 const checkpoint={file:"all-chapters-checkpoint",data:{...d,runId:"a".repeat(32),format:3,
  playtestMode:"first-play-checkpoint",route:"in-progress",ending:null,destination:null,
  capturedAt:d.finishedAt,runtimeAtCapture:d.runtimeAtStart,chapter:"The Second Pair"}};
 const parsed=summarize([...scenarios,checkpoint],hash);
 a.ok(parsed.receipts.every(x=>x.usable));
 a.equal(parsed.cohorts[0].samples,5);
 a.equal(parsed.cohorts[0].chapterTiming["The Second Pair"].receiptsWithTime,5);
 a.equal(parsed.checkpointCohorts[0].distinctRuns,1);
 a.equal(parsed.independentlyVerified,false,"synthetic fixtures are not human timing");
});

test("still rejects unbounded or malformed chapter maps",()=>{
 const oversized=sample(201),badLabel=sample(202);
 const c=Object.fromEntries(Array.from({length:513},(_,i)=>["chapter "+i,100]));
 const f=513*100;
 Object.assign(oversized.data,{foregroundMilliseconds:f,chapterMilliseconds:c});
 Object.assign(oversized.data.activity,{milliseconds:f,chapters:c});
 badLabel.data.chapterMilliseconds={"":badLabel.data.foregroundMilliseconds};
 badLabel.data.activity.chapters=badLabel.data.chapterMilliseconds;
 const rejected=summarize([oversized,badLabel],hash).receipts;
 a.ok(rejected.every(r=>!r.usable));
});
