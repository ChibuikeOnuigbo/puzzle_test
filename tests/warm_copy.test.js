"use strict";
const a=require("node:assert/strict"),test=require("node:test");
const M=require("../src/engine/WarmCopy");
const {home,hall,yard,room,niche}=M;
test("two independent approaches and both false routes leave the threshold traversable only when air clears",()=>{
 for(let seed=0;seed<1024;seed++){
   let s=M.normalize();
   a.equal(M.draft(s,seed).cleared,false);
   a.equal(M.linked(room,niche,true,s,seed),false);
   s=M.step(s,seed,yard,"intake");
   a.equal(M.draft(s,seed).preferred,"yard");
   a.equal(M.linked(room,niche,true,s,seed),true);
   a.equal(M.step(s,seed,niche,"witness").witness,"yard");
   s=M.step(M.step(s,seed,yard,"intake"),seed,yard,"intake");
   s=M.step(s,seed,room,"relief");
   a.equal(M.draft(s,seed).backwash,true);
   a.equal(M.linked(room,niche,true,s,seed),false);
   for(let clicks=0;s.screen!==M.arrangement(seed)&&clicks<3;clicks++)s=M.step(s,seed,room,"screen");
   a.equal(M.draft(s,seed).preferred,"inside");
   a.equal(M.step(s,seed,niche,"witness").witness,"inside");
 }
});
test("failed manipulations never block exits, alter a captured witness, or act at a distance",()=>{
 const s=M.normalize({intake:"X",screen:"void",relief:1,witness:"invalid"});
 a.deepEqual(s,{intake:"shut",screen:"middle",relief:false,witness:null});
 for(const [aID,bID] of [[home,hall],[hall,room],[hall,yard],[yard,room]]){
   a.equal(M.linked(aID,bID,true,s,0),true);
   a.equal(M.linked(bID,aID,true,s,0),true);
   a.equal(M.linked(aID,bID,false,s,0),false);
 }
 a.equal(M.linked(niche,room,true,s,0),true);
 a.deepEqual(M.step(s,0,hall,"intake"),s);
 a.deepEqual(M.step(s,0,home,"relief"),s);
 a.equal(M.step(s,0,niche,"witness").witness,null);
 a.equal(M.step({...s,witness:"yard"},1,niche,"witness").witness,"yard");
});
