"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/EchoJoint");
test("all 1,000 valid signatures entail one true joint contact without manual clock waits",()=>{
 for(let i=0;i<1000;i++){
  const e=M.plate(String(i)),real=[0,1,2].flatMap(pivot=>[0,1,2].map(rise=>({pivot,rise}))).filter(s=>M.gap(s,i)<=.2);
  a.deepEqual(real,[{pivot:e.pivot,rise:e.rise}]);
  const s=M.fresh(),go=r=>a.ok(M.go(s,r)),act=(k,v)=>M.press(s,k,v,i);
  go("rubbing");act("upper");act("coupler");go("bench");go("service");act("lower");act("spacer");
  go("bench");a.equal(act("join"),"joined");go("adjuster");
  s.workerInside=true;a.equal(act("pivot",e.pivot),"occupied");s.workerInside=false;
  act("pivot",(e.pivot+1)%3);act("rise",e.rise);
  for(let k=0;k<3;k++)a.equal(act("settle"),"sheared");
  a.equal(act("settle"),"jammed");a.equal(M.go(s,"joint"),false);
  go("service");go("return");a.equal(act("cover"),"recovered");go("service");go("adjuster");
  act("pivot",e.pivot);a.equal(act("settle"),"bearing");go("joint");go("archive");act("file");go("lookout");act("lookout");go("return");go("landing");
  a.ok(s.proof&&s.looked);
 }
});
