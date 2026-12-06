"use strict";
const test=require("node:test"), a=require("node:assert/strict");
global.HouseDirector=require("../src/engine/HouseDirector");
const DeletedWing=require("../src/preview/hunt");
const A=require("../src/preview/ash-return"),S=require("../src/preview/spatial");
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
test("census has a physical doorway, bent sightline, solid shutter and optional proof",()=>{
 const h=start(),g=A.gallery;
 const set=(x,z)=>Object.assign(h.p,{x,z});
 const eye=(x,z,y=1.54)=>({x,z,y});
 const approach=eye(4.92,-1.96),throat=eye(4.92,-3.20);
 a.equal(h.visible(approach,throat),true);
 a.equal(h.visible(eye(4.92,-1.96,2.3),eye(4.92,-3.20,2.3)),false,"Lintel occludes a tall line across the aperture");
 a.equal(h.visible(eye(6.2,-1.66),eye(6.2,-3.20)),false,"Solid Archive wall beside the door");
 a.equal(h.visible(throat,g.record),false,"Cannot see the plate straight from the landing");
 a.equal(h.walkable(4.92,-3.2,true),false,"Watcher cannot stand inside the low passage");
 a.equal(h.walkable(4.48,-2.45),false,"Shoulders strike the near lip");
 a.equal(h.walkable(5.61,-2.45),false,"Shoulders strike the far lip");
 set(4.92,-1.96);
 a.equal(h.act(g.bell.id),false);
 set(5.45,-4.56);
 a.equal(h.visible(h.p,g.record),false);
 a.equal(h.act(g.record.id),false);
 a.equal(h.walkable(g.jamb,-4.56),false);
 a.equal(h.act(g.bell.id),true);
 a.equal(h.act(g.bell.id),false,"The one-way reveal never shuts on the player");
 a.equal(h.walkable(g.jamb,-4.56),true);
 a.equal(h.walkable(g.jamb,-3.80),false);
 a.equal(h.walkable(7.97,-4.56),false);
 set(7.10,-4.56);
 a.equal(h.act(g.record.id),true);
 a.equal(h.act(g.record.id),false);
 a.equal(h.censusRead,true);
 a.equal(h.returnSeal,false,"Visiting the room cannot manufacture the original seal");
});
test("1,000 walking offsets traverse and return around the opened volume with body clearance",()=>{
 const g=A.gallery;
 for(let seed=0;seed<1000;seed++){
   const h=start(),x=4.94+(seed%31-15)*.009,z=-4.65+(seed%37-18)*.013;
   for(let i=0;i<=60;i++)a.equal(h.walkable(x,-1.81-i*.026),true,"Threshold walk");
   for(let i=0;i<=60;i++)a.equal(h.walkable(4.95+i*.011,z),true,"Left bay approach");
   a.equal(h.walkable(g.jamb,z),false);
   Object.assign(h.p,{x:5.44,z});
   const clear=(x,z)=>h.walkable(x,z);
   S.slide(h.p,.70,0,clear);
   a.ok(h.p.x<g.jamb-.20,"A running body cannot skip the shut gate");
   a.equal(h.act(g.bell.id),true);
   for(let i=0;i<4;i++)S.slide(h.p,.44,0,clear);
   a.ok(h.p.x>7.18);
   for(let i=0;i<4;i++)S.slide(h.p,-.44,0,clear);
   a.ok(h.p.x<g.jamb-.20,"An occupied bay remains escapable");
   for(let i=0;i<=180;i++)a.equal(h.walkable(5.51+i*.010,z),true,"Both directions clear with the shutter raised");
   a.equal(h.walkable(g.jamb,-4.02),false,"Shoulder blocks a hard corner");
   a.equal(h.walkable(x,g.end+.03),false,"Rear wall remains a solid boundary");
   a.equal(h.walkable(4.80,-1.8,true),true,"Outside the low corridor the watcher still pursues");
 }
});
test("the frozen Ash watcher stops a player and still leaves room to retreat",()=>{
 const h=start(),r=S.actorRadius+S.watcherRadius;
 const steady={...beam,origin:[0,0,.02]};
 h.p.y=h.enemy.y;
 const initial=h.enemy.x;
 let gap=Infinity;
 for(let i=0;i<90;i++){
   S.slide(h.p,.045,0,(x,z)=>h.walkable(x,z));
   gap=Math.min(gap,Math.hypot(h.p.x-h.enemy.x,h.p.z-h.enemy.z));
   h.step(.024,steady);
 }
 a.ok(gap>=r-1e-6,"minimum player/creature separation was "+gap.toFixed(5));
 a.equal(h.caught,0);a.equal(h.frozen,true);a.equal(h.enemy.x,initial);
 const at=h.p.x;
 for(let i=0;i<16;i++)S.slide(h.p,-.039,0,(x,z)=>h.walkable(x,z));
 a.ok(h.p.x<at-.56);
});
test("the stone's visible base controls shoulder clearance, not a hidden square corner",()=>{
 const h=start(),v=A.box,base=A.stoneParts[1],r=S.actorRadius;
 a.equal(h.floorWalkable(base.x1+r-.005,0),false);
 a.equal(h.floorWalkable(base.x1+r+.005,0),true);
 a.equal(h.floorWalkable(base.x1+.75*r,v.maxZ+.75*r),true);
 const a0={x:v.minX-.24,y:1.45,z:0},b0={x:v.maxX+.21,y:1.45,z:0};
 a.equal(h.visible(a0,b0),false);
 a0.y=b0.y=v.height+.10;
 a.equal(h.visible(a0,b0),true);
});
