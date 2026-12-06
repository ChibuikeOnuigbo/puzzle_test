"use strict";
const A=require("node:assert/strict"),W=require("../../src/engine/Countervoice");
const count=Math.max(1,Math.min(10000,Number(process.argv[2])||1000));
let attempts=0,freezes=0,recoveries=0,collisionSamples=0,returns=0;
const summary={optionalSlice:"The Countervoice",scope:"Deterministic model transitions, collision, snapshot and threat; not browser or first-play time",count};
const facing=(v,p)=>{v.yaw=Math.atan2(p.x-v.x,p.z-v.z);v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));};
const march=(t,v,x,z,dt)=>{
 const d=Math.hypot(x-v.x,z-v.z),u={x,z};
 for(let i=0;i<Math.ceil(d/(.9*dt))+5;i++){
  if(Math.hypot(x-v.x,z-v.z)<.042)return true;
  facing(v,{...u,y:v.eyeY});W.move(t,v,{forward:1},dt);
  A.ok(W.stand(v.x,v.z));collisionSamples++;
 }
 return false;
};
for(let i=0;i<count;i++){
 const s=i*77213+7,t=W.session(s),v={...W.start(),lamp:true},a0=t.e.sound;
 const name=k=>k===0?"screen-A":"screen-B";
 if(i%3===0){A.equal(W.act(t,name(1-a0)),"beat");A.equal(W.act(t,name(a0)),"empty");attempts++;}
 else {A.equal(W.act(t,name(a0)),"empty");attempts++;}
 A.equal(W.act(t,name(1-a0)),"breath");
 const dt=(1+(i%3)*.29)/60;
 for(const [x,z] of [[-.55,-2.96],[-.30,-1.47],[1.28,-1.43],[1.28,1.45],[.36,1.53],[-.16,2.12]])
  A.ok(march(t,v,x,z,dt),`seed ${i} blocked at ${x},${z}`);
 const birth=W.actor(t).position;facing(v,{...birth,y:1.16});
 for(let j=0;j<36;j++){A.equal(W.tick(t,v,dt),"frozen");freezes++;}
 A.deepEqual(W.actor(t).position,birth);
 A.equal(W.act(t,"tag"),"tagged");
 if(i%3===1){
  v.x=birth.x;v.z=3.71;v.lamp=false;
  let success=false;
  for(let j=0;j<500;j++){
   if(W.tick(t,v,dt)==="retreat"){success=true;break;}
   A.ok(W.stand(W.actor(t).position.x,W.actor(t).position.z,.242));collisionSamples++;
  }
  A.ok(success);A.ok(t.s.tag);A.equal(t.specter.capture,1);recoveries++;
 }else{
  const hidden={...W.start(),x:-2.05,z:-3.11,lamp:false};t.crouch=true;
  A.ok(W.inCover(t,hidden));
  for(let j=0;j<50;j++){A.notEqual(W.tick(t,hidden,dt),"retreat");returns++;}
 }
 const resumed=W.session(s,t.s);
 A.ok(resumed.s.tag);A.ok(!resumed.s.filed);
 A.equal(W.act(resumed,"file"),"filed");
 A.ok(!W.restore({...resumed.s,shutter:a0},resumed.e).filed);
}
console.log(JSON.stringify({...summary,attempts,freezes,recoveries,collisionSamples,returns},null,2));
