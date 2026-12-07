"use strict";
const assert=require("node:assert/strict");
const M=require("../../src/engine/BacklitAlibi"),S=require("../../src/engine/BacklitAlibiSpatial"),T=require("../../src/engine/TensionShelf");
const total=1000,summary={seeds:total,walkFrames:0,jambPresses:0,blockedSweeps:0,witnesses:0,retry:0,restores:0};
function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function advance(t,next){for(let i=0;i<115;i++){assert.equal(T.linked(T.room,T.home,false),true);const event=T.tick(t,.026);if(event){assert.equal(event,next);return;} }assert.fail("stalled keeper");}
for(let i=0;i<total;i++){
 const u=rng(i^0xd271),g=M.session(i),v=S.fresh(),e=M.edition(i);
 let blocked=0;
 for(let j=0;j<128;j++){
   const pose={x:v.x,z:v.z},action={forward:Math.sign(u()-.35),strafe:(u()-.5)*1.5,turn:(u()-.5)*.18,pitch:0};
   S.move(g,v,action,.085);
   assert.ok(S.fits(g.s,v.x,v.z));assert.ok(Math.hypot(v.x-pose.x,v.z-pose.z)<=.156);
   summary.walkFrames++;
 }
 const side=i%2?1:-1,wall={...S.fresh(),x:side*(.53+u()*.15),z:-2.97,yaw:Math.PI};
 for(let k=0;k<20;k++){
   S.move(g,wall,{forward:1,strafe:side*.024},.071);
   assert.ok(Math.hypot(wall.x-side*S.portal.x1,wall.z-S.portal.z1)>=S.radius);
   summary.jambPresses++;
 }
 for(const pair of [{key:"a",initial:1,middle:-.65},{key:"b",initial:1,middle:.94}]){
   g.s[pair.key]=pair.initial;
   const [, ,z]=M.body(pair.key==="a"?0:1,g.s),pose={...S.fresh(),x:pair.middle,z:z+.377+u()*.004};
   const goal={...g.s,[pair.key]:-1};
   assert.equal(S.fits(g.s,pose.x,pose.z),true);assert.equal(S.fits(goal,pose.x,pose.z),true);
   if(S.use(g,pair.key,pose)==="blocked"){blocked++;summary.blockedSweeps++;}
   assert.equal(g.s[pair.key],1);
 }
 assert.equal(blocked,2);
 Object.assign(g.s,e,{armed:true});
 assert.equal(M.act(g,"expose"),"print");assert.equal(M.act(g,"take"),"filed");
 assert.equal(M.session(i,g.s).s.filed,true);summary.restores++;
 const t=T.session(i);
 assert.equal(T.action(t,"cross"),"stepping");advance(t,"caught");summary.retry++;
 assert.equal(T.action(t,"rod"),"rod");assert.equal(T.action(t,"line-"+((t.e.sound+1)%3)),"loose");
 assert.equal(T.action(t,"line-"+t.e.sound),"attached");
 assert.equal(T.action(t,"release"),"lured");T.tick(t,.057);
 const paused=T.session(i,t.state);
 assert.equal(paused.state.latched,false);assert.equal(paused.state.attached,t.e.sound);summary.restores++;
 assert.equal(T.action(paused,"release"),"lured");advance(paused,"held");
 assert.equal(T.action(paused,"cross"),"stepping");advance(paused,"cross");
 assert.equal(T.action(paused,"reach"),"stepping");advance(paused,"reach");
 assert.equal(T.action(paused,"take"),"filed");
 assert.equal(T.session(i,paused.state).state.filed,true);summary.restores++;
 summary.witnesses+=2;
}
console.log(JSON.stringify(summary,null,2));
