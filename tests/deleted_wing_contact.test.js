"use strict";
const test=require("node:test"),a=require("node:assert/strict"),S=require("../src/preview/spatial");
global.HouseDirector=require("../src/engine/HouseDirector");
const Wing=require("../src/preview/hunt");
const make=()=>new Wing({cue(){},paint(){}});
const r=S.actorRadius+S.watcherRadius;
test("even the still, visible Deleted Wing inhabitant stops a running player",()=>{
 const h=make();
 Object.assign(h.p,{x:4.7,z:0});Object.assign(h.enemy,{x:5.6,z:0});
 let gap=Infinity;
 for(let i=0;i<34;i++){
   S.slide(h.p,.052,0,(x,z)=>h.walkable(x,z));
   gap=Math.min(gap,Math.hypot(h.p.x-h.enemy.x,h.p.z-h.enemy.z));
 }
 a.ok(gap>=r-1e-6,"closest approach was "+gap);
 a.ok(gap<r+.05,"the watcher doesn't have an oversized invisible wall");
 const at=h.p.x;
 for(let i=0;i<8;i++)S.slide(h.p,-.052,0,(x,z)=>h.walkable(x,z));
 a.ok(h.p.x<at-.39);
});
test("room deletion suspends the inhabitant without leaving an invisible collider at the jamb",()=>{
 const h=make();
 Object.assign(h.p,{x:2.55,z:0});Object.assign(h.enemy,{x:3.154,z:0,mode:"search"});
 a.equal(h.shift("east"),true);
 a.equal(h.suspended,"east");a.equal(h.walkable(2.845,0),true);
 a.equal(h.walkable(3.2,0),false,"the masonry is still solid");
 a.equal(h.shift(""),true);
 a.equal(h.suspended,"");a.equal(h.walkable(2.845,0),false,"restored creature is solid again");
 a.equal(h.walkable(2.55,0),true,"open retreat remains usable");
 a.equal(h.caught,0);
});
test("Ash Return borrows floor geometry, not the inactive Deleted Wing body",()=>{
 const A=require("../src/preview/ash-return");
 const ash=new A.ReturnPath(Wing,{cue(){},paint(){}});
 a.equal(ash.floorWalkable(ash.base.enemy.x,ash.base.enemy.z),true);
 a.equal(ash.walkable(ash.base.enemy.x,ash.base.enemy.z),true);
 a.equal(ash.walkable(ash.enemy.x,ash.enemy.z),false);
});
