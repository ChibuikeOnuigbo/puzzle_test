"use strict";
const test=require("node:test"), a=require("node:assert/strict");
global.HouseDirector=require("../src/engine/HouseDirector");
const DeletedWing=require("../src/preview/hunt");
const A=require("../src/preview/ash-return");
const start=()=>new A.ReturnPath(DeletedWing,{cue(){},paint(){}});
const beam={on:true,right:[0,0,-1],up:[0,1,0],forward:[1,0,0],focal:[.87,1.55],origin:[.16,-.142,.44]};
test("real camera cone freezes the witness; a dark, off-axis or occluded target is not frozen",()=>{
 for(let seed=0;seed<1000;seed++){
   const h=start();
   h.p.z=(seed%15-7)*.006;
   const initial={...h.enemy};
   h.step(.025,beam);a.equal(h.frozen,true);
   a.equal(h.enemy.x,initial.x);a.equal(h.enemy.z,initial.z);
   h.step(.025,{...beam,on:false});a.equal(h.frozen,false);
   a.equal(h.enemy.mode,"creeping");
   h.p.x=4.5;h.p.z=0;h.enemy.x=5.8;h.enemy.z=.02;
   a.equal(A.observed(h.p,h.enemy,beam),false);
 }
 const h=start();h.step(.03,{...beam,forward:[0,0,1],right:[1,0,0]});
 a.equal(h.frozen,false);
});
test("straight retreat is blocked, both bend routes meet a reachable seal and open arch",()=>{
 for(const side of [-1,1]){
  const h=start();
  a.equal(h.walkable(5.2,0),false);
  h.p.x=5.7;
  a.equal(h.act(side<0?"return-north":"return-south"),false);
  const p={x:5.7,z:side*1.66},q={x:4.25,z:side*1.66};
  a.ok(h.clear(p,q));
  h.p.x=5.12;h.p.z=side*1.66;h.step(.025,beam);
  a.equal(h.side,side);
  h.p.x=4.25;h.step(.025,beam);
  const [seal]=h.targets();a.equal(seal.side,side);
  a.equal(h.walkable(4.25,side*1.66,true),false,"Low stone lintel protects either seal");
  a.equal(h.act(seal.id),true);
  h.p.x=3.55;h.p.z=0;h.step(.025,beam);
  h.p.x=2.60;h.step(.025,beam);a.equal(h.won,true);
 }
});
test("complete turn acceleration, reset loses no seal, and the arch is out of bounds for the watcher",()=>{
 const h=start();h.p.x=4.86;h.p.z=2.05;h.grace=10;
 for(let i=0;i<40;i++)h.step(.049,null);
 a.ok(h.unseen<2&&h.enemy.mode!=="quickening");
 h.step(.06,null);a.equal(h.enemy.mode,"quickening");
 for(let i=0;i<32;i++)h.step(.05,null);
 a.equal(h.enemy.mode,"pursuing");
 a.equal(h.walkable(3.40,0,true),false);
 h.returnSeal=true;h.grace=0;Object.assign(h.p,{x:6.50,z:0});Object.assign(h.enemy,{x:6.70,z:0});
 h.step(.03,null);a.equal(h.caught,1);a.equal(h.returnSeal,true);a.equal(h.p.x,A.start.x);
});
