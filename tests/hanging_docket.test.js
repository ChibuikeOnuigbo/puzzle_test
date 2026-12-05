"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/HangingDocket");
const go=(s,...r)=>r.forEach(m=>a.equal(D.travel(s,m),true));
function prepare(s){
 go(s,"under");a.equal(D.read(s,"under"),true);a.equal(D.take(s,"jaw"),true);go(s,"entry","landing");
 a.equal(D.read(s,"landing"),true);a.equal(D.take(s,"cord"),true);go(s,"press");a.equal(D.join(s),true);
}
test("the upper desk needs observations from both heights, a two-part tool and the projected loads",()=>{
 for(let id=0;id<1000;id++){
  const s=D.fresh(),d=D.edition(id);
  prepare(s);a.equal(D.travel(s,"proof"),false);
  for(const bad of ["under","landing"]){
   s.seen[bad]=false;a.equal(D.press(s,d.load,id),"unready");s.seen[bad]=true;
  }
  const wrong=[[0,1],[0,2],[1,2]].find(v=>!v.every(n=>d.load.includes(n)));
  for(const tried of ["rattle","rattle","jammed"])a.equal(D.press(s,wrong,id),tried);
  a.equal(D.press(s,d.load,id),"unready");
  go(s,"recess");a.equal(D.cover(s),true);go(s,"press");a.equal(D.press(s,d.load,id),"crossing");
  go(s,"proof");a.equal(D.collect(s),true);go(s,"press","recess","entry");
 }
});
test("creature climbs its own link, the light can hold it, and cover preserves the mounted tool",()=>{
 const s=D.fresh(),d=D.edition(0);prepare(s);
 a.equal(D.near("under").includes("landing"),true);
 const unused=D.fresh();go(unused,"under");a.equal(D.travel(unused,"landing"),false);
 a.equal(D.press(s,[0,2],0),"rattle");
 const clean=JSON.stringify(s.actor);for(let i=0;i<20;i++)a.equal(D.tick(s,.1,{active:false}),"still");
 a.equal(JSON.stringify(s.actor),clean);
 const elevations=[];
 for(let i=0;i<52&&s.actor.room!=="press";i++){D.tick(s,.1,{light:true});elevations.push(s.actor.position.y);}
 a.ok(elevations.some(y=>y>0&&y<2.5));a.equal(s.actor.room,"press");
 a.equal(D.tick(s,.1,{light:true,facing:true}),"freeze");
 a.equal(D.tick(s,.1,{light:false,facing:true}),"retreat");
 a.equal(s.room,"recess");a.deepEqual(s.items,{jaw:"mounted",cord:"mounted"});
 a.equal(D.cover(s),true);go(s,"press");
 // The insulated recess leads the climber away; a prompt return is real.
 a.equal(D.tick(s,.05,{light:false}),"move");a.equal(s.room,"press");
 a.equal(D.press(s,d.load,0),"crossing");
});
