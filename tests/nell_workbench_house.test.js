"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/HouseCleanup");
const f=H.liftRag,proof=()=>({film:true,mounted:true,nell:2,marks:7});
const fresh=()=>({room:f.room,playMs:520,flags:{[f.ajar]:true,"nell-passage-v1":proof(),key:"keep"}});
const leave=s=>{H.travel(s,"nellstair");s.room="nellstair";};
test("the rag stays ajar while watched, and returns only after 17 active seconds away",()=>{
 const s=fresh();
 a.ok(H.activeRooms.includes(f.room));a.equal(H.travel(s,f.room),false);
 a.equal(s.flags[f.ajar],true);a.equal(s.flags[f.due],undefined);
 leave(s);a.equal(s.flags[f.due],17520);
 s.playMs=17519;H.travel(s,f.room);a.equal(s.flags[f.ajar],true);a.equal(s.flags[f.due],undefined);
 s.room=f.room;leave(s);s.playMs+=17000;
 H.travel(s,f.room);a.equal(s.flags[f.ajar],false);a.equal(s.flags[f.closed],true);
 a.deepEqual(s.flags["nell-passage-v1"],proof());
 a.equal(s.flags.key,"keep");
});
test("an old save or a folded corner alone never touches the actual puzzle",()=>{
 const s=fresh();delete s.flags[f.ajar];
 leave(s);s.playMs=3e4;a.equal(H.travel(s,f.room),false);
 a.equal(s.flags[f.closed],undefined);
 a.deepEqual(s.flags["nell-passage-v1"],proof());
});
