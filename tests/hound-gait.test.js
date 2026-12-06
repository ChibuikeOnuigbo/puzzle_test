"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),G=require("../src/engine/HoundGait");
test("the Forge proportions preserve a low diagonal trot without losing planted toes",()=>{
 assert.deepEqual(G.motion,{speed:1.5,strideMul:1.35,bobMul:.75,walkHunch:.85});
 for(let d=0;d<920;d+=.39){
  const g=G.feet(d,true),[a,b,c,e]=g.feet;
  assert.equal(g.feet.filter(f=>f.footY===0).length>=2,true);
  assert.equal(a.footY===0,e.footY===0);assert.equal(b.footY===0,c.footY===0);
  assert.ok(g.feet.every(f=>f.footY<=0&&f.footY>=-13));
  assert.ok(g.bob<=3.45+1e-10);
 }
 assert.equal(G.feet(800,false).feet.every(f=>f.footY===0),true);
});
test("walk, rush, retreat and visibility follow the original alert states",()=>{
 assert.equal(G.roomPose({stage:2}),null);
 const a=G.roomPose({alert:0}),b=G.roomPose({alert:3}),c=G.roomPose({cover:"passed"});
 assert.equal(a.dir,b.dir);assert.equal(c.dir,1);assert.ok(b.y>a.y&&b.scale>a.scale);
 for(let t=0;t<=1;t+=.01){const p=G.mix(a,b,t);assert.ok(p.x>=b.x&&p.x<=a.x&&p.y>=450&&p.y<=462);}
 assert.deepEqual(G.mix(a,b,1),b);
});
