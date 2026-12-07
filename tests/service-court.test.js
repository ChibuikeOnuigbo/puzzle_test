"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),C=require("../src/engine/ServiceCourt");
test("shadow protects a matching traversal and one unique authentic trail per edition",()=>{
 const layouts=new Set();
 for(let seed=0;seed<1000;seed++){
  const e=C.design(seed);layouts.add(JSON.stringify(e));
  for(let lock=0;lock<3;lock++){
   a.deepEqual(C.lanes.map((x,i)=>C.safe(e,lock,i)),C.lanes.map((x,i)=>lock===i));
   a.equal(C.obscured(e,lock,C.lanes[lock],C.screenZ),false,"screen cannot hide a body on the light's side");
  }
  a.deepEqual(C.lanes.map((x,i)=>C.safe(e,-1,i)),[false,false,false]);
 }
 a.equal(layouts.size,9);
});
test("an exposed crossing leaves no irreversible loss and a dead end can be retraced",()=>{
 for(let n=0;n<9;n++){
  const e=C.design(n),s=C.fresh(),wrong=(e.trail+1)%3;
  const act=(key,id)=>C.act(s,e,C.room,key,id);
  a.equal(C.act(s,e,"lastreply","screen",e.trail),"ignored");
  a.equal(act("recover"),"ignored");a.equal(act("cross",e.trail),"seen");a.equal(s.side,-1);
  a.equal(act("screen",wrong),"screen");
  a.equal(act("cross",e.trail),"seen");a.equal(s.screen,wrong);
  a.equal(act("cross",wrong),"dry");a.deepEqual(C.restore(s,e),s);
  a.equal(act("recover"),"ignored");a.equal(act("screen",e.trail),"ignored");a.equal(act("back"),"back");
  a.equal(act("screen",e.trail),"screen");a.equal(act("cross",e.trail),"trail");
  a.deepEqual(C.restore(s,e),s);a.equal(act("recover"),"filed");
  a.deepEqual(C.restore(s,e),s);a.equal(act("recover"),"ignored");
  a.equal(C.restore({side:e.trail,screen:wrong,filed:true},e).filed,false);
 }
});

test("the ordinary gate needs a physical crossing but not the optional sash",()=>{
 const e=C.design(3),s=C.fresh(),wrong=(e.trail+1)%3;
 a.equal(C.act(s,e,C.room,"gate"),"ignored");
 C.act(s,e,C.room,"screen",wrong);
 C.act(s,e,C.room,"cross",wrong);
 a.equal(s.filed,false);
 a.equal(C.act(s,e,C.room,"gate"),"gate");
 a.equal(s.gate,true);
 a.deepEqual(C.restore(s,e),s);
 C.act(s,e,C.room,"back");
 a.equal(s.side,-1);
 a.equal(C.restore(s,e).gate,true);
});
