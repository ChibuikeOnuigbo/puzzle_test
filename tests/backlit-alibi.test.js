"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),S=require("../src/engine/BacklitAlibi");
test("finite projection reaches the plaster only along the lit ray",()=>{
 a.deepEqual(S.ray([0,2,0],[1,1,1],3),[3,-1,3]);
 for(const through of [[1,1,0],[1,1,4],[NaN,1,1],[],null])
   a.equal(S.ray([0,2,0],through,3),null);
});
test("exactly one geometry can expose each of the eight editions; no single control can solve it",()=>{
 for(let seed=0;seed<8;seed++){
   const g=S.session(seed),e=g.e;
   a.equal(S.act(g,"expose"),"dark");a.equal(S.act(g,"arm"),"lamp");
   a.equal(S.act(g,"expose"),"blur");a.equal(S.act(g,"take"),"");
   let passed=0,minFailure=Infinity;
   for(const lamp of S.detents)for(const x of S.detents)for(const b of S.detents){
     const s={lamp,a:x,b,armed:true};
     for(const list of [0,1].map(i=>S.cast(i,s)))for(const [u,v,w] of list)
       a.ok(Math.abs(u)<3.2&&v>.42&&v<2.8&&w===S.wall);
     if(S.aligned(s,e)){passed++;a.deepEqual([lamp,x,b],[e.lamp,e.a,e.b]);}
     else minFailure=Math.min(minFailure,Math.max(...S.mismatch(s,e)));
   }
   a.equal(passed,1);a.ok(minFailure>.12);
   a.deepEqual(S.restore({...g.s,printed:true,filed:true},e),{...g.s,printed:false,filed:false});
   Object.assign(g.s,e);
   a.equal(S.act(g,"expose"),"print");a.equal(S.act(g,"a"),"");a.equal(S.act(g,"take"),"filed");
   a.deepEqual(S.session(seed,g.s).s,g.s);
   a.equal(S.linked(S.room,S.home,false),true);a.equal(S.linked(S.home,S.room,false),false);
 }
});
