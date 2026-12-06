"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const M=require("../src/engine/CoatShade"),S=require("../src/engine/CoatShadeSpace");
const ctx={CoatShade:M,CoatShadeSpace:S,CagedPendant:require("../src/engine/CagedPendant"),DreamPracticalLight:{config(x){return x;}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync("js/coat-shade-native-art.js","utf8"),ctx);
const R=vm.runInContext("CoatShadeNativeArt",ctx);
const area=ps=>Math.abs(ps.reduce((r,p,i)=>{const b=ps[(i+1)%ps.length];return r+p[0]*b[1]-p[1]*b[0];},0)*.5);
test("all mirrored coats tessellate their real tear without filling exterior space",()=>{
 for(const c of M.clampVariants){
   const shape=S.shape(c),r=R.triangles(shape);
   a.equal(r.length,shape.length-2);
   a.ok(Math.abs(area(shape)-r.reduce((n,k)=>n+area(k.map(i=>shape[i])),0))<1e-8);
 }
});
test("solid movement cannot tunnel or go through stored furniture",()=>{
 a.ok(S.fits(0,0));a.ok(!S.fits(0,2.5));a.ok(!S.fits(2.1,1.83));a.ok(!S.fits(-2.5,.7));
 for(let i=1;i<80;i++){
  const v=S.fresh(),u={forward:26*(i%2===0?1:-1),strafe:i%3-1,sprint:true,turn:i*.17};
  for(let n=0;n<310;n++){
   S.move({},v,u,.13);
   a.ok(S.fits(v.x,v.z));
  }
 }
 const v=S.fresh(); for(let i=0;i<20;i++)S.move({},v,{forward:-1},.08);
 a.ok(S.leaving(v),"the central exit stays walkable");
});
test("the exact native catch and witness respect the shared geometry and quality",()=>{
 for(const e of M.installations){
   const c=M.clampVariants.find(s=>M.condition(e,s).ready),s=M.init(e,c);
   const cPos=S.cable(e),right=S.targets(e,s);
   a.ok(right.some(p=>p.id==="release"));a.ok(cPos.x>=-1.58&&cPos.x<=1.58);
   const v={...S.fresh(),x:cPos.x,z:Math.min(cPos.z-.96,1.05),yaw:0,pitch:Math.atan2(cPos.y-S.eye,cPos.z-Math.min(cPos.z-.96,1.05))};
   a.equal(S.pick({e,s},v).name,"release");
   a.ok(!S.targets(e,M.init(e)).some(k=>k.id==="release"||k.id==="collect"));
   for(const q of ["high","medium","low"]){
     const w=R.world.buildMesh({e,s},q);
     a.equal(w.pos.length,w.color.length);a.ok(w.pos.length>150);
     a.ok(w.pos.every(Number.isFinite)&&w.color.every(v=>v>=0&&v<=1));
   }
 }
});
