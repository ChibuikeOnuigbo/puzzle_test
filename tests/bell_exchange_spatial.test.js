"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/BellExchangeSpatial");
test("continuous movement respects frame clamps, both missing paths and protected backtrack",()=>{
 for(const [heading,deleted] of [[0,"dry-archive"],[Math.PI/2,"wash-archive"]]){
  const s={deleted},p=m.fresh();
  m.move(s,p,{turn:0,forward:1,paused:true},50);a.deepEqual(p,m.fresh());
  p.yaw=heading;
  for(let i=0;i<30;i++)m.move(s,p,{forward:1},60);
  a.equal(p.room,"tower");a.ok(Math.max(p.x,p.z)<1.25);a.equal(m.pick(s,p),null);
  s.deleted=null;
  for(let i=0;i<8;i++)m.move(s,p,{forward:1},.1);
  a.equal(p.room,deleted);
  a.match(m.pick(s,p)?.name??"",/^(dry|wash)-folio/);
  for(let i=0;i<26&&p.room!=="tower";i++)m.move(s,p,{forward:-1},.1);
  a.equal(p.room,"tower");
  p.yaw=Math.PI;p.x=0;p.z=0;
  for(let i=0;i<17;i++)m.move(s,p,{forward:1},.1);
  a.equal(p.room,"stairs");a.equal(m.pick(s,p)?.name,"return");
 }
});
test("collision cannot tunnel and never allows a corner to expose an impossible room",()=>{
 for(let i=0;i<480;i++){
  const s={deleted:i%2?"wash-archive":"dry-archive"},p=m.fresh();
  p.yaw=i/480*Math.PI*2;
  for(let j=0;j<21;j++){
   m.move(s,p,{forward:2.1,strafe:.2},.25);
   a.ok(m.safe(s,p.x,p.z));a.notEqual(p.room,s.deleted);
  }
 }
});
test("a visible keeper blocks a walk but can be skirted on either side",()=>{
 const s={deleted:null},keeper={room:"wash-archive",position:{x:3.2,z:0}};
 for(const side of [-1,1]){
   const v={...m.fresh(),yaw:Math.PI/2,z:side*.001};
   for(let i=0;i<50;i++)m.move(s,v,{forward:1},.05,keeper);
   a.ok(v.x<3.2&&m.bodyGap(s,keeper,v)>=m.clearance);
   a.ok(m.bodyGap(s,keeper,v)<m.clearance+.08);
   for(let i=0;i<9;i++)m.move(s,v,{strafe:side},.05,keeper);
   a.ok(Math.abs(v.z)>.65);
   for(let i=0;i<14;i++)m.move(s,v,{forward:1},.05,keeper);
   a.ok(v.x>3.2+.44);
 }
 const overlap={...m.fresh(),x:3.2,z:0,room:"wash-archive",yaw:Math.PI/2};
 m.move(s,overlap,{forward:1},.12,keeper);
 a.ok(overlap.x>3.2,"an old overlap must still allow separation");
 a.equal(m.bodyGap({deleted:"wash-archive"},keeper,overlap),Infinity);
});

test("the keeper shares the same masonry and cannot move onto the viewer",()=>{
 const s={deleted:null},before={x:2.76,y:0,z:0},viewer={x:3.2,z:0};
 a.equal(m.resolveKeeper(s,{x:2.82,y:0,z:0},before,viewer),false);
 a.equal(m.resolveKeeper({...s,deleted:"wash-archive"},{x:1.13,y:0,z:0},{x:1.04,y:0,z:0},{x:0,z:0}),false);
 const safe=m.resolveKeeper(s,{x:2.78,y:0,z:.12},before,viewer);
 a.equal(safe.room,"wash-archive");a.ok(Math.hypot(safe.position.x-viewer.x,safe.position.z-viewer.z)>=m.clearance);
 const view={...m.fresh(),x:2.59,room:"wash-archive",yaw:Math.PI/2,pitch:0};
 const keeper={room:"wash-archive",position:{x:3.5,z:0}};
 a.equal(m.pick(s,view,3.2,keeper),null);
 a.equal(m.pick(s,view,3.2)?.name,"wash-folio");
 a.ok(m.spriteSize[1]>1.57,"the keeper does not disappear below eye height at body contact");
});
test("the physical rain culvert opens only for the filed archive's alternate route",()=>{
 const s={deleted:"wash-archive",rainCulvert:false},p={x:0,z:-3.2,room:"stairs",yaw:Math.PI/2,pitch:0};
 for(let i=0;i<24;i++)m.move(s,p,{forward:1},.1);
 a.ok(p.x<.46);a.equal(m.pick(s,p),null);
 const frozen={...p};
 s.rainCulvert=true;
 for(let i=0;i<10;i++)m.move(s,p,{forward:1},.1);
 a.ok(p.x>2.35);a.equal(p.room,"stairs");a.equal(m.pick(s,p)?.name,"rain-culvert");
 a.notEqual(m.signature(s),m.signature({...s,rainCulvert:false}));
 s.rainCulvert=false;
 a.equal(m.floor(s,p.x,p.z),null);
 a.equal(m.pick(s,frozen),null);
});
