"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const M=require("../src/engine/HouseCleanup");
test("the house sweeps only unobserved scenery after a full interval of active time",()=>{
 for(const room of M.rooms){
  const s={room,flags:{key:true},playMs:5000};
  const go=to=>{M.travel(s,to);s.room=to;};
  go(room);assert.ok(!M.clean(room,s.flags));
  go("hallway"); s.playMs+=16999;go(room);assert.ok(!M.clean(room,s.flags));
  go("hallway"); s.playMs+=17000;go(room);assert.ok(M.clean(room,s.flags));
  go("porch");go(room);assert.ok(M.clean(room,s.flags));
  assert.equal(s.flags.key,true);
 }
});
test("a malformed saved clock cannot change unrelated scenery",()=>{
 const s={room:"kitchen",flags:{[M.key]:{kitchen:"wiped",reelbay:"wiped"}},playMs:null};
 assert.equal(M.travel(s,"reelbooth"),false);
 assert.equal(M.clean("kitchen",s.flags),false);
});
