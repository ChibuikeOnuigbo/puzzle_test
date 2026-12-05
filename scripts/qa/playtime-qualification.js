"use strict";

// Inspect real QA receipts. A solver's active time is never a first-play
// estimate, and a run covering one ending is never a full-game certificate.
const fs=require("node:fs");
const crypto=require("node:crypto");
const gateMs=210*60*1000;
const guidedMode="guided browser regression, solutions known";
function summarize(receipts){
  let consecutive=0, tree="";
  const seen=new Set();
  const runs=receipts.map(({file,data,digest})=>{
    const d=data||{}, active=d.activeMs, elapsed=d.elapsedMs;
    const structurallyValid=d.mode===guidedMode&&/^[a-f0-9]{40}$/.test(d.tree||"")&&
      Number.isInteger(active)&&active>0&&Number.isInteger(elapsed)&&elapsed>=active&&
      Array.isArray(d.excluded)&&d.ending==="remember"&&Number.isInteger(d.checks?.surveyCasesTotal);
    const allChecks=structurallyValid&&d.checks.surveyCasesTotal>0&&d.checks.surveyCasesFiled===d.checks.surveyCasesTotal&&
      Array.isArray(d.checks.browserErrors)&&!d.checks.browserErrors.length&&
      typeof d.dispatchReceipt==="string"&&d.dispatchReceipt.length>0&&typeof d.returnReceipt==="string"&&d.returnReceipt.length>0;
    const duplicate=seen.has(digest);
    seen.add(digest);
    const guidedPass=allChecks&&!duplicate;
    const durationPass=guidedPass&&active>=gateMs;
    if(d.tree!==tree){tree=d.tree;consecutive=0;}
    consecutive=durationPass?consecutive+1:0;
    return {file,tree:d.tree,activeMinutes:structurallyValid?Number((active/60000).toFixed(3)):null,
      mode:d.mode,excluded:d.excluded,guidedPass,durationPass,duplicate};
  });
  return {guidedGateMinutes:gateMs/60000,runs,consecutiveDurationPassesOnLatestTree:consecutive,
    threeGuidedPasses:consecutive>=3,firstPlayVerified:false,allModesCovered:false,
    note:"Only the current public REMEMBER route receipt is evaluated. Optional branches, other endings, and real first-time experience require independent evidence."};
}
if(require.main===module){
  try {
    const paths=process.argv.slice(2);
    if(!paths.length)throw Error("Usage: npm run qa:playtime -- FIRST.json [SECOND.json THIRD.json]");
    const result=summarize(paths.map(file=>{
      const raw=fs.readFileSync(file);
      return {file,data:JSON.parse(raw),digest:crypto.createHash("sha256").update(raw).digest("hex")};
    }));
    console.log(JSON.stringify(result,null,2));
    if(result.runs.some(r=>!r.guidedPass))process.exitCode=1;
  } catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={summarize,gateMs,guidedMode};
