"use strict";
const a=require("node:assert/strict"),{test}=require("node:test");
const {runAudit}=require("../scripts/qa/borrowed-rooms-recovery");
test("1000 adversarial seeds retain bounded in-room and Continue recovery",()=>{
 const r=runAudit();
 a.equal(r.borrowedRecovered,r.trials);a.equal(r.emptyRecovered,r.trials);
 a.equal(r.continued,4000);a.equal(r.nativeCollisionSamples,39000);
 a.ok(r.porterCatches>=499);a.ok(r.missedEchoes>=1000);
 a.ok(r.maxPorterRecoveryCasts<=2);
});
