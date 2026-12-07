"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),R=require("../src/engine/RainLane");
test("the true round trip takes the wet lane on either edition and can choose either spout",()=>{
 for(let i=0;i<1000;i++)for(const turn of [false,true]){
  const s=R.restore(null,i);if(turn)a.equal(R.act(s,"spout"),"turned");
  const near=s.lane?2:1,far=s.lane?4:3;
  a.equal(R.sound(near,s.lane),"rain");a.equal(R.act(s,"step",near),"masked");a.equal(R.act(s,"step",far),"masked");
  a.equal(R.act(s,"step",5),"safe");a.equal(R.act(s,"take"),"kept");
  a.ok(R.restore(s,i).kept);
  for(const n of [far,near,0])R.act(s,"step",n);
  a.equal(s.at,0);a.ok(s.kept);a.equal(s.alert,0);
 }
});
test("one noisy move warns, retreat works, and a second noisy move recovers without a dead end",()=>{
 const s=R.restore(null,"1234"),n=s.lane?1:2,f=s.lane?3:4;
 a.equal(R.act(s,"step",5),"");a.equal(R.act(s,"step",n),"heard");a.equal(s.alert,1);
 a.equal(R.restore(s,"1234").alert,1);
 a.equal(R.act(s,"step",0),"safe");a.equal(s.alert,0);
 a.equal(R.act(s,"step",n),"heard");a.equal(R.act(s,"step",f),"caught");
 a.equal(s.at,0);a.equal(s.alert,0);a.ok(R.linked(R.room,R.parent,false));
});
test("a saved receipt and ordinary return never depend on the creature or prior rail flags",()=>{
 const x=R.restore({at:7,alert:1,lane:null,kept:true},"2");a.equal(x.at,0);a.ok(x.kept);a.equal(x.alert,0);
 a.equal(R.linked(R.room,R.parent,false),true);
 a.equal(R.linked(R.parent,R.room,true),true);
 a.equal(R.linked(R.parent,R.room,false),false);
});
