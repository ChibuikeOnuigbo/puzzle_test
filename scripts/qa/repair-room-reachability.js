"use strict";
const assert=require("node:assert/strict");
const M=require(process.env.HOUSE17_REPAIR_MODEL||"../../src/engine/RepairRoom");
const rooms=["repairbench","repairwall","repairrack","repairscreen","repairletter",M.home];
const actions={repairrack:["left","right","jaw"],repairbench:["fit","a","b","pad","press"],repairwall:["imprint","lip"],repairscreen:["cover"],repairletter:["file"]};
function prove(seed){
  let jammed=0;
  const records=[],byKey=new Map();
  function add(r,s){
    const key=JSON.stringify([r,s]);
    if(byKey.has(key))return byKey.get(key);
    const i=records.length;
    records.push({r,s,back:[]});byKey.set(key,i);
    return i;
  }
  add(M.home,M.fresh());
  for(let i=0;i<records.length;i++){
    const {r,s}=records[i];
    if(s.strikes===3)jammed++;
    for(const to of rooms)if(M.linked(r,to,s))records[add(to,s)].back.push(i);
    for(const action of actions[r]||[]){
      const next={...s};
      M.act(next,r,action,seed);
      const node=add(r,next);
      if(node!==i)records[node].back.push(i);
    }
  }
  function reachableBack(label,target){
    const candidates=records.flatMap((node,i)=>target(node)?[i]:[]);
    const seen=new Set(candidates);
    for(let i=0;i<candidates.length;i++){
      for(const prev of records[candidates[i]].back){
        if(!seen.has(prev)){seen.add(prev);candidates.push(prev);}
      }
    }
    assert.equal(seen.size,records.length,label+" state lost; edition "+seed);
  }
  reachableBack("return",({r})=>r===M.home);
  reachableBack("letter and return",({r,s})=>r===M.home&&s.filed);
  return {states:records.length,jammed};
}
const editions=new Map();
for(let i=0;i<512;i++){
  const seed="code"+i,k=JSON.stringify(M.edition(seed));
  if(!editions.has(k))editions.set(k,seed);
}
assert.equal(editions.size,16);
let states=0,jammed=0;
for(const seed of editions.values()){
  const model=prove(seed);states+=model.states;jammed+=model.jammed;
}
console.log(JSON.stringify({scope:"Repair Room model only",editions:editions.size,reachableStates:states,jammedStates:jammed,haveExit:states,canFileAndExit:states}));
