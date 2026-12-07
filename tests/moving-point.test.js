"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/MovingPoint");
test("two physical plates share three fixed marks and one point moved in every edition",()=>{
 let checked=0;
 for(let seed=0;seed<512;seed++){
  const e=m.edition(seed),states=[];
  for(let rotation=0;rotation<4;rotation++)for(const [dx,dy] of m.shifts) if(m.registered(e,{rotation,dx,dy}))states.push({rotation,dx,dy});
  a.equal(states.length,1);
  const s=m.act(e,states[0],m.studio,"pin").s, target=m.moving(e,s);
  for(let i=0;i<4;i++){
   const t=m.act(e,s,m.telescope,"sight",i).s;
   a.equal(t.opened,i===target);a.equal(m.routes(m.telescope,m.niche,true,t),i===target);
   a.equal(m.routes(m.niche,m.telescope,false,t),true);a.equal(m.routes(m.telescope,m.studio,false,t),true);
   a.equal(m.routes(m.studio,m.home,false,t),true);
   if(i===target)a.ok(m.act(e,t,m.niche,"file").s.filed);
  }
  checked++;
 }
 console.log("Independent edition states",checked);
});

test("misregistered imports let the player reposition the glass",()=>{
 const e=m.edition(19),raw={rotation:0,dx:0,dy:0,pinned:true,spot:3,opened:true,filed:true};
 const s=m.restore(e,raw);
 a.equal(s.pinned,false);a.equal(s.opened,false);a.equal(s.filed,false);
 a.equal(m.act(e,s,m.studio,"roll").result,"rotated");
 a.equal(m.routes(m.niche,m.telescope,false,s),true);
});

test("move commands translate the displayed plate in screen axes even after turns",()=>{
 for(let rotation=0;rotation<4;rotation++){
  const base=m.position([4,1],{rotation,dx:0,dy:0});
  a.deepEqual(m.position([4,1],{rotation,dx:1,dy:-1}),[base[0]+1,base[1]-1]);
 }
});
