"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),G=require("../src/engine/LongWardGeometry");
test("correctly grounded legs and mattress define the real shelter and prevent a crushing sweep",()=>{
 for(let i=0;i<3;i++){
  const s={bed:i,attached:true,crossed:false},g=G.bed(i),pose={x:g.x,z:g.z,duck:true};
  a.ok(G.shelter(s,pose));a.ok(!G.pass(s,{...pose,duck:false}));
  a.equal(G.slide(s,(i+1)%3,pose),"occupied");a.equal(s.bed,i);
  a.equal(G.slide(s,(i+1)%3,{x:g.x,z:2.45,duck:false}),"moved");
 }
});
test("heavy steps cannot tunnel through a mattress, bed legs, or the sealed lower route",()=>{
 const s={bed:1,attached:true,crossed:false};
 let p={x:0,z:-.8,duck:false};
 for(let i=0;i<30;i++)p=G.walk(s,p,0,1,4);
 a.ok(p.z<0); a.ok(G.pass(s,p));
 p={x:-2.3,z:1.3,duck:false};
 for(let i=0;i<30;i++)p=G.walk(s,p,0,1,4);
 a.ok(p.z<=2.84);
 s.crossed=true;
 for(let i=0;i<4;i++)p=G.walk(s,p,0,1,4);
 a.ok(p.z>2.84);
});
