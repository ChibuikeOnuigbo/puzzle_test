"use strict";

const fs=require("node:fs");
const crypto=require("node:crypto");
const gateMs=210*60*1000;
const guidedMode="guided browser regression, solutions known";
const parseTime=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)?Date.parse(s):NaN;
const validId=id=>typeof id==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
const stable=v=>Array.isArray(v)?v.map(stable):
  v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
const identity=d=>crypto.createHash("sha256").update(JSON.stringify(stable(d))).digest("hex");
function summarize(receipts,expectedTree=null){
  let consecutive=0,tree="",lastEnd=-Infinity;
  const seen=new Set(),ids=new Set();
  const runs=receipts.map(({file,data})=>{
    const d=data||{},active=d.activeMs,elapsed=d.elapsedMs;
    const route=d.routeVariant===undefined?"public-register":d.routeVariant;
    const isPublic=route==="public-register",isErase=route==="erase-reel";
    const routeProof=(d.routeVariant===undefined)||
      (isErase&&d.checks?.closingChecks===0&&d.streetFrameShown===false&&d.returnReceipt===""&&typeof d.dispatchReceipt==="string"&&/dispatch stays in its slot/.test(d.dispatchReceipt))||
      ((isPublic||route==="last-lamp"&&d.optionalLastLamp===true||route==="street-index"&&d.optionalStreetIndex===true||route==="ash-annex"&&d.optionalAshAnnex===true||route==="relief-clerk"&&d.optionalReliefClerk===true&&d.semaphoreMargin===true&&d.repairLetter===true)&&d.checks?.closingChecks===3&&typeof d.dispatchReceipt==="string"&&/has accepted number 17/.test(d.dispatchReceipt)&&typeof d.returnReceipt==="string"&&/Mara Hale’s signature/.test(d.returnReceipt))||
      (route==="sealed-custody"&&d.checks?.closingChecks===5&&typeof d.dispatchReceipt==="string"&&/address held for review/.test(d.dispatchReceipt)&&typeof d.returnReceipt==="string"&&/window archive/.test(d.returnReceipt));
    const payload=identity(d), duplicate=seen.has(payload)||(validId(d.runId)&&ids.has(d.runId));
    seen.add(payload);
    if(validId(d.runId))ids.add(d.runId);
    const structurallyValid=d.mode===guidedMode&&/^[a-f0-9]{40}$/.test(d.tree||"")&&
      Number.isSafeInteger(active)&&active>0&&Number.isSafeInteger(elapsed)&&elapsed>=active&&
      Array.isArray(d.excluded)&&d.ending===(isErase?"erase":"remember")&&Number.isSafeInteger(d.checks?.surveyCasesTotal);
    const allChecks=structurallyValid&&routeProof&&d.checks.surveyCasesTotal>0&&d.checks.surveyCasesFiled===d.checks.surveyCasesTotal&&
      Array.isArray(d.checks.browserErrors)&&!d.checks.browserErrors.length&&
      typeof d.dispatchReceipt==="string"&&d.dispatchReceipt.trim().length>0&&(isErase||typeof d.returnReceipt==="string"&&d.returnReceipt.trim().length>0);
    const start=parseTime(d.startedAt),end=parseTime(d.completedAt);
    const hasProvenance=[2,3].includes(d.schemaVersion)&&validId(d.runId)&&Number.isFinite(start)&&Number.isFinite(end)&&
      end>=start&&end-start+250>=elapsed&&end-start<=elapsed+5000;
    const pinnedBuild=d.schemaVersion===3&&/^[a-f0-9]{40}$/.test(d.commit||"")&&
      /^[a-f0-9]{64}$/.test(d.sourceCheck?.sha256||"")&&
      Number.isSafeInteger(d.sourceCheck?.verifiedResponses)&&d.sourceCheck.verifiedResponses>=2;
    const guidedPass=allChecks&&!duplicate&&(d.schemaVersion!==3||pinnedBuild);
    if(d.tree!==tree){tree=d.tree;consecutive=0;lastEnd=-Infinity;}
    const followsLastRun=hasProvenance&&start>=lastEnd;
    const durationPass=isPublic&&guidedPass&&hasProvenance&&pinnedBuild&&followsLastRun&&active>=gateMs;
    if(guidedPass&&hasProvenance)lastEnd=Math.max(lastEnd,end);
    consecutive=durationPass?consecutive+1:0;
    return {file,tree:d.tree,route,activeMinutes:structurallyValid?Number((active/60000).toFixed(3)):null,
      mode:d.mode,excluded:d.excluded,guidedPass,durationPass,duplicate,hasProvenance,pinnedBuild,followsLastRun};
  });
  const meetsExpectedTree=expectedTree===null||tree===expectedTree;
  return {guidedGateMinutes:gateMs/60000,runs,latestReceiptTree:tree,expectedTree,meetsExpectedTree,
    consecutiveDurationPassesOnLatestTree:consecutive,
    threeGuidedPasses:consecutive>=3&&meetsExpectedTree,firstPlayVerified:false,allModesCovered:false,
    note:"Only ordered, distinct guided runs of the public REMEMBER route with a pinned source fingerprint can qualify; older receipts remain smoke evidence. Optional branches, other endings, and first-time experience need independent evidence."};
}
if(require.main===module){
  try {
    const args=process.argv.slice(2),strict=args.includes("--require-duration");
    const paths=args.filter(x=>x!=="--require-duration");
    if(!paths.length)throw Error("Usage: npm run qa:playtime -- [--require-duration] FIRST.json [SECOND.json THIRD.json]");
    const expected=strict?require("node:child_process").execFileSync("git",["rev-parse","HEAD^{tree}"],
      {cwd:require("node:path").join(__dirname,"../.."),encoding:"utf8"}).trim():null;
    const result=summarize(paths.map(file=>({file,data:JSON.parse(fs.readFileSync(file,"utf8"))})),expected);
    console.log(JSON.stringify(result,null,2));
    if(result.runs.some(r=>!r.guidedPass)||(strict&&!result.threeGuidedPasses))process.exitCode=1;
  } catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={summarize,gateMs,guidedMode};
