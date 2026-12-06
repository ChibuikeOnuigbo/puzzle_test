"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),{runInNewContext}=require("node:vm");
const path=require("node:path");
const bindings={
 HouseDirector:require("../src/engine/HouseDirector"),
 EntityAI:require("../src/engine/EntityAI"),
 PreviewSpatial:require("../src/preview/spatial"),
 PardonMeter:require("../src/engine/PardonMeter"),
};
const code=fs.readFileSync(path.join(__dirname,"../src/preview/rehearsal.js"),"utf8");
const Rehearsal=runInNewContext(code+"\nVaultRehearsal;",bindings);
test("the standalone doll remains behind its brace only for the initial active approach",()=>{
 for(const [start,window] of [[100,6.5],[0,5.75]]){
  const events=[],model=new Rehearsal({initialPardon:start,onCue:x=>events.push(x)}),p={y:1.57};
  model.begin(p);a.equal(model.accept(),true);
  const nominal=model.trap.remaining;
  Object.assign(p,{x:-1.32,z:1.30});
  const world={player:p,forward:{x:0,y:0,z:1},up:{x:0,y:1,z:0},aspect:1,
    hasLineOfSight:()=>true,entityCanStand:()=>true};
  const fixed=JSON.stringify(model.doll.position);
  for(let i=0;i<Math.floor((window-.12)/.05);i++){
   model.advance(.05,world);
   if(i%10===0)model.inspect("test","shadow");
   a.equal(model.phase,"escape");
  }
  a.equal(JSON.stringify(model.doll.position),fixed);
  a.ok(model.trap.remaining<nominal-5);
  for(let i=0;i<10&&model.phase==="escape";i++)model.advance(.05,world);
  a.equal(model.phase,"retry");
  a.match(events.at(-1),/doll caught you/i);
 }
});


test("the staff door refuses to close over the player and can close after a single step",()=>{
 const events=[],model=new Rehearsal({initialPardon:0,onCue:x=>events.push(x)}),p={y:1.57};
 model.begin(p);model.accept();
 model.inspect("staff","shadow");
 model.inspect("staff","knock");
 a.ok(model.use("staff",p));
 a.equal(model.phase,"retreat");
 Object.assign(p,{x:2.52,z:4.16});
 a.equal(model.use("staff",p),false);
 a.equal(model.closed,false);
 a.match(events.at(-1),/step clear/i);
 p.z=4.24;
 a.ok(model.use("staff",p));
 a.equal(model.closed,true);
 a.ok(bindings.PreviewSpatial.rehearsalVault.walkable(p.x,p.z,true,false));
});
