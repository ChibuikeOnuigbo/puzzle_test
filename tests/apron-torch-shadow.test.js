"use strict";
const test=require("node:test"),a=require("node:assert/strict"),
  F=require("../src/engine/ApronCollider"),M=require("../src/engine/ApronMesh");
test("each torch baffle uses the exact fixed apron footprint and height",()=>{
 const drawn=[];
 const marks={anchored:0,read:false,order:[0,1,2],pegs:[{i:0,phase:0},{i:1,phase:0},{i:2,phase:0}]};
 M.stage(marks,"low",(_,poly,tag)=>{if(tag==="registered obstacle")drawn.push(...poly);});
 for(const [i,b] of F.torchBaffles.entries()){
  const j=[5,6,8][i];
  a.deepEqual([b.x0,b.x1,b.z0,b.z1],F.solids[j]);
  a.equal(b.h,F.solidHeight(j));
  for(const x of [b.x0,b.x1])for(const y of [0,b.h])for(const z of [b.z0,b.z1]){
   a.ok(drawn.some(p=>Math.abs(p[0]-x)<.0001&&Math.abs(p[1]-y)<.0001&&Math.abs(p[2]-z)<.0001));
  }
 }
 a.equal(F.torchBaffles.length,3);
});
