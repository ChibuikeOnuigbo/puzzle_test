"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),B=require("../src/engine/BorrowedMinute");
const wait=(s,t,dt=.038)=>{
 for(let x=0;x<t;x+=dt)B.tick(s,Math.min(dt,t-x));
};
const go=(s,n,dt=.038)=>{
 assert.ok(B.go(s,n));
 for(let i=0;i<400&&s.legs.length;i++)B.tick(s,dt);
 assert.equal(s.at,n);assert.equal(s.legs.length,0);assert.deepEqual(s.p,B.node(n));
};
function start(seed,dt){
 const s=B.session(seed);
 assert.equal(B.action(s,"record"),"");
 assert.equal(B.action(s,"takefoil"),"");
 go(s,"foil",dt);assert.equal(B.action(s,"takefoil"),"foil");go(s,"desk",dt);
 assert.equal(B.action(s,"record"),"recording");
 return s;
}
function cut(s,dt=.038){
 go(s,s.e.echo,dt);wait(s,1.4,dt);
 assert.equal(B.action(s,"seal"),"sealed");return s;
}
test("both real route directions can retain foil and witness without locking the way out",()=>{
 for(let n=0;n<128;n++){
   const dt=.019+n%7*.012,s=cut(start(n,dt),dt);
   assert.equal(B.linked(B.room,B.home,false),true);assert.equal(B.linked(B.home,B.room,false),false);
   assert.equal(B.action(s,"play"),"");assert.equal(B.go(s,"pocket"),false);
   go(s,"desk",dt);assert.equal(B.action(s,"play"),"playing");
   go(s,s.e.live,dt);wait(s,2.3,dt);
   assert.equal(s.open,true);assert.equal(B.action(s,"witness"),"");
   go(s,"pocket",dt);assert.equal(B.action(s,"witness"),"witness");
   const restored=B.session(n,s.saved);
   assert.equal(restored.open,true);assert.equal(restored.saved.foil,true);assert.equal(restored.ghost,null);
 }
});
test("a missed overlapping window keeps the ready foil; a short or wrong visit goes back to idle",()=>{
 for(const n of [88,89]){
   const s=start(n);go(s,s.e.live);wait(s,1.4);
   assert.equal(B.action(s,"seal"),"");
   go(s,"desk");assert.equal(B.action(s,"seal"),"empty");
   assert.equal(s.phase,"idle");assert.equal(s.saved.foil,true);
   B.action(s,"record");cut(s);const trace=JSON.stringify(s.trace);
   go(s,"desk");B.action(s,"play");wait(s,14);
   assert.equal(s.phase,"ready");assert.equal(s.open,false);assert.equal(JSON.stringify(s.trace),trace);
   B.action(s,"play");go(s,s.e.live);wait(s,2);assert.equal(s.open,true);
 }
});
test("ribs are not bypassed, elapsed time is bounded and suspension can't complete a hold",()=>{
 for(const n of [88,89]){
   const s=cut(start(n));
   assert.equal(B.links.left.includes("right"),false);
   assert.deepEqual(B.route("left","right",false),["head","right"]);
   go(s,"desk");B.action(s,"play");go(s,s.e.live);const snapshot=JSON.stringify(s);
   for(const bad of [0,-.1,NaN,Infinity])B.tick(s,bad);
   assert.equal(JSON.stringify(s),snapshot);
   B.tick(s,400);assert.ok(s.time===0||s.time<=B.limit);
   assert.deepEqual(B.restore({filed:"true",foil:"true",open:true}),{filed:false,foil:false});
 }
});
