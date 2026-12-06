"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test");
const {blocker}=require("../src/engine/GlassOptics"),{build}=require("../js/glass-siding-masonry");
function mesh(q,side){
 const result=[];
 build(blocker,side,q,(...spec)=>result.push(spec));
 return result;
}
test("the Glass Siding masonry remains within the partition and tier budgets",()=>{
 const tiers=["low","medium","high"].map(q=>mesh(q,1));
 assert.equal(tiers[0].length,98);
 assert.ok(tiers[0].length<tiers[1].length&&tiers[1].length<tiers[2].length);
 assert.ok(tiers[2].length<800);
 for(const [color,...vertices] of tiers[2]){
   const side=Math.sign(vertices[0][0]);
   assert.ok(color.length===3&&color.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
   assert.equal(vertices.length,4);
   for(const [x,y,z] of vertices){
     assert.equal(Math.sign(x),side);
     assert.ok(Math.abs(x)>=blocker.x[1]&&Math.abs(x)-blocker.x[1]<.006);
     assert.ok(y>=blocker.y[0]&&y<=blocker.y[1]);
     assert.ok(z>=blocker.z[0]&&z<=blocker.z[1]);
   }
 }
});
test("weathering is deterministic and props trade sides with the reversible room layout",()=>{
 const one=mesh("high",1),two=mesh("high",-1);
 assert.deepEqual(mesh("high",1),one);
 // The base bricks stay at world-fixed positions; the cloth and iron liner mirror.
 const props=quads=>quads.filter(([,p])=>Math.abs(p[0])>.1435)
   .map(([color,...vs])=>[color,...vs.map(([x,y,z])=>[Math.abs(x),y,z])])
   .map(s=>JSON.stringify(s)).sort();
 assert.deepEqual(props(one),props(two));
});
