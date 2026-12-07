"use strict";
const a=require("node:assert/strict"),test=require("node:test"),V=require("../src/preview/listening-room"),S=require("../src/preview/spatial");
const Ash=require("../src/preview/ash-return");
const AI=require("../src/engine/EntityAI");
const look=(on=true)=>({on,right:[0,0,-1],up:[0,1,0],forward:[1,0,0],focal:[1,1.5],origin:[.14,-.12,.1]});
const point=(x,z)=>({x,z,y:1.54});
test("sound-only acquisition never freezes in the light, even during substeps",()=>{
 const e=new AI({position:{x:2,y:1.5,z:0},room:"hall",perception:"sound-only"});
 const world={camera:{position:{x:0,y:1.5,z:0},forward:{x:1,y:0,z:0},fovY:1.15,aspect:1.5},hasLineOfSight:()=>true,
   flashlight:{enabled:true,range:8,halfAngle:.45}};
 e.update(.16,world);
 a.equal(e.target,null);a.equal(e.frozen,false);a.equal(e.position.x,2);
 e.hear({position:{x:5,y:1.5,z:0},room:"hall",kind:"bell"});
 e.update(.16,world);a.equal(e.frozen,false);a.ok(e.position.x>2.60);
});
test("visible carpet absorbs steps, iron sends footsteps to the listener, and the cord sends a stronger remote lure",()=>{
 const v=new V.Vault();
 Object.assign(v.p,point(5.2,-2));
 for(let i=0;i<20;i++){v.move(.05,2.35);v.step(.05,look());}
 a.equal(v.listener.target,null);
 Object.assign(v.p,point(5.1,1.35));
 for(let i=0;i<9;i++){v.move(.05,2.35);v.step(.05,look());}
 a.equal(v.listener.target?.kind,"grating");
 a.equal(v.ear.mode,"searching");
 Object.assign(v.p,point(2.5,2.47));
 a.equal(v.act("rattle"),true);
 for(let i=0;i<5;i++)v.step(.05,look());
 a.equal(v.listener.target?.kind,"bell");a.ok(v.ear.z>1.69);
 a.equal(v.act("rattle"),false,"cannot flood the action while the line is still ringing");
});
test("both low refuges admit players, not the creatures; evidence survives being caught",()=>{
 const v=new V.Vault();
 a.equal(v.walkable(3.42,1.1),true);
 a.equal(V.walkable(3.50,1.1,S.watcherRadius,true),false);
 a.equal(V.walkable(10.60,1.1,S.watcherRadius,true),false);
 a.equal(v.walkable(6.12,-3.04),false);
 a.equal(v.visible(point(6,-2.2),point(6,2)),false);
 a.equal(v.act("raised"),false,"cannot file a distant impression through walls");
 Object.assign(v.p,point(13,-1.12));a.equal(v.act("raised"),true);
 Object.assign(v.p,point(v.ear.x+.12,v.ear.z));v.step(.05,look(false));
 a.equal(v.caught,1);a.equal(v.listeningProof,true);a.equal(v.p.x,V.spawn.x);
 Object.assign(v.p,point(14.35,0));v.step(.05,look(false));a.equal(v.won,true);
});
test("a lit carpet walk and a deliberate rattle run each reach the far refuge in 1,000 offsets",()=>{
 for(let seed=0;seed<1000;seed++){
   const north=!!(seed%2),v=new V.Vault(),dt=.04;
   const z=(north?1.28:-2.49)+((seed>>1)/499-.5)*.17;
   if(north){
     Object.assign(v.p,point(2.5,2.47));
     a.equal(v.act("rattle"),true);
     for(let i=0;i<9+seed%8;i++)v.step(dt,look());
   }
   Object.assign(v.p,point(3.36,z));
   for(let k=0;k<105&&v.p.x<10.92;k++){
     const speed=north?3.25:2.35,x=v.p.x;
     S.slide(v.p,dt*speed,0,(x,z)=>v.walkable(x,z));
     v.move(dt,(v.p.x-x)/dt);
     v.step(dt,look());
     a.equal(v.caught,0,"one fair lane cannot require a capture");
   }
   a.ok(v.p.x>=10.89,"movement crosses without skipping wall collision");
 }
});

