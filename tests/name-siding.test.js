"use strict";
const a=require("node:assert/strict"),test=require("node:test");
const M=require("../src/engine/NameSiding"),walk=require("../scripts/walk/name-siding");
test("coupled shoes reverse at the fan; no transfer ignores its rail or capacity",()=>{
 const b=[[1,2,3],[4],[5,0],[]],c=M.move(b,0,3,2);
 a.deepEqual(c,[[1],[4],[5,0],[3,2]]);
 a.deepEqual(M.move(c,3,0,2),b);
 a.deepEqual(M.move(c,3,1,1),[[1],[4,2],[5,0],[3]]);
 for(const [f,t,n]of [[0,1,1],[3,2,1],[0,3,2],[3,3,1],[-1,0,1],[3,17,2],[0,3,-1]])
   a.equal(M.move(c,f,t,n),null);
});
test("1,000 editions preserve a 10–15 move witnessed route and always permit safe reset",()=>{
 const layouts=new Set,distances=new Set;
 for(let n=0;n<1000;n++){
   const e=M.edition(n),s=M.restore(null,e),trail=M.path(e,s.tracks);
   a.ok(trail.length>=10&&trail.length<=15);
   if(n%75===0)a.equal(walk.solve(e.start,e.result).length,trail.length,"independent route solver agrees");
   layouts.add(e.start.map(l=>l.join("")).join("|")+":"+e.result.join(""));
   distances.add(trail.length);
   a.equal(M.act(s,e,"lift"),"evidence");
   for(let i=0;i<4;i++)M.act(s,e,"wall",i);
   for(let i=0;i<6;i++)M.act(s,e,"brass",i);
   a.equal(M.act(s,e,"lift"),"mismatch");
   for(const [i,m] of trail.entries()){
      a.equal(M.act(s,e,"move",m),"moved");
      if(i===1){
         const copy=M.restore(s,e);a.deepEqual(copy,s);a.equal(M.act(copy,e,"reset"),"reset");
         a.deepEqual(copy.tracks,e.start);a.ok(M.path(e,copy.tracks));
      }
   }
   a.ok(M.solved(e.result,s.tracks));
   a.equal(M.act(s,e,"lift"),"lifted");a.equal(M.act(s,e,"reset"),"ignore");
   const resumed=M.restore(s,e);
   a.equal(M.act(resumed,e,"send"),"filed");
 }
 a.ok(layouts.size>=480);a.ok(distances.size>=3);
});
test("missing, unobserved and manipulated claims cannot skip the rail puzzle",()=>{
 const e=M.edition(4982);
 for(const raw of [null,{filed:true},{carried:true,filed:true,swatches:15,brass:63,tracks:[]},
   {carried:true,filed:true,swatches:14,brass:63,tracks:e.start}]){
   const s=M.restore(raw,e);
   a.equal(s.filed,false);a.equal(s.carried,false);a.ok(M.valid(s.tracks));
 }
});
