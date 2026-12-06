"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),C=require("../src/engine/ServiceCourt"),S=require("../src/engine/ServiceCourtSpatial");
test("real footsteps and the illustrated lane agree on all nine layouts",()=>{
 for(let i=0;i<9;i++){
   const e=C.design(i);
   for(const [lane,x] of C.lanes.entries())for(let screen=-1;screen<3;screen++){
     const s={...C.fresh(),edition:e,screen},v={x,z:5.61,yaw:Math.PI,pitch:0};
     let r=null;
     for(let n=0;n<50&&!r;n++){
       S.move(s,v,{forward:1},.05);r=S.step(s,v);
     }
     a.equal(r,!C.safe(e,screen,lane)?"caught":lane===e.trail?"trail":"dry");
     a.equal(S.fit(s,v),true);
   }
 }
});
test("solid control post, curb and screen reject movement, and interaction follows the eye ray",()=>{
 const e=C.design(4),s={...C.fresh(),edition:e,screen:1};
 const m=S.controls[1];
 a.equal(S.fit(s,{x:m.x,z:5.81}),false);
 a.equal(S.fit(s,{x:0,z:5.81}),true);
 a.equal(S.fit(s,{x:s.edition.locks[1],z:C.screenZ}),false);
 const toward=Math.atan2(m.x-S.start.x,m.z-S.start.z);
 a.equal(S.pick(s,{...S.start,yaw:toward}).name,"rail1");
 a.equal(S.pick(s,{...S.start,yaw:0}),null);
 const bad=S.clean(s,{x:m.x,z:5.81,yaw:0,pitch:0});
 a.deepEqual(bad,S.fresh());
 s.side=e.trail;
 const curb=S.curb(e.trail);
 a.equal(S.fit(s,curb),true);
 a.equal(S.pick(s,curb).name,"sash");
});
