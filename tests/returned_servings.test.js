"use strict";
const test=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ReturnedServings");
const turns=[["turn",0],["turn",1],["turn",2]],moves=[...turns,["roll",1],["roll",-1]];
const clone=s=>({...s,angles:s.angles.slice()});
const key=s=>[s.station,...s.angles].join(":");
function reach(e,start){
 const q=[start],seen=new Map([[key(start),start]]);
 for(let i=0;i<q.length;i++)for(const [f,n] of moves){
   const s=clone(q[i]);M.act(s,e,f,n);const id=key(s);
   if(!seen.has(id)){seen.set(id,s);q.push(s);}
 }
 return seen;
}
test("closed or long-handed side trays catch on real rack supports, never lose a plate",()=>{
 const e=M.edition(0),s=M.initial(e),before=clone(s);
 a.equal(M.act(s,e,"roll",1),"snag");a.deepEqual(s,before);
 a.deepEqual(M.clears([1,1,1],0),[true,true,true]);
 a.deepEqual(M.clears([1,1,1],1),[true,true,true]);
 a.notDeepEqual(M.clears([2,1,0],0),[true,true,true]);
});
test("every reachable unfiled wagon arrangement can return or finish in all sixteen editions",()=>{
 for(let i=0;i<16;i++){
   const e=M.edition(i),start=M.initial(e),all=reach(e,start);
   a.equal(all.size,3*4*4*4);
   const target=key({station:2,angles:e.fit});
   a.ok(all.has(target));
   for(const s of all.values()){
     const again=reach(e,s);
     a.ok(again.has(key(start))&&again.has(target),JSON.stringify({i,s}));
   }
 }
});
test("both source plates and both floor tracks must support the returned serving",()=>{
 for(let i=0;i<16;i++){
   const e=M.edition(i),s=clone(reach(e,M.initial(e)).get(key({station:2,angles:e.fit})));
   a.equal(M.act(s,e,"keep"),"incomplete");
   for(const j of [0,1])M.act(s,e,"observe",j);
   a.equal(s.marks,3);
   a.equal(M.act(s,e,"keep"),"filed");
   a.deepEqual(M.restore(e,JSON.parse(JSON.stringify(s))),s);
   a.equal(M.restore(e,{...s,marks:2}).filed,false);
 }
});
