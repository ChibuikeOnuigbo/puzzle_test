"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/WitnessLining");
const pathFor=e=>Array.from({length:5}).reduce(route=>[...route,e.trace.find(x=>x.from===route.at(-1)).to],[e.start]);
function* permutations(left,p=[]){
 if(!left.length)yield p;
 for(const n of left)yield*permutations(left.filter(i=>i!==n),[...p,n]);
}
test("facing and underside traces identify exactly one route in each edition",()=>{
 for(let i=0;i<6;i++){
   const e=M.edition(i),routes=[...permutations([0,1,2,3,4,5])].filter(r=>M.valid(e,r));
   a.deepEqual(routes,[pathFor(e)]);
   a.equal(M.onFace(e.trace,e.first).length,3);
   a.equal(M.onFace(e.trace,1-e.first).length,2);
   for(const n of routes[0])a.equal(M.xy(n,0)[0]+M.xy(n,1)[0],1280);
 }
});
test("the running end must be on this face; bad tension does not trap it",()=>{
 for(let i=0;i<6;i++){
   const e=M.edition(i),r=pathFor(e),s=M.restore(e,{face:1-e.first});
   a.equal(M.act(s,e,"take"),"no");a.equal(M.act(s,e,"hole",r[1]),"other-face");a.equal(s.route.length,1);
   a.equal(M.act(s,e,"tension"),"short");
   for(const [j,n] of r.slice(1).entries()){
     M.act(s,e,"turn-hoop");a.equal(s.face,(e.first+j)&1);
     a.equal(M.act(s,e,"hole",n),"laced");
   }
   a.equal(M.act(s,e,"tension"),"found");a.equal(M.act(s,e,"slacken"),"undone");
   a.equal(M.act(s,e,"hole",r.at(-2)),"undone");
   a.equal(s.route.length,4);a.equal(M.act(s,e,"take"),"no");
   a.deepEqual(M.restore(e,{...s,route:[...s.route,s.route[0]],pressed:true,filed:true}),s);
 }
});
test("both views and a finished original remain intact on a return",()=>{
 const e=M.edition(5),route=pathFor(e),s=M.restore(e,{route,clue:1});
 a.equal(M.act(s,e,"tension"),"found");a.equal(M.act(s,e,"take"),"filed");
 a.equal(M.act(s,e,"slacken"),"done");
 a.deepEqual(M.restore(e,JSON.parse(JSON.stringify(s))),s);
});
test("an incorrect full route snags, but the unlace lever permits a new stitch",()=>{
 const e=M.edition(0),r=pathFor(e);
 const [b,c]=r.slice(-2),s=M.restore(e,{route:[...r.slice(0,-2),c,b]});
 a.equal(M.act(s,e,"tension"),"snag");a.equal(M.act(s,e,"take"),"no");
 a.equal(M.act(s,e,"slacken"),"undone");a.equal(M.act(s,e,"slacken"),"undone");
 for(const n of [b,c]){
  if(s.face!==((e.first+s.route.length-1)&1))M.act(s,e,"turn-hoop");
  a.equal(M.act(s,e,"hole",n),"laced");
 }
 a.equal(M.act(s,e,"tension"),"found");a.equal(M.act(s,e,"take"),"filed");
});
