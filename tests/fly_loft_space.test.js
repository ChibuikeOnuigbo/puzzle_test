"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),S=require("../src/engine/FlyLoftSpace");
function move(t,p,id,where,tick=true){
 a.equal(S.queue(t,p,id,where),true,id+" route from "+[p.x,p.y,p.z]+ " to "+JSON.stringify(where));
 for(let j=0;j<1100;j++){
   const k=S.pathStep(t,p,.018);
   if(tick)a.equal(S.tick(t,p,.018).caught,undefined,id+" catches before completing");
   if(k)return k;
 }
 a.fail("no completion: "+id);
}
test("all riff marks complete a walked, swept tour and both exits still work",()=>{
 for(let seed=0;seed<12;seed++){
  const t=S.fresh(seed),p=S.initial(),c=t.case.e.correct;
  a.equal(S.act(t,p,"loader"),"blocked");
  a.equal(move(t,p,"take",S.takePlace),"take");a.equal(S.act(t,p,"take"),"held");
  a.equal(move(t,p,"climb",S.turnClear),"climb");a.ok(p.y>2.4);
  a.equal(move(t,p,"slot"+c,S.rests[c]),"slot"+c);
  a.ok(Math.abs(t.case.held.angle-Math.PI/2)<.025);
  a.equal(S.act(t,p,"slot"+c),"seated");
  a.equal(move(t,p,"note",S.readPlace),"note");a.equal(S.act(t,p,"note"),"kept");
  a.equal(move(t,p,"loader",S.loader),"loader");a.equal(S.act(t,p,"loader"),"loader");
  a.equal(move(t,p,"dock",S.origin),"dock");a.equal(S.act(t,p,"dock"),"dock");
 }
});
test("foot height and alerted pursuit remain tied to the stairs in the room adapters",()=>{
 const t=S.fresh(1,{seated:true}),p={...S.initial(),x:.6,y:2.448,z:2.23,eyeY:3.988};
 let peak=0,feet=0; p.lamp=false;
 for(let k=0;k<1400;k++){
  if(S.tick(t,p,.035).caught)break;
  const actor=S.actor(t);a.ok(Math.abs(actor.feet-feet)<.226);feet=actor.feet;peak=Math.max(peak,feet);
 }
 a.ok(peak>2.43);
});
