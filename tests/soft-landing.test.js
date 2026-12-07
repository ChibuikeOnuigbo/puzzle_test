"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/SoftLanding");
test("only the worn catch properly seats the usable loading leaf in every position",()=>{
 for(const seed of [0,1,27,44]){
   const possible=[];
   for(let angle=0;angle<m.marks.length;angle++)for(let catchIndex=0;catchIndex<2;catchIndex++)
     if(m.test({seed,angle,catchIndex,runnerDown:true})==="cross")possible.push([angle,catchIndex]);
   const trueCatch=m.cue(seed).findIndex(x=>x.hasWear);
   a.deepEqual(possible,[[1,trueCatch]]);
   a.equal(m.test({seed,angle:1,catchIndex:trueCatch,runnerDown:false}),"slides");
   a.equal(m.test({seed,angle:0,catchIndex:1-trueCatch,runnerDown:true}),"high","a plausible decoy supports the leaf too high to use");
   a.ok(m.lip(1)>0&&m.lip(1)<.12);
 }
});
test("missing hardware or invalid geometry cannot appear valid",()=>{
 for(const catchIndex of [null,2,-1,NaN,{},Infinity])a.equal(m.test({seed:0,angle:1,catchIndex,runnerDown:true}),"unset");
});
test("lost runners and incorrect hardware cannot seal the path out",()=>{
 const {home,bay,store}=m;
 for(const seed of [1,2]){
  const s0=m.restore();
  const q=[s0],seen=new Set([JSON.stringify(s0)]);
  for(const s of q){
   a.ok(m.links(bay,home,false,s));
   a.ok(m.links(store,bay,false,s));
   a.equal(m.links(bay,store,true,s),s.reached);
   for(const [action,arg] of [["turn"],["catch",0],["catch",1],["take"],["unroll"],["cross"]]){
    const t=m.act(s,action,arg,seed,bay),k=JSON.stringify(t.s);
    if(!seen.has(k)){seen.add(k);q.push(t.s);}
    if(t.result==="cross")a.equal(m.test({seed,...t.s}),"cross");
   }
  }
  a.ok(q.some(s=>s.reached));
  a.equal(m.act(s0,"file",null,seed,store).result,"");
 }
});
