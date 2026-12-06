"use strict";
const a=require("node:assert/strict"),{test}=require("node:test");
const G=require("../src/engine/ShutWindGeometry"),K=require("../src/engine/ShutWind"),S=require("../src/engine/ShutWindSpatial");
test("the real wing and plinth block swept movement while the side path stays open",()=>{
 for(let pose=0;pose<4;pose++){
   const s={...K.fresh(),pose};
   const blade=G.wing(S.heading(s)),inside={x:blade.x2*.77,z:blade.z2*.77};
   a.equal(S.fit(s,inside),false);
   a.equal(S.fit(s,{x:0,z:2.81}),false);
   a.ok(S.clear(s,{x:2.82,z:3.61},{x:2.82,z:-2.17}));
   a.equal(S.clear(s,{x:0,z:3.70},{x:0,z:2}),false);
   a.equal(S.safeControl(s,{x:1.68,z:0},"turn-left"),false);
   a.ok(S.safeControl(s,S.fresh(),"turn-right"));
   a.equal(S.fit({...s,sweeping:true,activeAngle:S.heading(s)+.23},{x:1.35,z:1.2}),false);
   a.equal(S.clean(s,{x:99,z:0,yaw:0,pitch:0}).x,S.fresh().x);
 }
});
test("a world-space ray cannot use a control behind the plank or reach the strip from the aisle",()=>{
 const s={...K.fresh(),pose:0,bent:true};
 a.equal(S.ray(s,{x:1,y:1.4,z:-1.8},{x:1,y:1.4,z:2.1}),false);
 a.equal(S.ray(s,{x:2.62,y:1.4,z:-1.8},{x:2.62,y:1.4,z:2.1}),true);
 const p={x:3.05,z:-2.09},angle=Math.atan2(S.proof.y-S.eye,p.z-S.proof.z);
 a.equal(S.pick(s,{...p,yaw:Math.PI,pitch:angle})?.name,"file");
 a.notEqual(S.pick({...s,bent:false},{...p,yaw:Math.PI,pitch:angle})?.name,"file");
 a.notEqual(S.pick(s,{x:3.05,z:-1.90,yaw:Math.PI,pitch:-.64})?.name,"file");
});
