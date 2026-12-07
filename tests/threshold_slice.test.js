"use strict";
const test=require("node:test"),a=require("node:assert/strict"),T=require("../src/engine/ThresholdSlice"),
 p=(x,y,z)=>({x,y,z}),approx=(u,v)=>Math.abs(u-v)<.0001;
const src=T.basis(p(.6,0,2.98),p(0,0,1)),dst=T.basis(p(-2.15,0,-3.18),p(0,0,1));
const horizon=[p(-4,.06,-1.13),p(2,.06,-1.13),p(2,2.7,-1.13),p(-4,2.7,-1.13)];
test("true room orientation keeps frame right and inward, rotating an angled adjoining room",()=>{
 const rot=T.basis(p(2,.22,5),p(-1,0,0)),q=T.transform(dst,rot,p(-2.15,.38,-2.98));
 a.ok(approx(q.x,1.80)&&approx(q.y,.6)&&approx(q.z,5));
 const b=T.transform(dst,rot,p(-1.97,.55,-2.98));
 a.ok(approx(b.z,5.18));a.ok(approx(b.x,q.x));
});
test("wide scenery never paints over either jamb or lintel from 480 eyes",()=>{
 for(let i=0;i<480;i++){
   const eye=p(.6+(i%17-8)*.105,1.05+(i%32)*.026,2.98-(.96+(i%27)*.046));
   const out=T.slice(eye,src,dst,1.16,2.24,2.7,horizon);
   a.ok(out.length>=3);
   for(const q of out){
     const t=(src.anchor.z-eye.z)/(q.z-eye.z),x=eye.x+(q.x-eye.x)*t-src.anchor.x,y=eye.y+(q.y-eye.y)*t;
     a.ok(Math.abs(x)<=.580004);
     a.ok(y>=-.000004&&y<=2.240004);
     a.ok(q.z>src.anchor.z);
   }
 }
});
test("offscreen planes and haze placed in the current room are rejected",()=>{
 a.deepEqual(T.slice(p(.6,1.57,2),src,dst,1.16,2.20,2.7,horizon.map(k=>({...k,z:-3.5}))),[]);
 a.deepEqual(T.slice(p(.6,1.57,3.4),src,dst,1.16,2.20,2.7,horizon),[]);
 a.deepEqual(T.slice(p(.6,1.57,2),src,dst,1.16,2.20,2.7,horizon.map(k=>({...k,x:k.x+30}))),[]);
});
test("the native vestibule cuts faces at the actual opening and keeps a destination depth margin",()=>{
 const a0=T.basis(p(2.9,0,-1.34),p(1,0,0)),b0=T.basis(p(-2.07,0,-3.7),p(0,0,1));
 const plane=[p(-7,-.015,-4),p(4,-.015,-4),p(4,-.015,-.1),p(-7,-.015,-.1)];
 const poly=T.volume(a0,b0,1.018,2.181,2.31,plane);a.ok(poly.length>3);
 for(const q of poly){
  const d=q.x-2.9;
  a.ok(d>=.0119&&d<=2.3101);
  a.ok(Math.abs(q.z+1.34)<=.509+.19*d+.0001);
 }
 a.deepEqual(T.volume(a0,b0,1.018,2.181,2.31,plane.map(x=>({...x,z:x.z-8}))),[]);
});
test("overview surfaces are perspective-divided into the actual jamb plane",()=>{
 const eye=p(.66,1.53,1.59),frame=T.basis(p(.6,0,2.98),p(0,0,1)),
   central=T.projectToJamb(eye,frame,p(.66,1.53,4.5));
 a.ok(central&&approx(central.x,.66)&&approx(central.y,1.53)&&approx(central.z,2.98));
 const offset=T.projectToJamb(eye,frame,p(1.18,2.43,5.14));
 a.ok(offset&&offset.x>.66&&offset.x<1.18&&offset.y>1.53&&offset.y<2.43&&approx(offset.z,2.98));
 a.equal(T.projectToJamb(eye,frame,p(.6,0,2.4)),null);
});
