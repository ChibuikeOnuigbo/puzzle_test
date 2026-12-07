"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ReceivingWitnessTape"),V=require("../js/receiving-witness-tape-art");
test("the retro display draws the same doorway and relay state across quality tiers",()=>{
 for(let seed=0;seed<81;seed+=4){
  const e=M.edition(seed),s=M.fresh(),F=Array.from({length:12},(_,i)=>i);
  const feed=e.falseFeed,other=(feed+1)%3;
  const mark=i=>F.find(j=>M.frame(e,i,j).needle);
  s.local[feed]=(mark(feed)+3)%12;s.local[other]=(mark(other)+3)%12;
  a.equal(M.frame(e,feed,s.local[feed]).door,"moved");
  a.equal(M.frame(e,other,s.local[other]).door,"original");
  for(const q of ["low","medium","high"]){
   const f=V.recorded(e,feed,s.local[feed],q),g=V.recorded(e,other,s.local[other],q);
   const bolt=/M115 -77h28v7h-28Z/;
   a.match(f,bolt);a.match(g,bolt);
   const art=V.stage(e,s,[feed,other],q);
   a.ok(art.includes(f)&&art.includes(g));
   a.equal((art.match(/data-tape-monitor=/g)||[]).length,2);
   a.equal(art.includes("art/service-interiors/"),q!=="low");
   a.ok(!art.includes("NaN"));
  }
 }
});
test("a clipped frame stays visually marked while the player winds past it",()=>{
 const e=M.edition(3),s=M.fresh();
 a.equal((V.stage(e,s,[0,1]).match(/data-tape-clipped="0"/g)||[]).length,2);
 const t=0,needle=Array.from({length:12},(_,i)=>i).find(i=>M.frame(e,t,i).needle);
 M.act(e,s,"seek",t,needle);M.act(e,s,"sync",t);
 M.act(e,s,"seek",t,(needle+3)%12);M.act(e,s,"mark",t);
 const before=V.stage(e,s,[0,1]).match(/data-tape-clipped="1">([^<]|<path[^>]*>)*<\/g>/)?.[0];
 a.ok(before);
 M.act(e,s,"seek",t,(needle+4)%12);
 a.equal(V.stage(e,s,[0,1]).match(/data-tape-clipped="1">([^<]|<path[^>]*>)*<\/g>/)?.[0],before);
});
