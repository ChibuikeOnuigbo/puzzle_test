"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/SecondShadow"),S=require("../src/engine/SecondShadowSpace");
const aim=(v,x,y,z)=>{
 const dx=x-v.x,dz=z-v.z;
 return {...v,yaw:Math.atan2(dx,dz),pitch:Math.atan2(y-v.eyeY,Math.hypot(dx,dz))};
};
test("all three zones connect through the authored openings only",()=>{
 let r=S.fresh(S.front);
 for(let i=0;i<50;i++)S.move(null,r,{strafe:1},.07);
 // Started below the jamb, so this particular lateral approach is blocked.
 a.ok(r.x<S.floor[1].x1-S.radius+.003);a.equal(r.room,S.front);
 S.move(null,r,{turn:0},.07);
 r={...S.fresh(S.front),z:.21};
 for(let i=0;i<75;i++)S.move(null,r,{strafe:1},.06);
 a.equal(r.room,S.bench);a.ok(S.fits(r.x,r.z));
 for(let i=0;i<160;i++)S.move(null,r,{strafe:-1},.057);
 a.equal(r.room,S.side);a.ok(S.fits(r.x,r.z));
});
test("each rendered stop can be picked from clear ground, not a blocked side",()=>{
 const e=M.edition(33),s=M.init(e),v={...S.fresh(S.bench),x:5.52,z:.16};
 for(let row=0;row<M.lengths.length;row++)for(const stop of M.stops(row)){
   const p=S.slot(row,stop),t=S.pick({s,e},aim(v,p.x,p.y,p.z));
   a.equal(t?.name,`slide-${row}-${stop}`);
 }
 const p=S.slot(0,2),behind={...v,x:7.64,z:.17};
 a.equal(S.pick({s,e},aim(behind,p.x,p.y,p.z)),null);
});
test("invalid or foreign saved camera poses recover to the correct room",()=>{
 const s=S.restore({x:-6.5,z:.2,yaw:0,pitch:0},S.bench);
 a.deepEqual(s,S.fresh(S.bench));
 a.ok(S.fits(s.x,s.z));a.equal(S.area(s.x,s.z),S.bench);
});
test("30000 sampled high-speed sweeps do not tunnel or leave the floor",()=>{
 let n=71;const sample=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)>>>8)/0x1000000;
 for(const room of M.rooms)for(let j=0;j<100;j++){
   const v=S.fresh(room);
   for(let i=0;i<100;i++){
    S.move(null,v,{turn:(sample()-.5)*2.5,forward:(sample()-.5)*2,strafe:(sample()-.5)*2,sprint:sample()>.45},4*sample());
    a.ok(S.fits(v.x,v.z));
   }
 }
});
