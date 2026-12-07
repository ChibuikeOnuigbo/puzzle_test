"use strict";
const assert=require("node:assert/strict");
const M=require(process.env.HOUSE17_RELIEF_MODEL||"../../src/engine/ReliefClerk");
const detours={
  reliefentry:["meet","letter"],reliefstock:["cloth","clips"],reliefrub:["rub"],
  reliefwalk:["assemble","observe","mount-0","mount-1","mount-2","signal"],
  reliefshelter:["hide"],reliefexit:["file"]
};
function proof(seed,hasLetter){
  const seen=new Map(),work=[];
  function add(r,s){
    const key=JSON.stringify([r,s]);if(seen.has(key))return seen.get(key);
    const i=work.length;work.push({r,s,back:[]});seen.set(key,i);return i;
  }
  add("linenroom",M.fresh());
  let jams=0;
  for(let i=0;i<work.length;i++){
    const {r,s}=work[i];
    if(s.alarm===3)jams++;
    for(const j of M.plan[r])if(M.linked(r,j,s))work[add(j,s)].back.push(i);
    for(const action of detours[r]||[]){
      const b={...s};M.act(b,r,action,seed,hasLetter);
      const j=add(r,b);if(i!==j)work[j].back.push(i);
    }
  }
  function reachable(goal){
    const steps=work.flatMap(({r,s},i)=>r==="linenroom"&&goal(s)?[i]:[]);
    const marked=new Set(steps);
    for(let i=0;i<steps.length;i++)for(const last of work[steps[i]].back){
      if(marked.has(last))continue;
      marked.add(last);steps.push(last);
    }
    return marked.size;
  }
  assert.equal(reachable(()=>true),work.length,"unreachable safe return");
  assert.equal(reachable(s=>s.rescued),work.length,"unreachable safe complete");
  return [work.length,jams];
}
const editions=new Map();
for(let i=0;i<1000;i++){
  const k=JSON.stringify(M.edition(i));
  if(!editions.has(k))editions.set(k,i);
}
assert.equal(editions.size,96);
let states=0,jammed=0;
for(const seed of editions.values())for(const letter of [false,true]){
  const [n,j]=proof(seed,letter);states+=n;jammed+=j;
}
console.log(JSON.stringify({scope:"Relief Clerk finite rule model",editions:editions.size,letterStates:2,reachableStates:states,jammedStates:jammed,haveExit:states,canCompleteAndExit:states}));
