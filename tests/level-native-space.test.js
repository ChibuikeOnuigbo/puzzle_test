"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const L=require("../src/engine/LevelTable"),S=require("../src/engine/LevelTableSpace");
test("the native deck follows every real tabletop position inside the solid bench",()=>{
 const visited=new Set();
 for(let n=0;n<L.W*L.H;n++){
   const [x,y,z]=S.cell(n),box=S.boxes[0];
   assert.ok(!S.fits(x,z));assert.ok(x>box.x0&&x<box.x1&&z>box.z0&&z<box.z1&&y>box.h);
   visited.add(x+":"+z);
 }
 assert.equal(visited.size,42);
 const e=L.edition(0),s=L.read(e),v=S.fresh();
 for(const p of S.targets(s)){
   Object.assign(v,{x:p.x,z:-.56,yaw:0,pitch:Math.atan2(p.y-v.eyeY,p.z+.56)});
   assert.equal(S.pick({s},v)?.name,p.id);
 }
 const back={...v,x:0,z:2.65,yaw:Math.PI,pitch:-.68};
 assert.equal(S.pick({s},back),null);
});
test("retreat respects live walls and a genuine doorway",()=>{
 let v=S.fresh();
 for(let i=0;i<120;i++)S.move(null,v,{forward:-1},1);
 assert.ok(S.leaving(v));assert.ok(S.fits(v.x,v.z));
 v={...S.fresh(),x:1.31};
 for(let i=0;i<120;i++)S.move(null,v,{forward:-1},1);
 assert.ok(!S.leaving(v));assert.ok(v.z>-2.65);
});
test("24,000 swept moves never leave the interior or intersect released geometry",()=>{
 const next=(()=>{let r=7822;return()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296);})();
 for(let seed=0;seed<160;seed++){
   const v=S.fresh();
   for(let k=0;k<150;k++){
    S.move(null,v,{forward:2*next()-1,strafe:2*next()-1,turn:(2*next()-1)*.39,pitch:(2*next()-1)*.03,sprint:next()>.22},Math.max(.01,next()));
    assert.ok(S.fits(v.x,v.z));
   }
 }
});
test("the native renderer uses one static mesh and bounded real-path positions",()=>{
 const {runInNewContext}=require("node:vm"),fs=require("node:fs"),path=require("node:path");
 const source=fs.readFileSync(path.resolve(__dirname,"../js/level-table-native-art.js"),"utf8");
 const A=runInNewContext(source+"\nLevelTableNativeArt",{LevelTable:L,LevelTableSpace:S,Settings:{get:()=>"high"},DreamPracticalLight:{config:p=>p}});
 for(const seed of [0,17,83,105,215]){
  const e=L.edition(seed),s=L.read(e),t={e,s,time:0};
  const high=A.world.buildMesh(t,"high"),medium=A.world.buildMesh(t,"medium"),low=A.world.buildMesh(t,"low");
  assert.ok(high.pos.length>medium.pos.length&&medium.pos.length>low.pos.length);
  assert.equal(high.pos.length,high.color.length);assert.ok(high.pos.every(Number.isFinite));
  const d=[0,1,2,3].find(k=>L.path(e,s.at,k).length>1),points=L.path(e,s.at,d);
  const result=L.act(e,s,L.bench,"roll",d);
  assert.ok(result.pts);
  t.track={points,start:1,end:1.4};t.time=1.20;
  const point=A.floatPosition(t),[x,y,z]=point;
  assert.ok(x>=S.bounds.x0&&x<=S.bounds.x1&&z>=S.bounds.z0&&z<=S.bounds.z1&&y===S.bounds.h);
  let count=0;A.world.dynamic(t,()=>count++);assert.ok(count<=A.world.dynamicQuads&&count>10);
  assert.ok(S.occluded([0,.85,2.65],[-.89,1.055,.301]),"a low ray cannot go through the worktop");
 }
});
