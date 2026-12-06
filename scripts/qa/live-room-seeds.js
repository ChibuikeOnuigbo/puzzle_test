"use strict";
const a=require("node:assert/strict");
const T=require("../../src/engine/TetherCourt");
const A=require("../../src/engine/ApertureWard");
const C=require("../../src/engine/AbsentCaller");
const P=require("../../src/engine/PrintmakerSurvey");
const {run:shelf}=require("./under-shelf-seeds");
const {audit:chime}=require("./service-chime-seeds");
const num=(i,m,offset=17)=>((Math.imul(i+offset,1664525)+1013904223)>>>0)%m;
const pass=(model,s,...states)=>states.forEach(r=>a.equal(model.step(s,r),true));
function tether(edition,tally,n){
 const s=T.fresh(),d=T.layout(edition);
 if(num(n,3)===0){
  s.ordinaryLoad=6;pass(T,s,"upper");a.equal(T.take(s,"swivel"),false);pass(T,s,"fitting");
  a.equal(T.park(s),true);a.equal(T.park(s),true);pass(T,s,"upper");tally.fullBags++;
 }else pass(T,s,"upper");
 a.equal(T.inspect(s,"upper"),true);a.equal(T.take(s,"swivel"),true);
 pass(T,s,"cross","lower");a.equal(T.inspect(s,"lower"),true);
 pass(T,s,"fitting");a.equal(T.take(s,"jaw"),true);a.equal(T.assemble(s),true);pass(T,s,"upper");
 if(s.tray.length){pass(T,s,"fitting");a.equal(T.unpark(s),true);a.equal(T.unpark(s),true);pass(T,s,"upper");}
 if(num(n,4)===0){
  const wrong=T.bays.find(b=>b!==d.path[0]);a.equal(T.change(s,wrong,edition),"offset");
  a.equal(T.restore(s),true);a.equal(T.change(s,wrong,edition),"offset");a.equal(T.restore(s),true);
  a.equal(T.change(s,wrong,edition),"jammed");a.equal(T.cover(s),true);tally.recoveredJams++;
 }
 s.actor.room=d.path[0];s.actor.clock=num(n,90);
 const before=JSON.stringify(s.actor);
 a.equal(T.change(s,d.path[0],edition),"indexed");
 T.tickActor(s,10);a.equal(JSON.stringify(s.actor),before);
 if(num(n,2)===0){
  a.equal(T.cover(s),true);
  a.equal(T.tickHouse(s,20,{paused:true}),false);a.equal(T.tickHouse(s,20,{inspecting:true}),false);
  a.equal(T.tickHouse(s,16.8),false);a.equal(T.tickHouse(s,.22),true);
  a.equal(JSON.stringify(s.actor),before);tally.coverRestores++;
 }
 pass(T,s,"cross","lower");a.equal(T.change(s,d.path[1],edition),"indexed");
 pass(T,s,"cross","upper","dispatch");
 if(s.ordinaryLoad===6){
  a.equal(T.take(s,"witness"),false);
  pass(T,s,"upper","fitting");a.equal(T.park(s),true);pass(T,s,"upper","dispatch");
  tally.fullProofRecoveries++;
 }
 a.equal(T.take(s,"witness"),true);
 pass(T,s,"upper",d.path[0]);a.equal(T.drop(s,"witness"),true);pass(T,s,"upper");
 a.equal(T.change(s,d.path[0],edition),"protected-room");tally.droppedItemVetoes++;
 pass(T,s,d.path[0]);a.equal(T.take(s,"witness"),true);
 a.ok(T.graph(s).d.reachable(s.room,["witness"]).has("stairs"));
 pass(T,s,"upper","cross","stairs");
}
function aperture(edition,tally,n){
 let s=A.fresh();
 const go=r=>{a.equal(A.linked(s,r),true);s.room=r;};
 const doIt=(k,v)=>A.act(s,k,v,edition);
 if(num(n,2)===0){
  go("store");a.equal(doIt("wedge"),"take");go("landing");go("inspection");a.equal(doIt("card"),"card");
  go("landingwell");a.equal(doIt("shoe"),"take");a.equal(doIt("carrier"),"carrier");go("gantry");
 }else{
  go("inspection");a.equal(doIt("card"),"card");go("landingwell");
  a.equal(doIt("shoe"),"take");a.equal(doIt("carrier"),"carrier");go("inspection");go("landing");go("store");a.equal(doIt("wedge"),"take");go("landing");go("gantry");tally.reversedParts++;
 }
 a.equal(doIt("join"),"join");
 if(num(n,3)===0){
  for(let i=0;i<3;i++)a.equal(doIt("pin",{i,cell:[i,0]}),"set");
  for(const want of ["wrong","wrong","heat"])a.equal(doIt("expose"),want);
  s=JSON.parse(JSON.stringify(s));a.equal(A.linked(s,"recess"),false);
  go("landingwell");a.equal(doIt("rest"),"cooled");go("gantry");
  for(let i=0;i<3;i++)a.equal(doIt("lift",i),"set");
  tally.hotReloads++;
 }
 A.diagram(edition).shadow.forEach((cell,i)=>a.equal(doIt("pin",{i,cell}),"set"));
 a.equal(doIt("expose"),"opened");go("recess");go("record");a.equal(doIt("file"),"filed");
 for(const r of ["recess","gantry","landing","home"])go(r);
}
function caller(edition,tally,n){
 let s=C.fresh();const go=(...r)=>r.forEach(x=>a.equal(C.travel(s,x),"travel"));
 const d=C.edition(edition);
 if(num(n,4)===0){s.pardon=0;tally.zeroStarts++;}
 go("office");a.equal(C.take(s,"reed"),true);a.equal(C.observe(s,"foil"),true);
 go("stair","vent","booth");a.equal(C.take(s,"lug"),true);a.equal(C.observe(s,"thread"),true);
 a.equal(C.join(s),true);
 if(num(n,3)===0){
  const wrong=C.bands.find(x=>x!==d.band);a.equal(C.listen(s,wrong,edition),"wrong");
  for(let i=0;i<60&&s.room!=="vent";i++)C.tick(s,.1);
  a.equal(s.room,"vent");a.equal(C.quiet(s),true);go("booth");tally.retreated++;
 }
 a.equal(C.listen(s,d.band,edition),"ring");go("vent");a.equal(C.quiet(s),true);
 for(let i=0;i<55&&s.actor.at!=="echo";i++)C.tick(s,.1);
 a.equal(s.actor.at,"echo");a.equal(C.hold(s),true);
 s=JSON.parse(JSON.stringify(s));const before=JSON.stringify(s.actor);
 for(let i=0;i<8;i++)C.tick(s,.1);
 a.equal(JSON.stringify(s.actor),before);tally.heldReloads++;
 go("booth","switch");a.equal(C.seal(s),true);go("sump");a.equal(C.take(s,"log"),true);
 go("switch","booth","vent");a.equal(C.quiet(s),true);a.equal(C.restore(s),true);
 go("booth","switch","echo");a.equal(C.drop(s,"log"),true);go("switch","booth","vent");a.equal(C.quiet(s),true);
 a.equal(C.hold(s),false);tally.logVetoes++;
 go("booth","switch","echo");a.equal(C.take(s,"log"),true);go("switch","sump");a.equal(C.record(s),true);
 go("switch","booth","vent","stair");
}
function printmaker(edition,tally,n){
 let s=P.fresh();const d=P.design(edition);
 const go=(...rooms)=>rooms.forEach(r=>a.equal(P.travel(s,r),true));
 if(num(n,2)===0){
  go("ledger");a.equal(P.look(s,"pin"),true);
  go("plate");a.equal(P.look(s,"drain"),true);a.equal(P.take(s,"linen"),true);
  go("gantry","atelier");a.equal(P.take(s,"roller"),true);
 }else{
  go("atelier");a.equal(P.take(s,"roller"),true);
  go("gantry","plate");a.equal(P.look(s,"drain"),true);a.equal(P.take(s,"linen"),true);
  go("ledger");a.equal(P.look(s,"pin"),true);go("stair","atelier");tally.reversedEvidence++;
 }
 a.equal(P.join(s),true);go("gantry");
 if(num(n,3)===0){
  const wrong=P.bays.find(b=>b!==d.upper);
  for(const outcome of ["miss","miss","clamped"])a.equal(P.align(s,wrong,edition,true),outcome);
  s=JSON.parse(JSON.stringify(s));a.equal(P.align(s,d.upper,edition,true),"unready");
  go("atelier");a.equal(P.unjam(s),true);go("gantry");tally.heldReloads++;
 }
 for(const [bank,bay] of [["gantry",d.upper],["plate",d.lower]]){
  a.equal(s.room,bank);a.equal(P.align(s,bay,edition,true),"aligned");
  go(bay);a.equal(P.imprint(s,edition),true);
  a.ok(P.graph(s).d.reachable(s.room,[]).has("stair"));
  if(bay!=="hold")go("hold");
  go("gantry","plate");
 }
 go("archive");a.equal(P.take(s,"record"),true);go("plate");
 const remote=s.records.find(b=>b!=="hold"),alternate=s.records.find(b=>b!==remote);
 a.equal(P.reprint(s,remote),"restored");go(remote);
 a.equal(P.drop(s,"record"),true);go("hold","gantry","plate");
 if(num(n,2)===0){s=JSON.parse(JSON.stringify(s));tally.originalReloads++;}
 a.equal(P.reprint(s,alternate),"protect-record");
 a.equal(s.visible,remote);tally.droppedOriginalVetoes++;
 go(remote);a.equal(P.take(s,"record"),true);go("plate","archive");a.equal(P.seal(s),true);
 go("plate","ledger","stair");
}
function audit({seeds=1000,seedStart=0}={}){
 a.ok(Number.isSafeInteger(seeds)&&seeds>0&&seeds<=100000);
 a.ok(Number.isSafeInteger(seedStart)&&seedStart>=0&&seedStart+seeds<=Number.MAX_SAFE_INTEGER);
 const result=[chime({seeds,seedStart})];
 for(const [name,fn,extra] of [
  ["TetherCourt",tether,{fullBags:0,fullProofRecoveries:0,recoveredJams:0,coverRestores:0,droppedItemVetoes:0}],
  ["ApertureWard",aperture,{reversedParts:0,hotReloads:0}],
  ["AbsentCaller",caller,{zeroStarts:0,retreated:0,heldReloads:0,logVetoes:0}],
  ["PrintmakerSurvey",printmaker,{reversedEvidence:0,heldReloads:0,originalReloads:0,droppedOriginalVetoes:0}],
  ["UnderShelf",shelf,{statesChecked:0,attempts:0,flinches:0,reloads:0,ordinaryReturns:0}],
 ]){
  const scope={scope:"Rules exercised via the actual "+name+" module",implementation:"src/engine/"+name+".js",
   seeds,seedStart,passed:0,failed:0,browserTrials:0,humanTrials:0,...extra};
  for(let i=seedStart;i<seedStart+seeds;i++){
   try{fn(num(i,10000),scope,i);scope.passed++;}
   catch(e){scope.failed++;if(!scope.firstFailure)scope.firstFailure={seed:i,message:e.message};}
  }
  result.push(scope);
 }
 return result;
}
if(require.main===module){
 try{
  const flags=Object.fromEntries(process.argv.slice(2).map(x=>x.split("=",2)));
  const result=audit({seeds:Number(flags.seeds||1000),seedStart:Number(flags.seedStart||0)});
  console.log(JSON.stringify(result,null,2));process.exitCode=result.some(r=>r.failed)?1:0;
 }catch(e){console.error(e.message);process.exitCode=2;}
}
module.exports={audit};
