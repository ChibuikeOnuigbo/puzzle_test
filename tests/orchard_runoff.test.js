"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/OrchardRunoff");
const start=seed=>M.session(seed);
function reachable(seed){
 const state=start(seed),seen=new Set(),queue=[state.s];
 while(queue.length){
   const s=queue.shift(),k=JSON.stringify(s);
   if(seen.has(k))continue;
   seen.add(k);
   for(const [act,v] of [
    ...M.names.map((_,i)=>["cross",i]),
    ...M.boards.flatMap((_,slot)=>state.e.spans.map(p=>["lay",[slot,p.id]])),
    ...M.boards.map((_,slot)=>["remove",slot]),
    ["retreat",null],["reel",null],["keep",null]
   ]){
     const t=M.session(seed,s);
     M.act(t,act,v);const k2=JSON.stringify(t.s);
     if(!seen.has(k2))queue.push(t.s);
   }
 }
 return [...seen].map(s=>JSON.parse(s));
}
test("every edition has a real solution using only two reusable boards",()=>{
 for(let i=0;i<12;i++){
   const all=reachable(i);
   a.ok(all.some(s=>s.filed),i+" can keep the gauge proof");
   for(const s of all){
     const t=M.session(i,s);
     if(s.on.every(v=>v===null))a.equal(M.act(t,"cross",5),"missing");
     a.equal(M.act(t,"retreat"),"ashore");a.equal(t.s.n,0);a.deepEqual(t.s.on,s.on);
     if(s.on.some(i=>i!==null))a.equal(M.act(t,"reel"),"reeled");
     a.deepEqual(t.s.on,[null,null],"all explored layouts can recover both boards");
   }
 }
});
test("all 1000 recoveries leave both boards and the safe shore in the same state",()=>{
 for(let i=0;i<1000;i++){
   const t=start(i);
   a.equal(M.act(t,"keep"),null);
   const e=t.e.spans.find(x=>x.bad);
   a.equal(M.act(t,"lay",[1,e.id]),"far");
   const t2=M.session(i,{n:3,on:[0,1]});
   for(let j=0;j<30;j++)a.equal(M.tick(t2,.1,true),null);
   a.equal(t2.s.n,3);
   let saw=false;for(let j=0;j<120;j++)if(M.tick(t2,.1,false)==="retreat")saw=true;
   a.ok(saw);a.equal(t2.s.n,0);a.deepEqual(t2.s.on,[0,1]);
   a.equal(M.act(t2,"reel"),"reeled");a.deepEqual(t2.s.on,[null,null]);
 }
});

test("a witnessed pause resets the two uninterrupted seconds; retreat resets pursuit",()=>{
  const t=M.session(7,{n:5});
  for(let i=0;i<19;i++)a.notEqual(M.tick(t,.1,false),"closing");
  const before=t.heat;
  a.equal(M.tick(t,.002,true),null);
  a.equal(t.heat,before);
  a.equal(t.face,0);
  for(let i=0;i<19;i++)a.notEqual(M.tick(t,.1,false),"closing");
  a.equal(M.tick(t,.11,false),"closing");
  a.equal(M.act(t,"retreat"),"ashore");
  a.equal(t.face,0);
  a.equal(t.heat,0);
  a.ok(M.hasCover(3));
});
