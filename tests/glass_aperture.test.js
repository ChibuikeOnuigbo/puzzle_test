"use strict";
const t=require("node:test"),a=require("node:assert/strict"),O=require("../src/engine/GlassOptics");
const make=(m,u,h,dist)=>O.plus(O.plus(m.mid,O.scale(m.along,u)),O.plus(O.V(0,h,0),O.scale(m.normal,dist)));
t("the keeper is not observed under the rim, even when the full frame would have contained the ray",()=>{
 const m=O.pane(2);
 for(const sign of [-1,1]){
  const hidden=make(m,sign*(m.width/2-.004),0,1.2);
  const eye=make(m,sign*(m.width/2-.004),0,3.5);
  const c=O.camera(eye,0);
  a.equal(O.projectedSight(c,m,hidden,{clear:()=>true}).hold,false);
  a.equal(O.renderInfo(c,m,hidden,2.06,()=>true).actor,null);
 }
});

t("shared clipped rectangle matches eye, beam, and renderer across all pane rotations",()=>{
 for(let i=0;i<O.angles.length;i++){
  const m=O.pane(i),glass=O.aperture(m);
  const c=O.camera(make(m,0,0,3.5),O.angles[i]);
  a.ok(glass.w<m.width/2&&glass.h<m.height/2);
  const points=O.coverage(c,m);
  const expected=[[-glass.w,glass.h],[glass.w,glass.h],[glass.w,-glass.h],[-glass.w,-glass.h]]
    .map(([u,h])=>O.screen(c,make(m,u,h,0)));
  for(const [i,p] of points.entries())a.ok(p.every((v,j)=>Math.abs(v-expected[i][j])<1e-8));
  for(const [u,h] of [[0,0],[glass.w-.002,0],[-glass.w+.002,0],[0,glass.h-.002]]){
   const eye=make(m,u,h,3.5),body=make(m,u,h,1.0);
   a.ok(O.path(eye,body,m,()=>true));
  }
  for(const [u,h] of [[glass.w+.002,0],[-glass.w-.002,0],[0,glass.h+.002],[0,-glass.h-.002]]){
   a.equal(O.path(make(m,u,h,3.5),make(m,u,h,1),m,()=>true),null);
  }
 }
});
