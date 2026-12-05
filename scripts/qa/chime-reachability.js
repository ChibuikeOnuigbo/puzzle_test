"use strict";
const path=require("node:path"),assert=require("node:assert/strict");
const M=require(path.join(process.env.HOUSE17_SOURCE||path.join(__dirname,"../.."),"src/engine/ChimeHall.js"));
const result={variants:0,reachable:0,retry:0,cover:0,unreachableFinish:0,unreachableFoyer:0};
const acts=(status,closed)=>{
 if(status==="escape")return [0,1,2].flatMap(i=>["sill","tap","cross"].map(id=>[id,i]));
 if(status==="landing")return closed?[["walk"]]:[["latch"]];
 if(status==="cover")return [["hide"]];
 return [];
};
for(const initial of [0,24,25,100])for(let first=0;first<3;first++){
 result.variants++;
 const states=[],reverse=[],index=new Map(),finish=[],foyer=[];
 function visit(s,prev){
  const key=JSON.stringify(s);
  let i=index.get(key);
  if(i===undefined){i=states.length;states.push(s);index.set(key,i);reverse.push([]);}
  if(prev!==undefined&&i!==prev)reverse[i].push(prev);
 }
 visit({area:"foyer",pardon:initial,correct:first,s:null});
 for(let i=0;i<states.length;i++){
  const n=states[i];
  if(n.area==="done"){finish.push(i);foyer.push(i);continue;}
  if(n.area==="foyer"){
   foyer.push(i);
   const e=M.create(n.correct,n.pardon,n.s);
   visit({...n,area:e.status(),s:e.snapshot()},i);continue;
  }
  if(n.area==="retry"){
   result.retry++;
   visit({area:"foyer",pardon:n.pardon,correct:(n.correct+1)%3,s:null},i);continue;
  }
  if(n.area==="cover")result.cover++;
  if(n.area==="escape")visit({...n,area:"foyer"},i);
  const store=e=>visit({area:e.status()==="escaped"?"done":e.status(),pardon:e.pardon(),correct:n.correct,s:e.snapshot()},i);
  for(const [id,which] of acts(n.area,n.s.timer.closed)){
   const e=M.create(n.correct,n.pardon,n.s);e.act(id,which);store(e);
  }
  for(const elapsed of [15,91]){
   const e=M.create(n.correct,n.pardon,n.s);e.tick(elapsed);store(e);
   const held=M.create(n.correct,n.pardon,n.s);held.tick(elapsed,{help:true});
   assert.deepEqual(held.snapshot(),n.s);
  }
 }
 function closure(seed){
  const found=new Set(seed),queue=[...found];
  for(let i=0;i<queue.length;i++)for(const p of reverse[queue[i]])if(!found.has(p)){found.add(p);queue.push(p);}
  return found.size;
 }
 result.reachable+=states.length;
 result.unreachableFinish+=states.length-closure(finish);
 result.unreachableFoyer+=states.length-closure(foyer);
}
assert.equal(result.unreachableFinish,0);assert.equal(result.unreachableFoyer,0);
console.log(JSON.stringify({scope:"Physical Service Chime rule adapter, 15-second elapsed slices, a 91-second timeout edge and fixed tether restart. Not browser-duration or whole-campaign proof.",...result},null,2));
