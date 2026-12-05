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
