"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FixedLanding"),S=require("../src/engine/FixedLandingWalk");
function walk(t,v,input,n){for(let i=0;i<n;i++){S.move(t,v,input,.085);a.ok(S.fits(t,v.x,v.z));}}
test("the shutter, jamb and cabinet are solid until the same physical passage opens",()=>{
 for(let seed=0;seed<56;seed++){
   const t=F.session(seed),p=S.fresh(),on=s=>Object.assign(t.s,s);
   walk(t,p,{forward:1,sprint:true},35);a.equal(p.room,"glass");a.ok(p.z<2.39);
   on({open:true});walk(t,p,{forward:1},14);a.equal(p.room,"tally");
   a.deepEqual(S.restore(t,p,"tally"),p);walk(t,p,{forward:-1},17);a.equal(p.room,"glass");
   const v={...S.fresh(),x:-1.31,z:-.72};walk(t,v,{forward:1},18);
   a.ok(v.z<.38);a.ok(!S.fits(t,-1.31,.56));
   const post={...S.fresh(),x:.78,z:1.95};walk(t,post,{forward:1},21);a.equal(post.room,"glass");
   a.deepEqual(S.restore(t,{x:999,z:5.45,yaw:0,pitch:0},"tally"),S.fresh("tally"));
 }
});
test("only reachable fittings in the current chamber respond, with solid sight clearance",()=>{
 const t=F.session(2),f=S.usable[0];
 const v={...S.fresh(),x:f.x,z:f.z-1.02,pitch:Math.atan2(f.y-S.eye,1.02)};
 a.equal(S.pick(t,v).name,"left");
 const behind={...v,z:1.95,yaw:Math.PI,pitch:Math.atan2(f.y-S.eye,1.95-f.z)};
 a.equal(S.pick(t,behind),null);
 t.flow={};a.equal(S.pick(t,v),null);
 t.flow=null;t.s.open=true;
 a.equal(S.pick(t,v),null);
 const rec=S.usable.at(-1),near={...S.fresh("tally"),x:rec.x,z:rec.z-1.0,pitch:Math.atan2(rec.y-S.eye,1)};
 a.equal(S.pick(t,near).name,"record");
 t.s.filed=true;a.equal(S.pick(t,near),null);
});
