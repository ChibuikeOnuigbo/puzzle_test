"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
const root=process.env.HOUSE17_SOURCE||path.join(__dirname,"../..");
const M=require(path.join(root,"src/engine/NellPassage.js"))(require(path.join(root,"src/engine/HouseDirector.js")));
function visibleActions(room,s,e){
  if(room===M.hub)return s.down?["board",...M.bays.map(b=>"select-"+b),...(s.mounted?["fold"]:[])]:["board",...(s.missing?["restore"]:[])];
  if(room===M.work)return [...(!s.film?["film"]:[]),...(s.film&&s.frame&&!s.mounted?["mount"]:[]),...(s.mounted?["turn"]:[]),...(s.nell===3&&!s.filed?["file"]:[])];
  if(room===M.shelter)return [...(!s.frame?["frame"]:[]),...(s.alarm?["cover"]:[])];
  if(M.bays.includes(room))return room!==e.real?[]:s.nell===0?["speak"]:s.nell===1?["screen"]:s.nell===2?["escort"]:[];
  return [];
}
const totals={editionCount:24,reachable:0,jammed:0,missing:0,unreachableFinish:0,unreachableReturn:0};
for(let k=0;k<24;k++){
  const e=M.edition(k),states=[],previous=[],byKey=new Map();
  function visit(room,s,prev){
    M.observe(s,room);
    const key=room+JSON.stringify(s);let i=byKey.get(key);
    if(i===undefined){i=states.length;byKey.set(key,i);states.push({room,s});previous.push([]);}
    if(prev!==undefined&&prev!==i)previous[i].push(prev);
  }
  visit(M.home,M.fresh());
  const finish=[],safe=[];
  for(let i=0;i<states.length;i++){
    const {room,s}=states[i];
    if(s.filed)finish.push(i);
    if(room===M.home)safe.push(i);
    if(s.alarm===3)totals.jammed++;
    if(s.missing){
      totals.missing++;
      assert.equal(s.missing,e.copy);
      for(const other of [e.real,M.home,M.shelter,M.work])assert.ok(M.linked(M.hub,other,s));
    }
    for(const to of M.plan[room]){
      if(!M.linked(room,to,s))continue;
      if(room===M.hub&&s.down&&to!==M.home&&to!==M.shelter)continue;
      visit(to,structuredClone(s),i);
    }
    for(const id of visibleActions(room,s,e)){
      const next=structuredClone(s);M.act(next,room,id,k);visit(room,next,i);
    }
    if(s.missing&&room!==M.hub&&room!==M.home){
      const next=structuredClone(s);M.tick(next,room,17,true);visit(room,next,i);
    }
  }
  function closure(seed){
    const found=new Set(seed),queue=[...found];
    for(let i=0;i<queue.length;i++)
      for(const p of previous[queue[i]])if(!found.has(p)){found.add(p);queue.push(p);}
    return found.size;
  }
  totals.reachable+=states.length;
  totals.unreachableFinish+=states.length-closure(finish);
  totals.unreachableReturn+=states.length-closure(safe);
}
assert.equal(totals.unreachableFinish,0);assert.equal(totals.unreachableReturn,0);
process.stdout.write(JSON.stringify({scope:"Returned Hem finite authored UI actions, full off-landing restoration as one abstract edge; not global soft-lock proof",...totals},null,2)+"\n");
