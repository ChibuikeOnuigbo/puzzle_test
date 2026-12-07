"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),V=require("../src/engine/NarrowCargo");
const move=(p,e,x,z,a=0)=>V.swing(p,e,x-p.x,z-p.z,a);
test("both ordinary jambs stay on their walls; the wide trunk changes orientation twice",()=>{
 for(let i=0;i<500;i++){
  const e=V.edition(i);let s=V.restore(null,e);
  const m=(x,z,a0)=>{s=move(s,e,x,z,a0);a.ok(s,"reachable tray "+i+" "+[x,z,a0]);};
  m(e.gapX,-2.0);
  a.equal(move(s,e,e.gapX,.65),null,"broadside won't pass");
  m(e.gapX,-2.0,Math.PI*.5);
  m(e.gapX,e.gapZ);
  a.equal(move(s,e,2.72,e.gapZ),null,"second door faces another way");
  m(e.gapX,e.gapZ,-Math.PI*.5);
  m(2.72,e.gapZ);a.ok(V.delivered(s,e));
  m(e.gapX,e.gapZ);m(e.gapX,e.gapZ,Math.PI*.5);
  m(e.gapX,-2.0);m(e.gapX,-2.0,-Math.PI*.5);m(V.initial.x,V.initial.z);
  a.deepEqual(s,V.initial);
 }
});
test("the midpoint cannot cut the wall even if the end positions are both clear",()=>{
 const e=V.edition(1),s={x:e.gapX,z:-.70,yaw:Math.PI/2};
 a.equal(V.blocked(s,e),false);
 a.equal(V.swing(s,e,0,0,Math.PI),null,"an impossible swing cannot clip into the jamb");
 const forged={x:3.7,z:1.6,yaw:NaN};
 a.deepEqual(V.restore(forged,e),V.initial);
});
test("missing trolley route leaves the person free to walk through ordinary doors and cannot forge a collection",()=>{
 const e=V.edition(17),s=V.state(null,e);
 a.equal(V.linked(V.parent,V.room,true),true);a.equal(V.linked(V.room,V.parent,false),true);
 a.equal(V.linked(V.room,V.bay,false),true);a.equal(V.linked(V.bay,V.room,false),true);
 a.equal(V.act(s,e,"open"),"short");a.equal(V.act(s,e,"file"),"");
 a.equal(V.state({...s,opened:true,filed:true},e).filed,false);
 a.equal(V.act(s,e,1),"moved");a.equal(V.act(s,e,2),"stuck");
 a.equal(V.act(s,e,"turn"),"turned");a.equal(V.act(s,e,2),"moved");
 a.equal(V.act(s,e,3),"stuck");a.equal(V.act(s,e,"turn"),"turned");
 a.equal(V.act(s,e,3),"delivered");a.equal(V.act(s,e,"open"),"open");a.equal(V.act(s,e,"file"),"filed");
 a.deepEqual(V.state(s,e),s);
});
