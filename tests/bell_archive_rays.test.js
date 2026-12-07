"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),S=require("../src/engine/BellExchangeSpatial");
test("a thin diagonal corner still blocks a ray with two valid endpoints",()=>{
 const s={rainCulvert:false,deleted:"wash-archive"};
 const from={x:-1.4117207027226684,z:-.3449224299052731};
 const to={x:.21044853881932823,z:3.409238641965203};
 a.equal(S.floor(s,from.x,from.z),"bench");a.equal(S.floor(s,to.x,to.z),"dry-archive");
 // This is an actual brief excursion into the solid wall, not a
 // floating point tie where neighboring authored rectangles meet.
 const t=.425;
 a.equal(S.floor(s,from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t),null);
 a.equal(S.see(s,from,to),false);
 a.equal(S.see(s,to,from),false);
});
test("the union of open thresholds remains visible and a deleted room does not",()=>{
 const s={rainCulvert:true,deleted:null};
 const east={x:3.4,z:.22},west={x:-3.1,z:.15},dry={x:.14,z:3.34},center={x:.08,z:.05};
 a.equal(S.see(s,west,east),true);
 a.equal(S.see(s,center,dry),true);
 a.equal(S.see(s,dry,dry),true);
 s.deleted="dry-archive";
 a.equal(S.see(s,center,dry),false);
 a.equal(S.see(s,dry,dry),false);
 a.equal(S.see(s,center,{}),false);
});
