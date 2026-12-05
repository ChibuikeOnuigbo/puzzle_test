"use strict";
const a=require("node:assert/strict"),H=require("../../src/engine/ChimeHall");
const output={scope:"ChimeHall real rule module in visible-sill mode, not browser or playtime",
  tested:0,noPardon:0,falseDoorRecoveries:0,timeoutRecoveries:0,retreatReloads:0};
const opts={visibleSills:true};
function hydrate(door,pardon,r){return H.create(door,pardon,JSON.parse(JSON.stringify(r.snapshot())),opts);}
for(let n=0;n<1000;n++){
 const door=n%3,p=n%4===0?0:(n*17)%101,wrong=(door+1+n%2)%3;
 if(!p)output.noPardon++;
 let r=H.create(door,p,null,opts);
 const seconds=r.clock().remaining;
 for(const mode of ["paused","hidden","help"])r.tick(100,{[mode]:true});
 a.equal(r.clock().remaining,seconds);
 a.equal(r.act("cross",door),"need-tells");
 if(n%7===0){
  a.equal(r.act("tap",wrong),"tap");a.equal(r.act("cross",wrong),"failed");a.equal(r.room(),H.rooms.retry);
  r=H.create(door,r.pardon(),null,opts);output.falseDoorRecoveries++;
 }else if(n%9===0){
  a.equal(r.tick(seconds+1),"failed");a.equal(r.room(),H.rooms.retry);
  r=H.create(door,r.pardon(),null,opts);output.timeoutRecoveries++;
 }
 a.equal(r.act("tap",door),"tap");a.equal(r.snapshot().inspect[door],2);
 r=hydrate(door,r.pardon(),r);
 a.equal(r.act("cross",door),"crossed");
 a.equal(r.act("walk"),"blocked");a.equal(r.act("latch"),"latched");
 r=hydrate(door,r.pardon(),r);output.retreatReloads++;
 a.equal(r.act("walk"),"moved");a.equal(r.act("hide"),"escaped");output.tested++;
}
console.log(JSON.stringify(output,null,2));
