"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),S=require("../src/engine/TwoTinesSpace"),M=require("../src/engine/TwoTines");
const aim=(v,p)=>{v.yaw=Math.atan2(p.x-v.x,p.z-v.z);v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));return v;};
const advance=(v,axis,target)=>{
 const sign=Math.sign(target-v[axis]);
 for(let n=0;n<500&&(target-v[axis])*sign>.025;n++){
  v.yaw=axis==="x"?sign*Math.PI/2:sign<0?Math.PI:0;
  S.move(v,{forward:1,sprint:n%3===0},.023);
 }
 return v;
};
test("sprinting cannot cross the table, nor a wall outside the true ledger aperture",()=>{
 const v=S.start(S.bay);
 advance(v,"z",2.5);a.ok(v.z<S.table.z0);a.equal(v.room,S.bay);
 advance(v,"x",1.28);advance(v,"z",2.8);a.ok(v.z>2.65);
 advance(v,"x",-.19);advance(v,"z",5);
 a.ok(v.z<S.door.z0);a.equal(v.room,S.bay);
 advance(v,"z",2.8);advance(v,"x",1.21);advance(v,"z",4.32);
 a.ok(v.z>4.2);a.equal(v.room,S.ledger);
 advance(v,"z",2.7);a.ok(v.z<2.8);a.equal(v.room,S.bay);
});
test("every detent, tongue and receipt can actually be reached, but not across rooms or the bench",()=>{
 const s=M.fresh();s.joined=true;
 for(const p of [...S.material,...S.slide,S.strike,S.turn,S.take]){
  const v={...S.start(S.bay),x:p.x+.013,z:-.18};
  a.equal(S.pick(aim(v,p),s),p,p.id+":"+p.n);
 }
 const opposite={...S.start(S.bay),x:S.material[0].x,z:1.61};
 a.notEqual(S.pick(aim(opposite,S.material[0]),s),S.material[0]);
 a.equal(S.pick(aim(S.start(S.bay),S.ledgerClue),s),null);
 a.equal(S.pick(aim({...S.start(S.ledger),x:-.77,z:5.52},S.ledgerClue),s),S.ledgerClue);
 a.equal(S.pick(aim({...S.start(S.bay),x:-1.61,z:1.52},S.rest),s),S.rest);
});
test("each edition retains its visible world dimensions on both sides of the fitted door",()=>{
 for(let i=0;i<96;i++){
  const e=M.edition(i),s=M.fresh();s.seen=3;
  a.ok(S.material[e.material]&&S.slide[e.slot]);
  M.act(e,s,"material",e.material);M.act(e,s,"slide",e.slot);
  for(let j=0;j<e.phase;j++)M.act(e,s,"turn",1);
  a.equal(M.act(e,s,"strike"),"single");
  a.ok(S.spots(S.start(S.bay),s).includes(S.take));
  a.deepEqual(S.spots(S.start(S.ledger),s),[S.ledgerClue,S.pane]);
 }
});
