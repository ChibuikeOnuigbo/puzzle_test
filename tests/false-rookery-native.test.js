"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),F=require("../src/engine/FalseRookery"),S=require("../src/engine/FalseRookeryWalk");
const open=seed=>{const e=F.edition(seed);return F.state(seed,{call:true,orientation:true,notch:e.flip,viewed:true,trail:e.branch,opened:true});};
const step=(t,v,n,input={forward:1,sprint:true})=>{
 for(let i=0;i<n;i++){S.move(t,v,input,.085);a.ok(S.fits(t,v.x,v.z));}
};
test("the real yard always opens; the physical roost gate holds until the correct perch",()=>{
 const t=F.state(4),v={x:1.78,z:.29,yaw:0,pitch:0,room:"glass"};
 step(t,v,32);a.equal(v.room,"garden");
 step(t,v,60);a.ok(v.z<7.86-S.radius+.002);
 step(open(4),v,14);a.equal(v.room,"roost");
 step(open(4),v,24,{forward:-1});a.equal(v.room,"garden");
});
test("wing departure starts exactly on each visible branch; trees and trays remain solid",()=>{
 for(let i=0;i<3;i++){
  const root=S.treeRoots[i],first=S.flight(i,0),end=S.flight(i,1.42);
  a.equal(first.position.x,root.x);a.equal(first.position.z,root.perchZ);a.equal(first.feet,root.foot);
  a.equal(first.done,false);a.equal(end.done,true);a.ok(end.feet>first.feet+1);
  a.equal(S.fits(F.state(i),root.x,root.z),false);
 }
 const t=F.state(0),at={x:-2.10,z:-.55},f=S.usable.find(o=>o.id==="strip");
 const v={...at,yaw:Math.atan2(f.x-at.x,f.z-at.z),pitch:Math.atan2(f.y-S.eye,Math.hypot(f.x-at.x,f.z-at.z)),room:"glass"};
 a.equal(S.pick(t,v)?.name,"strip");
 a.equal(S.pick(t,{...v,yaw:Math.PI}),null);
});
test("37,000 seeded wet-floor moves preserve the player's swept capsule",()=>{
 let seed=0xdef5432;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/0x100000000);
 for(let i=0;i<1000;i++){
  const t=i%2?open(i):F.state(i),v=S.fresh(i%3?"glass":"garden");
  for(let j=0;j<37;j++)step(t,v,1,{forward:rand()*2-1,strafe:rand()*2-1,turn:(rand()-.5)*1.8,sprint:true});
 }
});
