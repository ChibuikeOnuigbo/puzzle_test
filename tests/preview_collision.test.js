"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const space=require("../src/preview/spatial.js"),DeletedWing=require("../src/preview/hunt.js");
global.HouseDirector=require("../src/engine/HouseDirector.js");
const make=()=>new DeletedWing({cue(){},paint(){},campaign:true});
const at=(x,z,y=1.54)=>({x,y,z});

test("all rendered major fixtures exclude both actor bodies",()=>{
 const wing=make();
 for(const [name,box] of [...Object.entries(space.hub),...Object.entries(space.west)]){
   const x=(box.x0+box.x1)/2,z=(box.z0+box.z1)/2;
   assert.equal(wing.walkable(x,z),false,name);
   assert.equal(wing.walkable(x,z,true),false,name);
 }
 assert.ok(wing.walkable(0,-3.15));
 assert.ok(wing.walkable(-1.84,-3.25),"screen pocket stays reachable");
 assert.ok(wing.walkable(2.59,0),"door threshold remains open");
 assert.ok(wing.walkable(-6.4,-1.04),"shelf has an approach");
});

test("a bounded large walking step slides along a fixture instead of tunnelling",()=>{
 const w=make(), camera=at(-.64,1.85);
 assert.ok(space.slide(camera,.68,.45,(x,z)=>w.walkable(x,z)));
 assert.ok(camera.x>-.3,"slides toward the open side");
 assert.ok(camera.z<2.04-space.actorRadius+.018,"stops before the viewer");
 let p=at(0,-1.99);
 for(let i=0;i<200;i++)space.slide(p,0,.095,(x,z)=>w.walkable(x,z));
 assert.ok(p.z<=-1.73-space.actorRadius+1e-6);
 assert.equal(space.slide(p,1e6,0,(x,z)=>w.walkable(x,z)),false);
});

test("physical ray uses height, rejects the backside, and reaches every clue from its front",()=>{
 const w=make();
 const use=(id,eye)=>w.visible(eye,w.targets().find(x=>x.id===id));
 assert.ok(use("picture",at(0,1.12)));
 assert.ok(!use("picture",at(0,3.08)));
 assert.ok(use("frame",at(-5.84,-.70)));
 assert.ok(!use("frame",at(-6.4,-2.1)));
 assert.ok(use("print",at(0,-3.10)));
 assert.ok(!use("print",at(0,-.72)));
 assert.ok(use("restore",at(1.80,-1.5)));
 assert.ok(space.rayHits(space.vault.crate,at(2.9,-3.67,.21),at(2.9,-2.44,.21)));
 assert.ok(!space.rayHits(space.vault.crate,at(2.9,-3.67,.52),at(2.9,-2.44,.52)));
});
