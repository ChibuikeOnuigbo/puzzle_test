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

test("rehearsal room and passage meet at the rendered opening, not a separate movement lane",()=>{
 const v=space.rehearsalVault;
 for(const r of [space.actorRadius,space.watcherRadius]){
   const fits=(x,z,open=true)=>v.walkable(x,z,true,open,r);
   assert.ok(fits(2.52,3.81,false),"body can approach the face of the closed leaf");
   assert.equal(fits(2.52,4,false),false);
   for(let z=3.73;z<6.32;z+=.005)assert.ok(fits(2.52,z),`clear center at ${z}`);
   assert.equal(fits(2.52,v.end-r/2),false);
   assert.equal(fits(2.52,7),false);
   assert.equal(fits(3.12,4.02),false,"rendered frame stops the shoulder");
   assert.ok(fits(3.12-r-.05,4.02));
   assert.equal(fits(-2.55,4),false,"false doorway is not a traversable hole");
   assert.equal(fits(1.1,4),false,"walls off both sides are solid");
   const walker=at(3.15,3.38);
   for(let i=0;i<30;i++)space.slide(walker,0,.16,fits);
   assert.ok(walker.z<4,"no body cuts through the jamb under sustained movement");
 }
 assert.equal(v.walkable(2.52,4,false,false),false);
 assert.equal(v.canCloseStaff(at(2.52,4.16)),false,"closing may not overlap the player");
 assert.equal(v.canCloseStaff(at(2.52,4.24)),true);
});

test("passage sight follows jamb and end wall planes, and ignores only the fitting being used",()=>{
 const v=space.rehearsalVault,p=at(2.52,3.12),q=at(2.52,5.2);
 assert.equal(v.visible(p,q,true,false),false);
 assert.ok(v.visible(p,q,true,true));
 assert.ok(v.visible(q,p,true,true));
 assert.ok(v.visible(q,at(2.52,4.005),true,false,"staff"),"door can be operated from its far side");
 assert.equal(v.visible(at(3.8,3.86),at(2.55,4.8),true,true),false,"sidewall occludes the bend");
 assert.equal(v.visible(p,at(2.52,7),true,true),false);
 assert.equal(v.visible(at(-2.55,3),at(-2.55,4.9),true,true),false);
 assert.equal(v.visible(at(-3.26,3.95),at(-3.21,4.04),true,true,"test"),false,"operating a leaf doesn't make adjacent wall transparent");
});

test("rendered Ash treads carry the eye up and down without opening a route for the watcher",()=>{
 const w=make(),s=space.stair,r=space.actorRadius,eye=1.54;
 assert.equal(s.floorAt(0,4.17),0);
 assert.equal(s.eyeAt(0,5.5,false),eye);
 assert.equal(w.walkable(0,4.34),false);
 assert.equal(w.walkable(0,4.34,true),false);
 w.calibrated=true;
 for(const tread of s.treads){
   const z=(tread.z0+tread.z1)/2;
   assert.ok(w.walkable(0,z),"center can climb the stair");
   assert.equal(w.walkable(space.grid.stairHalf-r/2,z),false,"shoulder cannot go through the new side wall");
   assert.equal(w.walkable(0,z,true),false,"the watcher cannot go through the safe arch");
   assert.equal(s.floorAt(0,z),tread.y1);
   const p=at(0,z);
   let prior=p.y;
   for(let i=0;i<60;i++){
     s.settle(p,.017,true);
     assert.ok(p.y>=prior-1e-8&&p.y-prior<=.017*3.5+.000001);
     prior=p.y;
   }
   assert.ok(Math.abs(p.y-eye-tread.y1)<1e-9);
   assert.ok(space.grid.stairRoof-p.y>.8,"upper treads leave headroom");
 }
 w.p.z=5.48;
 for(let i=0;i<50;i++)w.step(.018);
 assert.ok(w.p.y>2.10);
 assert.ok(w.visible(w.p,s.target),"wall-mounted folio is visible from the landing");
 assert.equal(w.visible(at(0,4.11,.08),at(0,4.71,.08)),false,"floor-level ray hits the real risers");
 w.p.z=3.84;
 for(let i=0;i<50;i++)w.step(.018);
 assert.equal(w.p.y,eye,"descending restores the old eye level");
});

test("Ash screen stops the body while its rendered upper gaps still transmit a sight ray",()=>{
 const wing=make(),x=-2.155,slat=-2.255;
 assert.ok(wing.visible(at(x,-2.93,1.54),at(x,-1.81,1.54)),"empty space between bars");
 assert.ok(!wing.visible(at(slat,-2.93,1.54),at(slat,-1.81,1.54)),"next ray meets the metal slat");
 assert.ok(!wing.visible(at(x,-2.93,.52),at(x,-1.81,.52)),"the lower wooden guard is opaque");
 assert.ok(!wing.visible(at(x,-3.12,2.65),at(x,-3.12,2.11)),"the rendered canopy also blocks light");
 const p=at(x,-1.81);
 for(let i=0;i<32;i++)space.slide(p,0,-.13,(nx,nz)=>wing.walkable(nx,nz));
 assert.ok(p.z>=-2.31+space.actorRadius-1e-6,"the feet cannot go through the rail");
 assert.ok(wing.walkable(-.92,-2.35),"open side remains a full-body route");
 assert.ok(wing.walkable(x,-2.06),"approach fits the player");
 assert.ok(!wing.walkable(slat,-2.06,true),"wider keeper touches the slat first");
});
