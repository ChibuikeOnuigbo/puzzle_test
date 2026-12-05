"use strict";
const fs=require("node:fs");
const MIN=5,THRESHOLD=210*60000;
const UNASSIGNED="Earlier time (chapter not recorded)";
const sha=value=>typeof value==="string"&&/^[a-f0-9]{64}$/.test(value);
const uuid=value=>typeof value==="string"&&/^(?:[a-f0-9]{32}|[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(value);
const iso=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)?Date.parse(value):NaN;
function reasons(d,expected){
 if(!d||typeof d!=="object"||Array.isArray(d))return ["Unreadable receipt"];
 const why=[];
 if(d.format!==2||d.playtestMode!=="self-attested-first-play"||!uuid(d.runId)||typeof d.build!=="string")
   why.push("Not an opt-in first-play receipt");
 if(d.attestedFirstPlay!==true||d.attestNoOutsideSolutions!==true)why.push("Missing player attestation");
 if(!sha(d.runtimeAtStart)||d.runtimeAtStart!==d.runtimeAtFinish)why.push("Runtime fingerprint is missing or changed");
 if(expected&&d.runtimeAtStart!==expected)why.push("Not the requested runtime build");
 if(d.mode!=="full-survey"||d.ending!=="remember"||d.destination!=="register"||d.route!=="public-remember"||
   d.checksFiled?.survey!==21||d.checksFiled?.closing!==3)why.push("Not the complete public REMEMBER route");
 const start=iso(d.startedAt),end=iso(d.finishedAt),active=d.foregroundMilliseconds;
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||!Number.isSafeInteger(active)||active<=0||active>end-start+2000)
   why.push("Inconsistent play or completion clock");
 const c=d.chapterMilliseconds;
 if(!c||typeof c!=="object"||Array.isArray(c)||Object.keys(c).length===0||Object.keys(c).length>100||
    Object.values(c).some(x=>!Number.isSafeInteger(x)||x<0)||Math.abs(Object.values(c).reduce((a,b)=>a+b,0)-active)>1000)
   why.push("Chapter totals do not reconcile with the foreground clock");
 return why;
}
function median(values){
 const arr=[...values].sort((a,b)=>a-b),i=arr.length>>1;
 return arr.length%2?arr[i]:(arr[i-1]+arr[i])/2;
}
function summarize(entries,expected=null){
 const ids=new Set(), builds=new Map();
 const receipts=entries.map(({data,file})=>{
   const invalid=reasons(data,expected);
   if(!invalid.length&&ids.has(data.runId))invalid.push("Duplicate run");
   if(!invalid.length){
     ids.add(data.runId);
     const key=data.runtimeAtStart,list=builds.get(key)||[];
     list.push(data);builds.set(key,list);
   }
   return {file,usable:invalid.length===0,excluded:invalid};
 });
 const minutes=ms=>Number((ms/60000).toFixed(3));
 const cohorts=[...builds].map(([runtime,runs])=>{
   const samples=runs.map(r=>r.foregroundMilliseconds),middle=median(samples);
   const chapters=new Map();
   let earlier=0;
   for(const {chapterMilliseconds} of runs){
     if(chapterMilliseconds[UNASSIGNED]>0)earlier++;
     for(const [chapter,ms] of Object.entries(chapterMilliseconds)){
       if(ms<=0||chapter===UNASSIGNED)continue;
       const seen=chapters.get(chapter)||[];
       seen.push(ms);chapters.set(chapter,seen);
     }
   }
   const chapterTiming=Object.fromEntries([...chapters.entries()].sort(([left],[right])=>left.localeCompare(right)).map(([chapter,seen])=>[chapter,
     {receiptsWithTime:seen.length,timeMedianMinutes:seen.length>=MIN?minutes(median(seen)):null}]));
   return {runtime,samples:samples.length,medianMinutes:minutes(middle),shortestMinutes:minutes(Math.min(...samples)),longestMinutes:minutes(Math.max(...samples)),
     minimumSampleMet:samples.length>=MIN,medianTargetMet:samples.length>=MIN&&middle>=THRESHOLD,
     receiptsWithEarlierUnassignedTime:earlier,chapterTiming};
 });
 return {minimumSample:MIN,targetActiveMinutes:THRESHOLD/60000,receipts,cohorts,
   independentlyVerified:false,
   note:"Receipts are volunteered, self-attested timing evidence. Confirm distinct first-time players independently before claiming a verified duration. Foreground clocks include thinking and any idle time left unpaused. Chapter medians use only recorded visits in this build and need five receipts for the chapter itself; they are not completion rates."};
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
