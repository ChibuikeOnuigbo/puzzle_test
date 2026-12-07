"use strict";
const A=require("node:assert/strict"),{test}=require("node:test"), art=require("../js/tension-native-traces"),
 S=require("../src/engine/TensionShelfSpatial"), T=require("../src/engine/TensionShelf");
test("all blood and bandage faces stay just above the floor behind the same shelf; lower settings reduce geometry",()=>{
 const totals=[];
 for(const q of ["low","medium","high"]){
  let n=0;
  art.build(q,(c,...points)=>{
   n++;
   A.equal(c.length,3);A.ok(c.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
   A.equal(points.length,4);
   for(const [x,y,z] of points){
    A.equal(S.floor(null,x,z),"shelf");A.ok(y>.018&&y<.1);
    A.ok(x>1.85&&z>2.39);
   }
  });
  totals.push(n);
 }
 A.ok(totals[0]<totals[1]&&totals[1]<totals[2]&&totals[2]<225);
 A.equal(art.origin[0],S.trace.x);A.equal(art.origin[2],S.trace.z);
});
test("the optional bandage has a reachable sight line after crossing without taking the witness",()=>{
 const t=T.session("4121");t.place=2;t.state.latched=true;
 const x=1.2,z=2.78,target=S.trace;
 const v={x,z,yaw:Math.atan2(target.x-x,target.z-z),pitch:Math.atan2(target.y-S.eye,Math.hypot(target.x-x,target.z-z))};
 A.ok(S.fits(x,z)&&Math.abs(v.pitch)<.89);
 A.equal(S.pick(t,v)?.name,"trace");
 t.state.filed=true;
 t.place=0; // filing returns abstract puzzle focus to cover without moving the camera
 A.equal(S.pick(t,v)?.name,"trace");
 t.place=1;A.equal(S.pick(t,{...v,z:.7}),null);
});