test("the watched statue has a body but does not capture while frozen",()=>{
 const v=new V.Vault(),r=S.actorRadius+S.watcherRadius;
 // A close beam at the statue's chest stays horizontal and on-screen.
 const close={...look(),origin:[0,0,.1]};
 Object.assign(v.p,point(v.enemy.x-.40,v.enemy.z),{y:v.enemy.y});
 a.ok(Ash.observed(v.p,v.enemy,close,V.visible),"the statue is lit at contact range");
 v.step(.016,close);
 a.equal(v.caught,0,"a frozen actor cannot attack");
 a.equal(v.frozen,true);
 for(let i=0;i<15;i++)S.slide(v.p,.09,0,(x,z)=>v.walkable(x,z));
 a.ok(v.enemy.x-v.p.x>=r-1e-6,"the body prevents walking through the sprite");
 a.equal(v.walkable(v.ear.x,v.ear.z),false,"the sound-only actor has contact too");
 // The bell-driven listener can still catch a player who is watching
 // the statue; it is not given the statue's light weakness.
 Object.assign(v.listener.position,{x:v.p.x,z:v.p.z+.36,y:v.p.y});
 v.step(.017,close);
 a.equal(v.caught,1);
});
test("the sound-following figure cannot occupy the frozen statue's body",()=>{
 const v=new V.Vault(),dt=.04,aim={...look(),origin:[0,0,0]};
 Object.assign(v.p,point(3.34,-1.35),{y:1.22});
 Object.assign(v.enemy,point(4.19,-1.35),{y:1.22});
 Object.assign(v.listener.position,point(4.19,-2.40),{y:1.30});
 v.listener.hear({position:{x:4.19,y:1.30,z:-1.06},kind:"grating"});
 let gap=Infinity;
 for(let i=0;i<75;i++){
   v.step(dt,aim);
   gap=Math.min(gap,Math.hypot(v.ear.x-v.enemy.x,v.ear.z-v.enemy.z));
 }
 a.equal(v.frozen,true);a.equal(v.caught,0);
 a.ok(gap>=2*S.watcherRadius-1e-6,"minimum actor separation was "+gap.toFixed(4));
 a.ok(gap<2*S.watcherRadius+.10,"the listener still follows sound up to the obstruction");
});
test("a returning statue can slide beside the listener but not through it",()=>{
 const v=new V.Vault(),dt=.05;
 Object.assign(v.enemy,point(4.20,-2.65),{y:1.22});
 Object.assign(v.listener.position,point(4.20,-1.89),{y:1.30});
 v.lastSeen={x:4.20,y:1.22,z:-1.40};
 let gap=Infinity;
 for(let i=0;i<90;i++){
   v.step(dt,look(false));
   gap=Math.min(gap,Math.hypot(v.ear.x-v.enemy.x,v.ear.z-v.enemy.z));
 }
 a.ok(gap>=2*S.watcherRadius-1e-6,"minimum actor separation was "+gap.toFixed(4));
 a.ok(gap<2*S.watcherRadius+.07,"the statue still approaches the blocker");
 // Once the listener hears a sound from the side the statue can resume.
 v.listener.hear({position:{x:3.74,y:1.30,z:-2.30},kind:"grating"});
 for(let i=0;i<60;i++)v.step(dt,look(false));
 a.ok(v.enemy.z>-1.56,"temporary contact does not permanently stall the statue");
});

test("floor sound switches exactly at the authored rug or grille bounds",()=>{
 const {surface}=V;
 for(const [name,{x0,x1,z0,z1}] of Object.entries(surface)){
   const mid=(z0+z1)/2,x=(x0+x1)/2,inset=.007;
   for(const [u,v] of [[x0+inset,mid],[x1-inset,mid],[x,z0+inset],[x,z1-inset]])a.equal(V.floorMaterial(u,v),name);
   for(const [u,v] of [[x0-inset,mid],[x1+inset,mid],[x,z0-inset],[x,z1+inset]])a.equal(V.floorMaterial(u,v),"stone");
 }
 const {x0,z0}=surface.grille;
 const v=new V.Vault();
 Object.assign(v.p,point(x0+.01,z0-.009));
 for(let i=0;i<8;i++)v.move(.05,2.35);
 a.equal(v.impact,0,"stone next to a grate never produces a metallic cue");
 v.p.z=z0+.009;
 for(let i=0;i<8;i++)v.move(.05,2.35);
 a.ok(v.impact>0,"the first visible grate panel conducts");
});
