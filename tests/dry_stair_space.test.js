"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),S=require("../src/engine/DryStairSpace");
test("fixed threshold cheeks leave a real clear lane through both openings",()=>{
 for(const side of [-1,1]){
  for(let x=1;x<1.89;x+=.03){
   a.equal(S.canStand(x*side,0),true);
   if(x>=1.27&&x<=1.58)a.equal(S.canStand(x*side,.69),false);
  }
 }
 assertNoBench();
 function assertNoBench(){
  for(const [x,z] of [[-3,-1.0],[2.84,-1.1],[-3.8,1.15],[3.9,1.0]])a.equal(S.canStand(x,z),false);
 }
});
test("a camera can walk through both clear bores and step up only on the raised end",()=>{
 const t={...S.start[S.H],x:0,z:0,yaw:Math.PI/2};
 for(let i=0;i<34;i++)S.move(t,{forward:1},.041);
 a.equal(t.room,S.R);a.ok(t.x>2.7);
 for(let i=0;i<10;i++)S.move(t,{forward:1},.041);
 t.yaw=0;
 for(let i=0;i<33;i++)S.move(t,{forward:1},.032);
 a.equal(S.floorY(t.x,t.z),.18);a.ok(t.eyeY>=1.74);
 t.yaw=Math.PI;
 for(let i=0;i<18;i++)S.move(t,{forward:1},.04);
 t.yaw=-Math.PI/2;
 for(let i=0;i<92;i++)S.move(t,{forward:1},.042);
 a.equal(t.room,S.L);a.ok(t.x<-2.9);
});
test("the gauge and shutter hit targets require a real line of sight within one room",()=>{
 const point=(p,v)=>{
  const x=p.x-v.x,z=p.z-v.z,y=p.y-v.eyeY;
  return {...v,yaw:Math.atan2(x,z),pitch:Math.atan2(y,Math.hypot(x,z))};
 };
 const rail={...S.start[S.L],x:-2.72,z:.01};
 for(const p of [S.stops[2],S.flip,S.seat])a.equal(S.pick({},point(p,rail))?.kind,p.kind);
 const outside={...S.start[S.H],x:0,z:0};
 a.equal(S.pick({},point(S.seat,outside)),null);
 const view={...S.start[S.R],x:3.13,z:-.03};
 a.equal(S.nearSide(view),1);a.equal(S.pick({},point(S.witness,view))?.kind,"observe");
});
test("the revealed impression supersedes its nearly collinear lowering handle",()=>{
 const p=S.railProof,v={...S.start[S.L],x:-2.84,z:.12,ey:1.60};
 const vx=p.x-v.x,vy=p.y-v.eyeY,vz=p.z-v.z;
 const aim={...v,yaw:Math.atan2(vx,vz),pitch:Math.atan2(vy,Math.hypot(vx,vz))};
 a.equal(S.pick({seat:true},aim)?.kind,"read-rail");
 a.notEqual(S.pick({seat:false},aim)?.kind,"read-rail");
});
