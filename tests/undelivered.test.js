"use strict";
const {readFileSync}=require("node:fs"), vm=require("node:vm");
const a=require("node:assert/strict"), test=require("node:test");
const M=vm.runInNewContext(readFileSync("js/undelivered.js","utf8")+"\nUndelivered;");
const take=(s,seed)=>M.step(s,seed,"hallway","receive");
const send=(s,seed)=>M.step(s,seed,"porch","send");
test("both wall views agree; exactly one physical configuration catches each letter",()=>{
 for(let seed=3600;seed<3604;seed++){
   const {mouth,cross}=M.plan(seed);
   a.equal(M.outlet(seed,cross),(1-mouth)^cross);
   for(const turn of [0,1])for(const tray of [0,1,null]){
     const hit=turn===cross&&tray===M.outlet(seed,cross);
     const s=send({turn,tray},seed);
     a.equal(s.paper,hit?"caught":"rejected");
     a.equal(take(s,seed).paper,hit?"read":"outside");
     a.equal(send(s,seed).paper,s.paper);
     a.equal(M.step(s,seed,"hallway","tray").tray,tray);
   }
   a.equal(send(undefined,seed).paper,"rejected");
 }
});
test("wrong-room interactions and malformed saves cannot bypass controls or lose a letter",()=>{
 const s=M.normalize({tray: -1, turn: 12, paper:"lost"});
 a.equal(s.tray,null);a.equal(s.turn,0); a.equal(s.paper,"outside");
 for(const [room,verb] of [["porch","turn"],["porch","receive"],["hallway","send"],["kitchen","tray"]]){
   a.equal(JSON.stringify(M.step(s,3600,room,verb)),JSON.stringify(s));
 }
 const c=M.step({paper:"rejected",turn:1,tray:1},3600,"hallway","receive");
 a.equal(c.paper,"outside");a.equal(c.turn,1);a.equal(c.tray,1);
 a.equal(take({paper:"read"},3600).paper,"read");
});
