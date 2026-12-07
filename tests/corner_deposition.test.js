"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const M=require("../src/engine/CornerDeposition");
test("quarter turns enumerate exactly 24 cubical poses and preserve every opposite pair",()=>{
 a.equal(M.all.length,24);
 const opposite=[2,3,0,1,5,4];
 for(const p of M.all){
   for(let i=0;i<6;i++)a.equal(p[opposite[i]],opposite[p[i]]);
   a.deepEqual(M.turn(M.turn(p,"yawLeft"),"yawRight"),p);
   a.deepEqual(M.turn(M.turn(p,"rollForward"),"rollBack"),p);
 }
});
test("the engraved corner and the physical medium identify a unique relief across all editions",()=>{
 for(let seed=0;seed<72;seed++){
   const {e}=M.state(seed);
   a.notDeepEqual([e.impressions[0].front,e.impressions[0].top],[e.impressions[1].front,e.impressions[1].top]);
   const poses=M.all.flatMap(faces=>M.papers.map(paper=>({faces,paper,relief:false,filed:false})));
   const correct=poses.filter(v=>M.operate(v,e,"press")==="pressed");
   a.equal(correct.length,1);
   a.equal(M.operate(correct[0],e,"keep"),"filed");
   a.equal(M.state(seed,correct[0]).s.filed,true);
 }
});
test("an invalid save, mismatched stock or turned cube can never preserve a false filing",()=>{
 for(let seed=0;seed<1000;seed++){
   const {e,s}=M.state(seed,{faces:[0,1,2,3,5,4],paper:"metal",filed:true,relief:true});
   a.equal(s.filed,false);a.equal(s.paper,null);
   a.equal(M.operate(s,e,"keep"),"unpressed");
   for(const q of M.all)if(q[0]===e.impressions[1].front&&q[4]===e.impressions[1].top)s.faces=q.slice();
   a.equal(M.operate(s,e,"paper",e.paper),"paper");
   a.equal(M.operate(s,e,"press"),"pressed");
   M.operate(s,e,"rollForward");
   a.equal(M.operate(s,e,"keep"),"unpressed");
 }
});
