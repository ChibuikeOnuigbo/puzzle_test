"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/UnfiredPlate");
const conditions=()=>M.feet.flatMap((_,plate)=>[0,1,2,3].flatMap(turn=>M.wedges.map((_,wedge)=>({plate,turn,wedge}))));
test("twelve service presses require the two independent imprints and the separate level",()=>{
 const set=conditions(),unique=new Set;
 a.equal(M.editions.length,12);
 for(const e of M.editions){
   const good=set.filter(s=>M.fit(e,s).ready);
   a.equal(good.length,1);
   unique.add(JSON.stringify(good[0]));
   for(const i of [0,1])a.ok(set.filter(s=>M.fit(e,s).level&&M.fit(e,s).legs[i]).length>1);
   a.ok(set.filter(s=>M.fit(e,s).legs.every(Boolean)).length>1);
 }
 a.equal(unique.size,12);
 for(const r of [M.home,M.rack,M.press]){
   a.equal(M.linked(M.bay,r),true);
   a.equal(M.linked(r,M.bay),true);
 }
});
test("wrong setup, saved partial settings and corrupted file flags do not unlock the print in 1000 samples",()=>{
 for(let i=0;i<1000;i++){
   const e=M.edition(i),a1=conditions().find(s=>M.fit(e,s).ready),bad=conditions().find(s=>M.fit(e,s).level&&!M.fit(e,s).legs.every(Boolean));
   const s=M.init(e,{});
   a.equal(M.act(e,s,M.press,"take-print"),null);
   a.equal(M.act(e,s,M.press,"press"),"empty");
   a.equal(M.act(e,s,M.rack,"take",bad.plate),"take");
   for(let j=0;j<bad.turn;j++)M.act(e,s,M.press,"turn",1);
   M.act(e,s,M.press,"wedge",bad.wedge);
   a.equal(M.act(e,s,M.press,"press"),"feet");
   a.equal(M.init(e,{...s,pressed:true,filed:true}).filed,false);
   const continued=M.init(e,s);
   a.equal(continued.plate,bad.plate);a.equal(continued.turn,bad.turn);a.equal(continued.wedge,bad.wedge);
   if(continued.plate!==a1.plate)M.act(e,continued,M.rack,"take",a1.plate);
   while(continued.turn!==a1.turn)M.act(e,continued,M.press,"turn",1);
   M.act(e,continued,M.press,"wedge",(a1.wedge+1)%3);
   a.equal(M.act(e,continued,M.press,"press"),"tilt");
   a.equal(M.act(e,continued,M.press,"take-print"),null);
   M.act(e,continued,M.press,"wedge",a1.wedge);
   a.equal(M.act(e,continued,M.press,"press"),"press");
   a.equal(M.init(e,continued).pressed,true);
   a.equal(M.act(e,continued,M.press,"take-print"),"filed");
   a.equal(M.init(e,continued).filed,true);
   a.equal(M.act(e,continued,M.rack,"take",(a1.plate+1)%3),null);
 }
});
