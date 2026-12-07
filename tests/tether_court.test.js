"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/TetherCourt");
test("1,000 plans preserve the occupied room, witness, two balcony controls and a return approach",()=>{
 for(let n=0;n<1000;n++){
  const s=m.fresh(),l=m.layout(n);
  a.ok(m.step(s,"upper"));a.ok(m.inspect(s,"upper"));a.ok(m.take(s,"swivel"));
  a.ok(m.step(s,"cross"));a.ok(m.step(s,"lower"));a.ok(m.inspect(s,"lower"));
  a.ok(m.step(s,"fitting"));a.ok(m.take(s,"jaw"));a.ok(m.assemble(s));
  a.ok(m.step(s,"upper"));
  const wrong=m.bays.find(x=>x!==l.path[0]);
  a.equal(m.change(s,wrong,n),"offset");a.ok(m.restore(s));
  a.equal(m.change(s,wrong,n),"offset");a.ok(m.restore(s));
  a.equal(m.change(s,wrong,n),"jammed");a.equal(m.change(s,l.path[0],n),"unready");
  a.ok(m.cover(s));a.equal(m.change(s,l.path[0],n),"indexed");
  a.ok(m.step(s,"cross"));a.ok(m.step(s,"lower"));a.equal(m.change(s,l.path[1],n),"indexed");
  a.notEqual(s.missing,l.path[0]);a.equal(s.next,2);
  a.ok(m.step(s,"cross"));a.ok(m.step(s,"upper"));a.ok(m.step(s,"dispatch"));a.ok(m.take(s,"witness"));
  a.ok(m.step(s,"upper"));a.ok(m.step(s,l.path[0]));a.ok(m.drop(s,"witness"));a.ok(m.step(s,"upper"));
  a.equal(m.change(s,l.path[0],n),"protected-room");a.notEqual(s.missing,l.path[0]);
  a.ok(m.graph(s).d.reachable("upper",["witness"]).has("stairs"));
  a.ok(m.step(s,l.path[0]));a.ok(m.take(s,"witness"));a.equal(m.graph(s,l.path[0]).result.reason,"protected-room");
 }
});
test("an absent actor resumes its exact room, pose, intent and clock after manual restoration",()=>{
 const s=m.fresh();
 s.room="upper";s.tethers=s.teeth=s.reverseFace=true;s.items.jaw=s.items.swivel="inventory";
 m.tickActor(s,2);const before=JSON.stringify(s.actor);
 a.equal(m.change(s,s.actor.room,0),"offset");
 m.tickActor(s,17);a.equal(JSON.stringify(s.actor),before);
 a.ok(m.restore(s));a.equal(JSON.stringify(s.actor),before);
 a.equal(m.tickActor(s,1,{paused:true}),2);
 a.equal(m.tickActor(s,.4),2.4);
});
test("automatic reconstruction needs 17 active seconds behind cover, and never changes the held actor",()=>{
 const s=m.fresh();s.room="upper";s.tethers=s.teeth=s.reverseFace=true;s.items.jaw=s.items.swivel="inventory";
 m.change(s,s.actor.room,0);
 const serial=JSON.stringify(s.actor);
 a.equal(m.tickHouse(s,18),false);a.equal(s.recoverySeconds,0);
 m.cover(s);
 a.equal(m.tickHouse(s,18,{paused:true}),false);
 a.equal(m.tickHouse(s,18,{inspecting:true}),false);
 a.equal(m.tickHouse(s,18,{active:false}),false);
 a.equal(m.tickHouse(s,16.7),false);a.equal(m.tickHouse(s,.3),true);
 a.equal(s.missing,null);a.equal(JSON.stringify(s.actor),serial);
 a.equal(m.tickHouse(s,1),false);a.equal(s.actor.clock,1);
});
test("a full six-slot inventory can park items on the fixed bench and recover them after assembly",()=>{
 const s=m.fresh();s.ordinaryLoad=6;
 a.ok(m.step(s,"upper"));a.equal(m.take(s,"swivel"),false);
 a.ok(m.step(s,"fitting"));a.ok(m.park(s));a.ok(m.park(s));a.equal(m.park(s),false);
 a.ok(m.take(s,"jaw"));a.ok(m.step(s,"upper"));a.ok(m.take(s,"swivel"));a.ok(m.step(s,"fitting"));
 a.equal(m.unpark(s),false);a.ok(m.assemble(s));
 a.ok(m.unpark(s));a.ok(m.unpark(s));a.equal(s.ordinaryLoad,6);a.deepEqual(s.tray,[]);
 a.equal(m.drop(s,"jaw"),false);a.equal(s.tethers,true);
});
test("the patrol will not cross into an absent room and cover keeps the lower approach usable",()=>{
 const s=m.fresh();s.room="lower";s.fault=1;s.actor.intent="listen-for-tether";
 for(let i=0;i<20&&s.actor.room!=="lower";i++)m.patrol(s,.1);
 a.equal(s.actor.room,"lower");a.equal(m.risk(s),true);
 for(let i=0;i<9;i++)m.patrol(s,.1);
 a.equal(m.risk(s),true,"the watcher remains long enough for an actual retreat");
 a.ok(m.cover(s));a.equal(m.risk(s),false);
 s.missing="stacks";
 for(let i=0;i<100;i++){m.patrol(s,.1);a.notEqual(s.actor.room,"stacks");}
});

test("the normalized saved four-digit code produces the same clue edition",()=>{
 a.deepEqual(m.layout("6202"),m.layout(6202));
 a.notDeepEqual(m.layout("6202"),m.layout("6217"));
});
