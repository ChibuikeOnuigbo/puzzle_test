"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/ApronMesh"),F=require("../src/engine/ApronCollider");
test("both detailed presets cap screen cost without crossing any physical collision face",()=>{
 const count=[];
 for(const q of ["medium","high"]){
  let n=0;
  for(let i=5;i<9;i++){
   const [x,X,z,Z]=F.solids[i],y=F.solidHeight(i);let paint=0;
   M.sceneScreen((ink,v,tag,finish)=>{
    a.equal(tag,"registered obstacle");n++;
    if(finish){paint++;a.equal(finish.length,4);a.ok(finish.every(rgb=>rgb.every(d=>d>=0&&d<=1)));}
    for(const p of v)a.ok(p[0]>=x-1e-9&&p[0]<=X+1e-9&&p[1]>=0&&p[1]<=y+1e-9&&p[2]>=z-1e-9&&p[2]<=Z+1e-9);
   },i,F.solids[i],y,q);
   a.ok(paint>=80);
  }
  count.push(n);
 }
 a.ok(count[1]>count[0]*1.8&&count[1]<1800,JSON.stringify(count));
});
test("the apron screen finish stays smooth under tiny changes in local board coordinates",()=>{
 const c=[.28,.32,.30];
 const near=M.screenPaint(.314,.61,5,c,.91),step=M.screenPaint(.3144,.6102,5,c,.91);
 a.ok(Math.max(...near.map((v,i)=>Math.abs(v-step[i])))<.002);
 a.notDeepEqual(near,M.screenPaint(.62,.26,5,c,.91));
});
