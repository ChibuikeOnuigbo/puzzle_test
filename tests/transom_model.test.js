"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/TransomWatch");
test("an occluder actually blocks the decoy ray and center walkway, not the protected alternate path",()=>{
 for(let n=0;n<1000;n++){
  const pass=[0,1,2].flatMap(hood=>[0,1,2].map(screen=>({hood,screen}))).filter(s=>m.authentic(s,n));
  a.equal(pass.length,1);
  const q=pass[0],p=m.fresh(),act=(k,v)=>m.action(p,k,v,n),profile=m.profile(n);
  a.equal(m.intersects([m.lamp[0],m.lamp[2]],[m.targetPlane,profile.decoy],m.masks[q.screen]),true);
  a.equal(m.intersects([m.lamp[0],m.lamp[2]],[m.targetPlane,profile.target],m.masks[q.screen]),false);
  a.equal(act("move","hood-room"),"arrived");act("hood");act("profile");
  a.equal(act("move","annex"),"arrived");act("cord");act("shade");act("move","screen-room");act("join");
  act("screen",1);
  a.equal(act("move","center"),"closed");
  a.equal(act("move","annex"),"arrived");a.equal(act("move","center"),"arrived");act("move","annex");act("move","screen-room");
  act("aim",q.hood);act("screen",(q.screen+1)%3);
  for(let i=0;i<3;i++)a.equal(act("inspect"),"wrong-shadow");
  act("screen",q.screen);a.equal(act("inspect"),"covered-first");
  act("move","annex");a.equal(act("cover"),"covered");act("move","screen-room");
  a.equal(act("inspect"),"open");act("move","sill");a.equal(act("proof"),"filed");
  act("move","letter");a.equal(act("letter"),"kept");
  a.equal(act("move","annex"),"arrived");a.equal(act("move","center"),"arrived");
 }
});
