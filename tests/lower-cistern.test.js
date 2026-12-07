"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),C=require("../src/engine/LowerCistern");
function advance(s,dt=.039){
  while(s.flow)C.tick(s,dt);
}
function find(initial,e){
 const q=[[initial,[]]],seen=new Set();
 for(let i=0;i<q.length;i++){
   const [s,p]=q[i],id=s.a+","+s.b;
   if(seen.has(id))continue;seen.add(id);
   if(C.ready(s,e))return p;
   for(const key of C.ops){const n=C.next(s,e,key);if(n)q.push([n,[...p,key]]);}
 }
 return null;
}
test("all chamber markings have reachable seven-to-nine-operation solutions, including mirrored fittings",()=>{
 for(let i=0;i<128;i++){
   const s=C.session(i),path=find(s.state,s.e);
   assert.ok(path.length>=7&&path.length<=9,JSON.stringify({edition:s.e,path}));
   for(const id of path){assert.equal(C.act(s,id),"flow");advance(s,i%2?.067:.029);}
   assert.equal(C.act(s,"take"),"filed");
   assert.equal(C.session(i,s.state).state.filed,true);
 }
});
test("every reachable and saved vessel state can recover without leaving",()=>{
 for(const e0 of C.choices){
   const e={a:e0[0],b:e0[1],target:e0[2]};
   for(let a=0;a<=e.a;a++)for(let b=0;b<=e.b;b++){
     const s={a,b,filed:false};
     assert.ok(find(s,e)!==null);
     for(const id of ["pour-ab","pour-ba"]){
       const k=C.next(s,e,id);
       if(k)assert.equal(k.a+k.b,a+b);
     }
   }
 }
});
test("restore and paused transfer cannot open prematurely; either exit stays open",()=>{
 const s=C.session(0,{a:5.4,b:-1,filed:true});
 assert.deepEqual(s.state,{a:0,b:0,filed:false});
 assert.equal(C.act(s,"fill-a"),"flow");
 C.tick(s,.077);assert.ok(C.drawn(s)[0]>0);
 assert.equal(C.act(s,"take"),"");
 assert.deepEqual(C.session(0,s.state).state,{a:0,b:0,filed:false});
 const memo=JSON.stringify(s);C.tick(s,Infinity);C.tick(s,0);assert.equal(JSON.stringify(s),memo);
 assert.equal(C.linked(C.room,C.home,false),true);
});
