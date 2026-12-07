"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/EchoJoint");
test("only the actual source rooms can register their visible clues",()=>{
 for(let seed=0;seed<999;seed++){
  const e=M.plate(seed),s=M.fresh();
  a.equal(M.ack(s),false);
  a.ok(M.go(s,"rubbing"));a.ok(M.ack(s));a.equal(s.rubbed,true);a.equal(s.lip,false);
  a.equal(M.ack(s),false);M.press(s,"coupler",0,seed);
  a.ok(M.go(s,"bench"));a.ok(M.go(s,"service"));a.ok(M.ack(s));a.equal(s.lip,true);
  M.press(s,"spacer",0,seed);a.ok(M.go(s,"bench"));a.equal(M.press(s,"join",0,seed),"joined");
  a.ok(M.go(s,"adjuster"));M.press(s,"pivot",e.pivot,seed);M.press(s,"rise",e.rise,seed);
  a.equal(M.press(s,"settle",0,seed),"bearing");
 }
});
test("the archived trace repeats one rhythm, then the same rhythm late",()=>{
 a.deepEqual(M.reply.beats,[0,.19,.46]);a.ok(M.reply.delay>M.reply.beats.at(-1));
});
