"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/FootstepWitness");
test("reachable witness states have a route out and a route to the letter",()=>{
 for(const seed of [0,1,30,37]){
  const start=[m.floor,m.restore()],queue=[start],seen=new Map([[JSON.stringify(start),start]]);
  const next=([room,s])=>{
   const out=[];
   for(const dest of [m.home,m.floor,m.window,m.store])if(m.links(room,dest,true,s))out.push([dest,s]);
   for(const [op,n] of [["step",0],["step",1],["hold"],["release"],["file"]]){
    const t=m.act(s,room,op,n,seed);
    if(t.result)out.push([room,t.s]);
   }
   return out;
  };
  for(const p of queue)for(const child of next(p)){
   const k=JSON.stringify(child);if(!seen.has(k)){seen.set(k,child);queue.push(child);}
  }
  for(const start of queue){
   const q=[start],was=new Set(q.map(JSON.stringify));
   for(const p of q)for(const child of next(p)){
    const k=JSON.stringify(child);if(!was.has(k)){was.add(k);q.push(child);}
   }
   a.ok(q.some(([room])=>room===m.home));
   a.ok(q.some(([room,s])=>room===m.store&&s.filed));
  }
  a.ok(queue.length>=15);
 }
});
test("wrong plank, premature release, malformed saves and disabled entry stay safe",()=>{
 const raw={step:999,stayed:true,released:true,filed:true},s=m.restore(raw);
 a.deepEqual(s,{step:0,stayed:false,released:false,filed:false});
 a.equal(m.act(s,m.window,"release",null,0).result,"empty");
 a.equal(m.act({step:1},m.floor,"step",0,0).s.step,0);
 a.equal(m.act({step:1},m.floor,"step",1,0).s.step,2);
 a.equal(m.act({step:2},m.home,"hold",null,0).result,"");
 a.equal(m.links(m.home,m.floor,false,s),false);
 a.equal(m.links(m.floor,m.home,false,s),true);
 a.equal(m.links(m.window,m.floor,false,s),true);
 a.equal(m.links(m.store,m.window,false,s),true);
});
