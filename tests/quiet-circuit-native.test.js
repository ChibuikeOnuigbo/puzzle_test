"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),Q=require("../src/engine/QuietCircuit"),S=require("../src/engine/QuietCircuitWalk");
const ready=seed=>Q.session(seed,{saw:true,heard:true,pin:Q.edition(seed).side,balanced:true},Q.bend);
const run=(t,v,count,input={forward:1,sprint:true})=>{
 for(let i=0;i<count;i++){S.move(t,v,input,.085);a.ok(S.fits(t,v.x,v.z));}
};
test("walkable opening and solid curtain match the authored layout",()=>{
 const t=Q.session(81);
 const v={x:1.77,z:2.20,yaw:0,pitch:0,at:"relay",room:"bend"};
 run(t,v,32);a.ok(v.z<4.03);
 const b=ready(81);run(b,v,12);a.equal(v.room,"press");
 run(b,v,19,{forward:-1});a.equal(v.room,"bend");
 const c={x:-2.15,z:1.05,yaw:0,pitch:0,room:"bend",at:"bend"};
 run(b,c,25);a.ok(c.z<1.55-.16);
 a.ok(S.fits(b,S.refuge.x,S.refuge.z));
 a.equal(S.region(b,S.refuge),"cover");
 a.equal(S.seeing(b,{...S.refuge,lamp:true,aspect:1.6},{x:-2.15,z:1.19}),false);
});
test("projected lamp holds a directionally visible model, not one behind a post or its camera",()=>{
 const t=ready(22),actor=S.resetActor(t);
 const v={x:actor.x,z:actor.z-1.2,yaw:0,pitch:0,lamp:true,aspect:1.7,at:"table"};
 a.equal(S.seeing(t,v,actor),true);
 const start=actor.phase;
 for(let n=0;n<50;n++)a.equal(S.track(t,v,actor,.085),"held");
 a.equal(actor.phase,start);
 v.yaw=Math.PI;
 for(let n=0;n<80;n++)if(S.track(t,v,actor,.085)==="retreat")break;
 a.ok(actor.phase>start);
 a.equal(actor.held,false);
 const near={x:-2.22,z:1.01,yaw:0,pitch:0,lamp:true,aspect:1.7,at:"bend"};
 a.equal(S.seeing(t,near,{x:-2.22,z:2.08}),false);
});
test("the native route cannot phase through obstacles in 37,000 seeded moves",()=>{
 let seed=0xaaca23f;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/0x100000000);
 for(let i=0;i<1000;i++){
  const t=i%2?ready(i):Q.session(i);
  const v=S.fresh(i%3===0?"bend":"throat");
  for(let n=0;n<37;n++)run(t,v,1,{forward:rnd()*2-1,strafe:rnd()*2-1,turn:rnd()*1.4-.7,sprint:true});
 }
});

test("the physical bell accepts the approach from either end of the bend and the tag sits above its desk",()=>{
 const t=ready(8);
 const aim=(v,id)=>{
   const f=S.usable.find(f=>f.id===id),x=f.x-v.x,z=f.z-v.z;
   return {...v,yaw:Math.atan2(x,z),pitch:Math.atan2(f.y-S.eye,Math.hypot(x,z))};
 };
 for(const z of [.65,1.70]){
   const v={x:1.89,z};
   a.equal(S.pick(t,aim(v,"distract"))?.name,"distract");
 }
 a.equal(S.pick(t,aim({x:-.7,z:6.52},"tag"))?.name,"tag");
});
