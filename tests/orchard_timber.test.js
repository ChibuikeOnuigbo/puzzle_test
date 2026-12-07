"use strict";
const a=require("node:assert/strict"),test=require("node:test"),T=require("../src/engine/OrchardTimber");
const M=require("../src/engine/OrchardRunoff"), S=require("../src/engine/OrchardRunoffSpace");
const snap=(x,y)=>a.ok(Math.abs(x-y)<1e-8,[x,y]);
test("both timber presets keep exactly the existing cooked board extents and select no new point",()=>{
 for(let seed=0;seed<12;seed++){
  const edition=M.edition(seed);
  for(let slot=0;slot<2;slot++)for(const span of edition.spans){
   if(!M.matches(edition,slot,span.id))continue;
   const d=S.deck(edition,span.id),y=d.level+S.boardSkin;
   for(const level of ["medium","high"]){
    const [width,height]=T.ranges[level],points=[],color=[];
    a.equal(T.patch(d,slot,level,y,q=>{
     a.equal(q.length,4);
     for(const [p,c] of q){points.push(p);color.push(c);}
    }),true);
    a.equal(points.length,4*width*height);
    a.ok(points.length<=1008);
    a.ok(color.flat().every(v=>Number.isFinite(v)&&v>0&&v<1));
    a.ok(new Set(color.map(c=>c.join(","))).size>=9,"native grain must not be constant");
    for(let k=0;k<3;k++){
     const extremum=points.map(p=>p[k]),old=d.face.map(p=>k===1?y:p[k]);
     snap(Math.min(...extremum),Math.min(...old));
     snap(Math.max(...extremum),Math.max(...old));
    }
   }
  }
 }
});
test("Low sticks to the original board quad and requests no material work",()=>{
 const d=S.deck(M.edition(0),0);
 a.equal(T.patch(d,0,"low",d.level+S.boardSkin,()=>a.fail()),false);
});
