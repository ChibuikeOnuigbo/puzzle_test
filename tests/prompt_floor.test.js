"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/PromptFloor");
test("both returns and all seven physical controls are connected at multiple body sizes",()=>{
 const tw=[...F.exit,...F.horns,...F.grips,F.rack,F.record];
 for(const r of [.13,.176,.23,.28]){
  for(const t of tw){
   a.ok(F.floor(t.foot,r),JSON.stringify({t,r}));
   for(const d of F.exit){
    const run=F.path(d.foot,t.foot,r);
    a.ok(run,JSON.stringify({d,t,r}));let from=d.foot;
    for(const p of run){a.ok(F.swept(from,p,r));from=p;}
   }
  }
 }
});
test("prompt board blocks both feet and the previously clear camera sightline at realistic height",()=>{
 const near={x:0,y:1.56,z:-1.5},opposite={x:0,y:1.56,z:1.61};
 a.equal(F.visible(near,opposite),false);
 a.equal(F.swept({...near,y:0},{...opposite,y:0}),false);
 a.equal(F.visible({...near,x:1.69},{...opposite,x:1.69}),true);
 a.ok(F.path({...near,y:0},{...opposite,y:0}).length>=2);
});
