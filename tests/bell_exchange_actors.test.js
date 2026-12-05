"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/BellExchange"),g=require("../src/engine/BellExchangeActors");
test("true aim and a raised lamp freeze the actor, but looking away and lowering the lamp do not",()=>{
 const s=m.fresh(),e=g.spawn(s);
 a.equal(g.tick(s,e,.025,{lamp:true,yaw:Math.PI/2}).frozen,true);
 a.equal(g.tick(s,e,.025,{lamp:false,yaw:Math.PI/2}).frozen,false);
 a.equal(g.tick(s,e,.025,{lamp:true,yaw:Math.PI}).frozen,false);
});
test("a live actor keeps its exact position, target and active clock in a deleted archive",()=>{
 const s={...m.fresh(),proof:true,spool:true,imprint:m.edition(0).material,seen:false},e=g.spawn(s);
 const existed=g.tick(s,e,.25,{lamp:false});
 a.ok(existed.target);
 s.room="tower";m.press(s,"exchange","wash-archive",0);
 a.equal(s.deleted,e.room);
 const before=g.store(e);
 for(let n=0;n<500;n++)a.equal(g.tick(s,e,.25,{lamp:false}).removed,true);
 a.deepEqual(g.store(e),before);
 const loaded=g.spawn(s,before);
 s.room="bench";m.press(s,"restore",null,0);
 a.equal(g.tick(s,loaded,.025,{paused:true}).held,true);
 a.deepEqual(g.store(loaded),before);
 a.equal(g.tick(s,loaded,.025).held,false);
 a.ok(g.store(loaded).time>before.time);
});
test("a pipe knock holds attention long enough to operate the guarded spindle without waiting",()=>{
 const s={...m.fresh(),room:"bench",covered:true}, e=g.spawn(s);
 a.equal(g.sound(s,e,"dry-archive",0),true);
 for(let i=0;i<44&&e.room!=="dry-archive";i++)g.tick(s,e,.2,{seed:0});
 a.equal(e.room,"dry-archive");
 const start=g.store(e);
 s.room="tower";
 for(let i=0;i<28;i++)a.equal(g.tick(s,e,.25,{seed:0}).rummaging,true);
 a.deepEqual(g.store(e),start);
 s.proof=true;s.spool=true;s.imprint=m.edition(0).material;s.seen=false;
 a.equal(m.press(s,"exchange","dry-archive",0),"swapped");
 const held=s.searchHold;
 for(let i=0;i<72;i++)a.equal(g.tick(s,e,.25,{seed:0}).removed,true);
 a.equal(s.searchHold,held);a.deepEqual(g.store(e),start);
});
