"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/HistoryChoiceOrder");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../js/history-archive-data.js"),"utf8");
const titles=vm.runInNewContext(source+";HISTORY_17.map(v=>v.id)");
test("archive choices have stable permutations without a record-order answer cycle",()=>{
 a.equal(titles.length,25);
 const seen=new Set();
 for(let n=17000;n<18000;n++){
  const positions=Array.from(titles,id=>H.order(n,id,0,3).indexOf(0));
  a.ok(new Set(positions).size===3);
  const steps=positions.slice(1).map((v,i)=>(v-positions[i]+3)%3);
  a.ok(new Set(steps).size>1,"the position does not progress through one cycle");
  seen.add(positions.join(""));
  for(const id of titles)for(let i=0;i<2;i++){
   const v=H.order(n,id,i,5);
   a.deepEqual(v,H.order(n,id,i,5));
   a.deepEqual([...v].sort(),[0,1,2,3,4]);
  }
 }
 a.ok(seen.size>950);
});
