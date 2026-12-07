"use strict";
const assert=require("node:assert/strict"),test=require("node:test");
const M=require("../js/surface-trace-mesh"),S=require("../src/engine/ReturnShuntSpace");
test("physical blood-stained traces remain on the visible bay floor at all graphics levels",()=>{
 let last=Infinity;
 const at=(gone,x,z)=>S.geom(gone).parts.find(p=>p.x0<=x&&x<=p.x1&&p.z0<=z&&z<=p.z1)?.room??null;
 for(const q of ["high","medium","low"]){
   let count=0;
   for(const [centre,where,other] of [[4.77,S.east,S.west],[-4.77,S.west,S.east]]){
    M.floor((color,...quad)=>{
      assert.ok(color.every(c=>c>0&&c<1));
      for(const [x,y,z] of quad){
        assert.ok(y>=.007&&y<.04);
        assert.equal(at(other,x,z),where);
        assert.equal(at(where,x,z),null);
        assert.ok(!S.geom(other).boxes.some(o=>x>=o.x0&&x<=o.x1&&z>=o.z0&&z<=o.z1));
      }
      count++;
    },q,centre,-1.02,Math.sign(centre));
   }
   assert.ok(count>5&&count<last);last=count;
 }
});
