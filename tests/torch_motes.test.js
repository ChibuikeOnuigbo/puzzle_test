"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),{motePoints}=require("../js/bell-webgl");
test("the seeded motes stay in real open volume and never grow past one batch",()=>{
 const boxes=[{x0:-4,x1:0,z0:-3,z1:2},{x0:1,x1:2,z0:1,z1:3}];
 const contains=(s,x,z)=>boxes.slice(0,s.closed?1:2).some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1);
 for(const s of [{closed:true},{closed:false}]){
  const p=motePoints(s,{boxes,contains}),q=motePoints(s,{boxes,contains});
  a.deepEqual(p,q);a.ok(p.length===176*3);
  for(let i=0;i<p.length;i+=3){
   a.ok(contains(s,p[i],p[i+2]));a.ok(p[i+1]>.3&&p[i+1]<2.45);
  }
 }
 a.equal(motePoints({}, {boxes:[],contains}).length,0);
});
