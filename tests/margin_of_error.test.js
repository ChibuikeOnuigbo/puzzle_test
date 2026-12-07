"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/MarginOfError");
const go=(s,...rooms)=>rooms.forEach(room=>a.equal(M.travel(s,room),true));
const take=(s,r,i)=>{a.ok(M.observe(s,r));a.ok(M.take(s,i));};
test("every edition needs both contexts and a correctly oriented two-part register",()=>{
 for(let i=0;i<1000;i++){
  const d=M.edition(i);let s=M.fresh();
  go(s,"handoff");take(s,"handoff","pliers");go(s,"vestibule","bench");
  a.equal(M.join(s),false);a.equal(M.attempt(s,i),"unready");
  go(s,"vestibule","foil");a.ok(M.take(s,"foil"));go(s,"vestibule","bench");a.ok(M.join(s));
  M.options.forEach(op=>a.ok(M.dispatch(s,op,d[op])));
  a.equal(M.attempt(s,i),"unready");
  go(s,"vestibule","foil");a.ok(M.observe(s,"foil"));go(s,"vestibule","bench");
  if(d.flipped)a.ok(M.turn(s));
  for(const result of ["slipped","slipped","jammed"])a.equal(M.attempt(s,i),result);
  s=JSON.parse(JSON.stringify(s));a.equal(M.attempt(s,i),"jammed");a.equal(M.linked(s,"proof"),false);
  go(s,"recess");a.ok(M.rest(s));go(s,"bench");a.ok(M.turn(s));
  a.equal(M.attempt(s,i),"opened");go(s,"proof");a.ok(M.file(s));go(s,"bench","vestibule");
 }
});
test("a repeated mark moves rather than populating two different channels",()=>{
 const s=M.fresh();
 go(s,"foil");take(s,"foil","foil");go(s,"vestibule","handoff");take(s,"handoff","pliers");
 go(s,"vestibule","bench");a.ok(M.join(s));a.ok(M.dispatch(s,"hold",M.marks[0]));a.ok(M.dispatch(s,"relay",M.marks[0]));
 a.equal(s.routes.hold,undefined);a.equal(s.routes.relay,M.marks[0]);a.equal(M.attempt(s,0),"unready");
});
