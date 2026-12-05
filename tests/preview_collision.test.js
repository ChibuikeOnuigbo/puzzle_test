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

test("visible portal edges protect shoulders, and a deleted room has no gap",()=>{
 const w=make(),g=space.grid;
 for(const side of [-1,1])for(const approach of [-1,1]){
   assert.ok(w.walkable(side*g.hubX,approach*.65));
   assert.ok(w.walkable(side*g.hubX,approach*.65,true));
   assert.ok(w.walkable(side*g.hubX,approach*.71));
   assert.equal(w.walkable(side*g.hubX,approach*.71,true),false);
   assert.equal(w.walkable(side*g.hubX,approach*.76),false);
   assert.ok(w.walkable(side*(g.hubX+.31),approach*1.19),"once clear, there is no invisible extended door funnel");
 }
 assert.equal(w.walkable(g.hubX,0,false),true);
 assert.ok(w.shift("east"));
 assert.equal(w.walkable(g.hubX,0,false),false);
 assert.ok(w.shift(""));
 assert.equal(w.walkable(g.hubX,0,false),true);
 assert.equal(w.walkable(0,g.hubZ),false);
 w.calibrated=true;
 assert.ok(w.walkable(.63,g.hubZ));
 assert.equal(w.walkable(.70,g.hubZ),false);
 assert.equal(w.walkable(.63,g.hubZ,true),false);
 assert.ok(w.walkable(0,g.stairZ-.17));
 assert.equal(w.walkable(0,g.stairZ-.12),false);
});
test("looking through a door is not the same as fitting a body through it",()=>{
 const w=make();
 assert.ok(w.visible(at(2.5,.77),at(3.5,.77)),"eye ray fits even though shoulder scrapes");
 assert.ok(!w.visible(at(2.5,.94),at(3.5,.94)));
 assert.ok(!w.visible(at(2.5,0,2.33),at(3.5,0,2.33)),"visible lintel blocks a high ray");
 assert.ok(!w.visible(at(4.5,-2.1,.21),at(4.5,-2.42,.21)),"low ray hits the stone footing");
 assert.ok(w.visible(at(4.5,-2.1,1),at(4.5,-2.42,1)),"eye sees over the footing");
 assert.ok(!w.walkable(4.5,-2.22));
});
