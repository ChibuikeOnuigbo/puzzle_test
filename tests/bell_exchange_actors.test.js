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

test("the archive keeper uses the native camera height and the physical doorway",()=>{
 const S=require("../src/engine/BellExchangeSpatial"),s={...m.fresh(),room:"wash-archive"},e=g.spawn(s);
 e.position={x:3.20,y:1.16,z:0};
 const sight=(a,b)=>S.see(s,a,b),v={x:2.74,z:0,aspect:1.45};
 const front={lamp:true,yaw:Math.PI/2,position:v,see:sight};
 a.equal(g.tick(s,e,0,front).frozen,true,"a mask is visible above the frame edge at close range");
 s.room="tower";
 a.equal(g.tick(s,e,0,{...front,position:{x:.55,z:0},pitch:-.80}).frozen,false,"looking only at the floor does not hold it");
 e.position={x:2.9,y:1.16,z:1.2};
 const p={x:.55,z:.85,aspect:1.45},yaw=Math.atan2(e.position.x-p.x,e.position.z-p.z);
 a.equal(S.see(s,p,e.position),false);
 a.equal(g.tick(s,e,0,{position:p,yaw,lamp:true,see:sight}).frozen,false,"no freeze through the physical pilaster");
 e.position={x:3.2,y:1.16,z:0};
 a.equal(S.see(s,{x:.55,z:0},e.position),true);
 a.equal(g.tick(s,e,0,{position:{x:.55,z:0,aspect:1.45},yaw:Math.PI/2,lamp:true,see:sight}).frozen,true);
 const offset={yaw:Math.PI/2+.34,lamp:true,see:sight};
 a.equal(g.tick(s,e,0,{...offset,position:{x:.55,z:0,aspect:1.45}}).frozen,true);
 a.equal(g.tick(s,e,0,{...offset,position:{x:.55,z:0,aspect:.45}}).frozen,false,"a narrow camera does not observe a watcher outside its image");
});
test("legacy foot-centred watcher saves restore at the same floor position",()=>{
 const s=m.fresh(),saved={room:"wash-archive",position:{x:3.3,y:0,z:.2},time:4};
 const keeper=g.spawn(s,saved);
 a.equal(keeper.position.x,3.3);a.equal(keeper.position.z,.2);
 a.equal(keeper.time,4);
});
