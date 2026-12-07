"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/BellExchange");
test("a keeper in a removed room cannot hear or move, then resumes where it was held",()=>{
 for(let n=0;n<1000;n++){
  const s=m.fresh(),d=(key,value)=>m.press(s,key,value,n),clue=m.edition(n),fake=clue.proofRoom==="wash-archive"?"dry-archive":"wash-archive";
  a.ok(m.route(s,"stairs",n));
  d("mark","left");d("mark","right");d("step","bench");d("part","chain");d("part","wax");d("splice");
  d("stamp",clue.material);d("cover");a.equal(d("lure",fake),"moved");
  const memory=s.target;
  d("step","tower");
  a.equal(d("exchange",fake),"observed");
  d("look",false);a.equal(d("exchange",clue.proofRoom),"protected-room");
  s.heldItem=fake;a.equal(d("exchange",fake),"protected-room");s.heldItem="inventory";
  a.equal(d("exchange",fake),"swapped");
  a.equal(m.director({...s,room:fake},n),null);
  a.equal(d("step",fake),"closed");a.equal(m.keeper(s,"tower",n),"dormant");a.equal(s.target,memory);
  d("step",clue.proofRoom);a.equal(d("proof"),"filed");d("step","tower");
  a.equal(m.tick(s,17),false,"same hall is not away");
  d("step","bench");a.equal(m.tick(s,18,{paused:true}),false);a.equal(m.tick(s,18,{inspecting:true}),false);
  a.equal(m.tick(s,16.8),false);a.equal(m.tick(s,.2),true);
  a.equal(s.deleted,null);a.equal(s.guard,fake);a.equal(s.target,memory);
  a.equal(m.keeper(s,"tower",n),"moved");a.ok(s.proof);
  d("step","tower");a.ok(m.route(s,"stairs",n));
 }
});
test("backtrack to the guarded release after three bad impressions with the current save intact",()=>{
 const n=48,s={...m.fresh(),spool:true,imprint:"not-matching"};
 m.press(s,"look",false,n);
 for(let i=0;i<3;i++)a.equal(m.press(s,"exchange","dry-archive",n),"mismatch");
 a.equal(m.press(s,"exchange","dry-archive",n),"braced");
 const loaded=JSON.parse(JSON.stringify(s));
 a.equal(m.press(loaded,"step","bench",n),"arrived");
 a.equal(m.press(loaded,"restore",null,n),"cleared");
 a.equal(loaded.lostStrike,0);a.ok(loaded.spool);
});
test("the reset spool remains useful after proof and switching sides restores a stowed keeper",()=>{
 for(const n of [0,1,3,4,9,31,372]){
  const s=m.fresh(),clue=m.edition(n),wrong=clue.proofRoom==="wash-archive"?"dry-archive":"wash-archive";
  Object.assign(s,{spool:true,chain:true,wax:true,imprint:clue.material,proof:true,guard:wrong,target:"bench",seen:false});
  a.equal(m.press(s,"exchange",wrong,n),"swapped");
  const reloaded=JSON.parse(JSON.stringify(s));
  a.equal(m.keeper(reloaded,"tower",n),"dormant");
  a.equal(m.press(reloaded,"exchange",clue.proofRoom,n),"swapped");
  a.equal(reloaded.guard,wrong);a.equal(reloaded.target,"bench");
  a.equal(m.keeper(reloaded,"tower",n),"moved");
  a.equal(m.press(reloaded,"step",wrong,n),"arrived");
  a.equal(m.press(reloaded,"step","tower",n),"arrived");
  a.equal(m.press(reloaded,"step","stairs",n),"arrived");
 }
});

test("swapping a filed archive keeps a real route to the rain gallery",()=>{
 for(let n=0;n<1000;n++){
  const original=m.edition(n).proofRoom,copy=original==="wash-archive"?"dry-archive":"wash-archive";
  const s={...m.fresh(),spool:true,imprint:m.edition(n).material,seen:false};
  a.equal(m.rainDoor(s,n),null);
  a.equal(m.press(s,"exchange",original,n),"protected-room");
  s.proof=true;
  a.equal(m.press(s,"exchange",copy,n),"swapped");a.equal(m.rainDoor(s,n),original);
  a.equal(m.press(s,"exchange",original,n),"swapped");a.equal(m.rainDoor(s,n),"stairs");
  a.equal(m.route(s,"stairs",n),true);
  a.equal(m.rainDoor(JSON.parse(JSON.stringify(s)),n),"stairs");
  a.equal(m.press(s,"step","bench",n),"arrived");a.equal(m.press(s,"restore",null,n),"returned");
  a.equal(m.rainDoor(s,n),original);
 }
});
