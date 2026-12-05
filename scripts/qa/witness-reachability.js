"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
const M=require(path.join(process.env.HOUSE17_WITNESS_ROOT||path.join(__dirname,"../.."),"src/engine/WitnessHandoff.js"));
function actions(room,s){
  if(room===M.crossing)return ["test","pane0","pane1",...(s.joined&&!s.sent?["print0","print1"]:[]),
    ...(!s.sent?["send",...M.tracks.map(r=>"fork-"+r),"shoe-0","shoe-1","shoe-2"]:[])];
  if(room===M.shop)return [...(!s.paper?["paper"]:[]),...(s.paper&&s.jaw&&!s.joined?["join"]:[]),...(s.source!==null&&!s.sent?["flip"]:[])];
  if(room===M.refuge)return [...(!s.jaw?["jaw"]:[]),...(s.alarm?["hide"]:[])];
  if(M.tracks.includes(room))return ["sill",...(s.sent===room&&!s.filed?["file"]:[])];
  return [];
}
const counts={editions:32,reachable:0,jammed:0,wrongPrint:0,unreachableFinish:0,unreachableReturn:0};
for(let k=0;k<32;k++){
  const e=M.edition(k),states=[],reverse=[],lookup=new Map(),finish=[],back=[];
  const visit=(room,s,prev)=>{
    const key=room+JSON.stringify(s);
    let at=lookup.get(key);
    if(at===undefined){at=states.length;lookup.set(key,at);states.push({room,s});reverse.push([]);}
    if(prev!==undefined&&prev!==at)reverse[at].push(prev);
  };
  visit(M.home,M.fresh());
  for(let i=0;i<states.length;i++){
    const {room,s}=states[i];
    if(room===M.home)back.push(i);
    if(s.filed)finish.push(i);
    if(s.alarm===3)counts.jammed++;
    if(s.source===e.live)counts.wrongPrint++;
    for(const next of M.graph[room])visit(next,s,i);
    for(const id of actions(room,s)){
      const n={...s};M.act(n,room,id,k);visit(room,n,i);
    }
  }
  function closure(seed){
    const found=new Set(seed),queue=[...found];
    for(let a=0;a<queue.length;a++)for(const p of reverse[queue[a]])
      if(!found.has(p)){found.add(p);queue.push(p);}
    return found.size;
  }
  counts.reachable+=states.length;
  counts.unreachableFinish+=states.length-closure(finish);
  counts.unreachableReturn+=states.length-closure(back);
}
assert.equal(counts.unreachableFinish,0);assert.equal(counts.unreachableReturn,0);
console.log(JSON.stringify({scope:"The Second Crossing: authored local room exits and available native actions, not global soft-lock proof.",...counts},null,2));
