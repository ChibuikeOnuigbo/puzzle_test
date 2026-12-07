"use strict";
const fs=require("node:fs"),Activity=require("../../src/engine/FirstPlayActivity");
const MIN=5,THRESHOLD=210*60000;
const MAX_CHAPTER_ROWS=512;
const chapterEntries=map=>{
 if(!map||typeof map!=="object"||Array.isArray(map))return null;
 const rows=Object.entries(map);
 if(rows.length>MAX_CHAPTER_ROWS||rows.some(([name])=>!name.trim()||name.length>120))return null;
 return rows;
};
const UNASSIGNED="Earlier time (chapter not recorded)",legacy="house17-blind-v1";
const knownBuild=d=>[legacy,Activity.version].includes(d.build);
const sha=value=>typeof value==="string"&&/^[a-f0-9]{64}$/.test(value);
const uuid=value=>typeof value==="string"&&/^(?:[a-f0-9]{32}|[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(value);
const iso=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)?Date.parse(value):NaN;
function reasons(d,expected){
 if(!d||typeof d!=="object"||Array.isArray(d))return ["Unreadable receipt"];
 const why=[];
 if(d.format!==2||d.playtestMode!=="self-attested-first-play"||!uuid(d.runId)||!knownBuild(d))
   why.push("Not an opt-in first-play receipt");
 if(d.attestedFirstPlay!==true||d.attestNoOutsideSolutions!==true)why.push("Missing player attestation");
 if(!sha(d.runtimeAtStart)||d.runtimeAtStart!==d.runtimeAtFinish)why.push("Runtime fingerprint is missing or changed");
 if(expected&&d.runtimeAtStart!==expected)why.push("Not the requested runtime build");
 if(d.mode!=="full-survey"||d.ending!=="remember"||d.destination!=="register"||d.route!=="public-remember"||
   d.checksFiled?.survey!==21||d.checksFiled?.closing!==3)why.push("Not the complete public REMEMBER route");
 why.push(...clockReasons(d,d.finishedAt),...activityReasons(d));
 return why;
}
function clockReasons(d,closedAt){
 const why=[];
 const start=iso(d.startedAt),end=iso(closedAt),active=d.foregroundMilliseconds;
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||!Number.isSafeInteger(active)||active<=0||active>end-start+2000)
   why.push("Inconsistent play or completion clock");
 const c=chapterEntries(d.chapterMilliseconds);
 if(!c?.length||c.some(([,ms])=>!Number.isSafeInteger(ms)||ms<0)||
    Math.abs(c.reduce((total,[,ms])=>total+ms,0)-active)>1000)
   why.push("Chapter totals do not reconcile with the foreground clock");
 return why;
}
function activityReasons(d){
 if(d.build!==Activity.version)return [];
 const a=d.activity,c=chapterEntries(a?.chapters),fg=d.chapterMilliseconds;
 if(a?.basis!==Activity.basis||a?.graceMs!==Activity.graceMs||!Number.isSafeInteger(a.milliseconds)||
    a.milliseconds<0||a.milliseconds>d.foregroundMilliseconds||!c||
    c.some(([name,ms])=>!Object.hasOwn(fg||{},name)||!Number.isSafeInteger(ms)||ms<=0||ms>fg[name])||
    c.reduce((total,[,ms])=>total+ms,0)!==a.milliseconds)
   return ["Recent-input activity does not reconcile with the foreground clock"];
 return [];
}
function checkpointReasons(d,expected){
 const why=[];
 if(d.format!==3||!uuid(d.runId)||!knownBuild(d)||d.mode!=="full-survey"||
    d.route!=="in-progress"||d.ending!==null||d.destination!==null||typeof d.chapter!=="string"||!d.chapter.trim()||d.chapter.length>120)
   why.push("Not an in-progress checkpoint");
 if(!sha(d.runtimeAtStart)||d.runtimeAtStart!==d.runtimeAtCapture)why.push("Runtime fingerprint is missing or changed");
 if(expected&&d.runtimeAtStart!==expected)why.push("Not the requested runtime build");
 return why.concat(clockReasons(d,d.capturedAt),activityReasons(d));
}
function median(values){
 const arr=[...values].sort((a,b)=>a-b),i=arr.length>>1;
 return arr.length%2?arr[i]:(arr[i-1]+arr[i])/2;
}
function summarize(entries,expected=null){
 const ids=new Set(), builds=new Map(), progress=new Map();
 const receipts=entries.map(({data,file})=>{
   if(data?.playtestMode==="first-play-checkpoint"){
     const invalid=checkpointReasons(data,expected);
     if(!invalid.length){
       const key=data.runtimeAtStart+"/"+data.runId,prior=progress.get(key);
       if(!prior||iso(prior.capturedAt)<iso(data.capturedAt))progress.set(key,data);
     }
     return {file,kind:"checkpoint",usable:invalid.length===0,excluded:invalid};
   }
   const invalid=reasons(data,expected);
   if(!invalid.length&&ids.has(data.runId))invalid.push("Duplicate run");
   if(!invalid.length){
     ids.add(data.runId);
     const basis=data.build===Activity.version?Activity.basis:"foreground-only";
     const key=data.runtimeAtStart+"/"+basis,list=builds.get(key)||[];
     list.push(data);builds.set(key,list);
   }
   return {file,kind:"completion",usable:invalid.length===0,excluded:invalid};
 });
 const minutes=ms=>Number((ms/60000).toFixed(3));
 const cohorts=[...builds.values()].map(runs=>{
   const runtime=runs[0].runtimeAtStart,active=runs[0].build===Activity.version;
   const samples=runs.map(r=>active?r.activity.milliseconds:r.foregroundMilliseconds),middle=median(samples);
   const chapters=new Map();
   let earlier=0;
   for(const run of runs){
     if(run.chapterMilliseconds[UNASSIGNED]>0)earlier++;
     const values=active?run.activity.chapters:run.chapterMilliseconds;
     for(const [chapter,ms] of Object.entries(values)){
       if(ms<=0||chapter===UNASSIGNED)continue;
       const seen=chapters.get(chapter)||[];
       seen.push(ms);chapters.set(chapter,seen);
     }
   }
   const chapterTiming=Object.fromEntries([...chapters.entries()].sort(([left],[right])=>left.localeCompare(right)).map(([chapter,seen])=>[chapter,
     {receiptsWithTime:seen.length,timeMedianMinutes:seen.length>=MIN?minutes(median(seen)):null}]));
   return {runtime,clockBasis:active?Activity.basis:"foreground-only",samples:samples.length,medianMinutes:minutes(middle),
     shortestMinutes:minutes(Math.min(...samples)),longestMinutes:minutes(Math.max(...samples)),
     minimumSampleMet:samples.length>=MIN,medianTargetMet:active&&samples.length>=MIN&&middle>=THRESHOLD,
     receiptsWithEarlierUnassignedTime:earlier,chapterTiming};
 });
 const checkpointGroups=new Map();
 const completed=new Set([...builds.values()].flatMap(runs=>runs.map(run=>run.runtimeAtStart+"/"+run.runId)));
 for(const [key,d] of progress){
   if(completed.has(key))continue;
   const group=checkpointGroups.get(d.runtimeAtStart)||[];
   group.push(d);
   checkpointGroups.set(d.runtimeAtStart,group);
 }
 const checkpointCohorts=[...checkpointGroups].map(([runtime,runs])=>{
   const chapters=new Map();
   for(const run of runs)chapters.set(run.chapter,1+(chapters.get(run.chapter)||0));
   return {runtime,distinctRuns:runs.length,
     latestChapterCounts:Object.fromEntries([...chapters.entries()].sort(([a],[b])=>a.localeCompare(b)))};
 });
 return {minimumSample:MIN,targetActiveMinutes:THRESHOLD/60000,receipts,cohorts,checkpointCohorts,
   independentlyVerified:false,
   note:"Receipts are volunteered, self-attested timing evidence. Confirm distinct first-time players independently before claiming a verified duration. The recent-input clock includes up to 90 seconds after each input, so it estimates activity, not attention. Legacy foreground-only receipts cannot meet the active target. Chapter medians use only recorded visits in this build and need five receipts for the chapter itself; they are not completion rates. Checkpoints show the latest reported chapter, not a verified dropout or completed run."};
}
if(require.main===module)try{
 const argv=process.argv.slice(2),prefix="--fingerprint=";
 const expected=argv.find(x=>x.startsWith(prefix))?.slice(prefix.length)||null;
 const paths=argv.filter(x=>!x.startsWith(prefix));
 if(!paths.length||(expected&&!sha(expected)))throw Error("Usage: node scripts/qa/first-play-receipts.js [--fingerprint=HEX] RECEIPTS...");
 const result=summarize(paths.map(file=>({file,data:JSON.parse(fs.readFileSync(file,"utf8"))})),expected);
 console.log(JSON.stringify(result,null,2));if(result.receipts.some(r=>!r.usable))process.exitCode=1;
}catch(e){console.error(e.message);process.exitCode=1;}
module.exports={summarize,MIN,THRESHOLD};
