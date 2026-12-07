"use strict";
const t=require("node:test"),a=require("node:assert/strict"),C=require("../src/engine/EmptyCot");
t("each pair has decoys sharing one mark, and only the skid-side catch folds",()=>{
 const beds=new Set(),sides=new Set(),marks=new Set();
 for(let seed=0;seed<1000;seed++){
  const e=C.edition(seed),matches=e.positions.map((p,i)=>p.every((v,j)=>v===e.marks[j])?i:-1).filter(i=>i>=0);
  a.deepEqual(matches,[e.cot]);
  a.equal(e.positions.filter(p=>p[0]===e.marks[0]).length,2);
  a.equal(e.positions.filter(p=>p[1]===e.marks[1]).length,2);
  beds.add(e.cot);sides.add(e.side);marks.add(e.marks.join());
  const s=C.restore(null,e);
  a.equal(C.take(s,e),false);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)if(i!==e.cot||j!==e.side)a.equal(C.release(s,e,i,j),"still");
  a.equal(s.folded,null);a.equal(C.release(s,e,e.cot,e.side),"lifted");
  a.equal(C.take(s,e),true);
  a.deepEqual(C.restore(JSON.parse(JSON.stringify(s)),e),s);
  a.equal(C.take(s,e),false);
 }
 a.equal(beds.size,3);a.equal(sides.size,2);a.equal(marks.size,6);
});
t("the sheltered room can always be left and invalid saves cannot gain the paper",()=>{
 const e=C.edition(0),bad={folded:(e.cot+1)%3,filed:true};
 a.deepEqual(C.restore(bad,e),{folded:null,filed:false});
 a.equal(C.linked(C.home,C.ward,false),false);
 for(const available of [false,true]){
   a.equal(C.linked(C.ward,C.home,available),true);
   a.equal(C.linked(C.ward,C.bay,available),true);
   a.equal(C.linked(C.bay,C.ward,available),true);
   a.equal(C.linked(C.bay,C.home,available),false);
 }
});
