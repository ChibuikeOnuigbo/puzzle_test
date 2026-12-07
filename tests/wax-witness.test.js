"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),D=require("../src/engine/WaxWitness");
test("the brass feed and twin needle admit one clean cut and one false trace position",()=>{
 const tapes=new Set(),settles=new Set();
 for(let seed=0;seed<1536;seed++){
  const e=D.edition(seed);
  for(const [x,t] of e.pattern.entries())a.equal(e.copy[x]===t,x!==e.added);
  let clean=0;
  for(let feed=0;feed<3;feed++)for(let tip=0;tip<2;tip++){
   const s=D.safe({seated:true,feed,tip},true),r=D.use(s,e,"play",null,true);
   if(r==="clean"){clean++;a.equal(Solve(s,e),e.added);}
   else a.equal(s.heard,false);
  }
  a.equal(clean,1);tapes.add(e.pattern.join("")+"/"+e.copy.join(""));settles.add(e.feed+"/"+e.tip);
 }
 a.equal(settles.size,6);a.ok(tapes.size>=35);
 function Solve(s,e){
  let found=-1;
  for(let i=0;i<D.N;i++)if(D.use({...s},e,"cut",i,true)==="kept"){
   a.equal(found,-1);found=i;
  }
  return found;
 }
});
test("a rough pass does not hurt the wax and the chamber never asks for a key or a clue",()=>{
 const e=D.edition("Mara"),s=D.safe({seated:true,heard:true,finished:true},false);
 a.equal(s.heard,false);a.equal(s.finished,false);a.equal(D.use(s,e,"play",null,false),"absent");
 a.equal(D.link(D.room,D.parent,false),true);
 a.equal(D.link(D.parent,D.room,true),true);
 a.equal(D.use(s,e,"thread",null,true),"seat");
 a.equal(D.use(s,e,"gear",(e.feed+1)%3,true),"gear");a.equal(D.use(s,e,"play",null,true),"walks");
 a.equal(s.seated,true);a.equal(D.use(s,e,"gear",e.feed,true),"gear");
 if(s.tip===e.tip)D.use(s,e,"tip",null,true);
 a.equal(D.use(s,e,"play",null,true),"brush");
 a.equal(D.use(s,e,"tip",null,true),"tip");a.equal(D.use(s,e,"play",null,true),"clean");
 a.equal(D.use(s,e,"cut",(e.added+1)%D.N,true),"real");
 a.equal(D.use(s,e,"cut",e.added,true),"kept");
 a.deepEqual(D.safe(s,true),s);
});
