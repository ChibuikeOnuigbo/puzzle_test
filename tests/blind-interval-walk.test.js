"use strict";
const a=require("node:assert/strict"),{test}=require("node:test");
const F=require("../src/engine/BlindInterval"),S=require("../src/engine/BlindIntervalWalk");
const step=(t,v,count=25,input={forward:1,sprint:true})=>{
 for(let i=0;i<count;i++){
   S.move(t,v,input,.085);
   a.ok(S.fits(t,v.x,v.z),`cannot enter collider at ${v.x}/${v.z}`);
 }
};
const stop=t=>{while(t.motion)F.tick(t,.1);};
test("a visible open shutter without the level deck still has a real pit on both banks",()=>{
 for(let seed=0;seed<18;seed++){
  const t=F.session(seed);
  for(let i=0;i<t.e.gate;i++){F.act(t,"feed");stop(t);}
  F.act(t,t.e.pin);a.equal(F.act(t,"brace"),"braced");
  a.equal(F.draw(t).gate,1);a.ok(F.draw(t).deck<1);
  a.equal(S.shell(t,1.97,2.5),"bridge");
  a.equal(S.floor(t,1.97,2.5),null);
  const v={x:2.02,z:1.16,yaw:0,pitch:0,room:"press"};
  step(t,v);a.ok(v.z<1.93);
  const b={x:2.02,z:3.39,yaw:Math.PI,pitch:0,room:"shelter"};step(t,b);a.ok(b.z>3.09);
  while(t.s.phase>t.e.deck){
   F.act(t,"rewind");a.equal(S.floor(t,2.02,2.5),null);stop(t);
  }
  a.equal(S.floor(t,2.02,2.5),"bridge");a.ok(F.safe(t));step(t,v,12);a.equal(v.room,"shelter");
  step(t,v,19,{forward:-1});a.equal(v.room,"press");
  const invalid={x:-1.3,z:.7,yaw:0,pitch:0,room:"press"};
  a.deepEqual(S.restore(t,invalid,"press"),S.fresh("press"));
 }
});
test("swept capsule, return, and tabletop use rays stay distinct",()=>{
 let seed=0xa1954ad;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/0x100000000);
 for(let i=0;i<1000;i++){
  const t=F.session(i);
  const v=S.fresh();
  for(let n=0;n<37;n++)step(t,v,1,{forward:rand()*2-1,strafe:rand()*2-1,turn:rand()*1.8-.9,sprint:true});
 }
 const t=F.session(6);
 const home={x:-2.12,z:-2.60,yaw:Math.PI,pitch:0,room:"press"};
 step(t,home,8,{forward:1});a.equal(home.room,"tally");
 const aim=(from,f)=>{
  const dx=f.x-from.x,dz=f.z-from.z;
  return {...from,yaw:Math.atan2(dx,dz),pitch:Math.atan2(f.y-S.eye,Math.hypot(dx,dz))};
 };
 const valve=S.usable.find(v=>v.id==="feed");
 a.equal(S.pick(t,aim({x:-1.25,z:-.45,room:"press"},valve)).name,"feed");
 a.equal(S.pick(t,aim({x:-1.25,z:1.40,room:"press"},valve)),null);
 const note=S.usable.find(v=>v.id==="file");
 a.equal(S.pick(t,aim({x:-.75,z:4.92,room:"shelter"},note)).name,"file");
});

test("the dynamic vertex budget fits the actual shutter, deck and strip in every state",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
 const ctx=vm.createContext({BlindInterval:F,BlindIntervalWalk:S,DreamPracticalLight:{config:x=>x},Settings:{get:()=>"high"}});
 const src=fs.readFileSync(path.join(__dirname,"../js/blind-interval-native-art.js"),"utf8");
 const api=vm.runInContext(src+"\nBlindIntervalNativeArt.mesh;",ctx);
 for(let seed=0;seed<18;seed++){
  const t=F.session(seed);
  for(let i=0;i<5;i++){
   const drawn=[];
   const out=(rgb,...pts)=>{a.ok(rgb.every(Number.isFinite));a.ok(pts.flat().every(Number.isFinite));drawn.push(pts);};
   api.dynamic(t,out);
   a.ok(drawn.length<=api.dynamicQuads);
   const gateBelowHood=drawn.some(pts=>pts.every(p=>p[0]>.83&&p[0]<2.22&&p[2]>1.93&&p[2]<2.05)&&pts.some(p=>p[1]>1));
   a.equal(gateBelowHood,i!==t.e.gate);
   F.act(t,"feed");stop(t);
  }
 }
});
