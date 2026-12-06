"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),Art=require("../js/creature-art");
test("crawler and wraith wear stays inside their existing depth-tested sprite budget",()=>{
 for(const k of ["crawler","wraith"]){
   for(let i=0;i<64;i++)for(const detail of ["low","medium","high"]){
     const phase=i/16*Math.PI,lunge=(i%8)/8;
     const body=Art.parts(k,{detail,phase,lunge,strike:i%2===0});
     for(const {color,points} of body){
       a.match(color,/^#[0-9a-f]{6}$/i);
       a.ok(points.length>=3);
       for(const [x,y] of points){
         a.ok(Number.isFinite(x)&&Number.isFinite(y));
         a.ok(Math.abs(x)<85,"inside the raycaster's clipped sprite column span");
         a.ok(y<10&&y>-130,"the feet retain the same floor anchor");
       }
     }
   }
 }
 a.deepEqual(Art.metrics,{crawler:{radius:.40,height:.66},wraith:{radius:.31,height:1.04}});
});
test("material quality affects wear only, with an unchanged low-cost warning color",()=>{
 for(const k of ["crawler","wraith"]){
   const base=Art.parts(k,{detail:"low"}),med=Art.parts(k,{detail:"medium"}),high=Art.parts(k,{detail:"high"});
   a.ok(base.length<med.length&&med.length<high.length);
   a.equal(base.some(p=>p.color==="#8d5749"),false);
   a.equal(high.some(p=>p.color==="#8d5749"),true);
   for(const detail of ["low","medium","high"]){
     a.equal(Art.parts(k,{detail,strike:false}).some(p=>p.color==="#ffcba7"),false);
     a.equal(Art.parts(k,{detail,strike:true}).some(p=>p.color==="#ffcba7"),true);
     a.match(Art.svg(k,{detail}),new RegExp('data-creature-quality="'+detail+'"'));
   }
   const wet=(phase)=>Art.parts(k,{detail:"high",phase}).find(p=>p.color==="#8d5749");
   a.notDeepEqual(wet(0),wet(2));
   a.deepEqual(wet(0),wet(0));
 }
});
