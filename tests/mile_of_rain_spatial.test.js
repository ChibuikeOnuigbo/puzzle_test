"use strict";
const a=require("node:assert/strict"),{test}=require("node:test");
const S=require("../src/engine/MileOfRainSpatial");
const M=require("../src/engine/MileOfRain");
function trace(s,n,points,p={...S.spawn[s.room],room:s.room}){
 for(const [x,z] of points){
   const from={...p},steps=Math.ceil(Math.hypot(x-from.x,z-from.z)/.06)||1;
   for(let i=1;i<=steps;i++){
     p.x=from.x+(x-from.x)*i/steps;p.z=from.z+(z-from.z)*i/steps;
     a.ok(S.safe(s,p.x,p.z),JSON.stringify({x:p.x,z:p.z,gate:s.gate,branch:s.branch}));
     p.room=S.floor(s,p.x,p.z);
     if(s.room!==p.room)a.equal(M.action(s,"move",p.room,n),"arrived");
   }
 }
 return p;
}
test("only the supported wet path physically reaches the record basin",()=>{
 for(let n=0;n<120;n++){
   const s=M.fresh(),e=M.edition(n),direction=e.correct==="west"?-1:1;
   Object.assign(s,{fitted:true,crest:true,drop:true});
   for(const side of [-1,1])a.equal(S.floor(s,side*3.15,1.0),null);
   a.equal(M.action(s,"route",{side:e.correct,height:e.height},n),"crossing");
   a.equal(S.floor(s,-direction*3.15,1.0),null);
   a.equal(S.floor(s,direction*3.15,1.0),e.correct);
   a.equal(S.floor(s,0,3.03),null,"ending the gutter is not an unearned bridge");
   const p=trace(s,n,[[direction*3.15,0],[direction*3.15,4.15],[0,4.15]]);
   a.equal(s.room,"basin");a.ok(s.crossed);
   a.equal(S.pick(s,{...p,yaw:0,pitch:0}).name,"rain-record");
   trace(s,n,[[direction*3.15,4.15],[direction*3.15,0],[0,0]],p);
   a.equal(s.room,"gallery");
 }
});
test("a physical dry intake follows the workshop route after draining",()=>{
 const s={...M.fresh(),room:"workshop",crossed:true,gate:"drained"};
 a.equal(S.floor(s,3.15,1),null);a.equal(S.floor(s,-3.15,1),null);
 trace(s,0,[[-4.6,-3.25],[-4.6,5.47],[0,5.47]]);
 a.equal(s.room,"basin");
 const noCross={...s,crossed:false};a.equal(S.floor(noCross,-4.6,5.47),null);
});
test("a sprint or long input cannot tunnel through the unsupported end wall",()=>{
 const s={...M.fresh(),gate:"held",branch:"west"},v={x:3.15,z:0,yaw:0,pitch:0,room:"east"};
 for(let i=0;i<50;i++)S.move(s,v,{forward:1,sprint:true},10);
 a.ok(v.z<=.54);a.equal(v.room,"east");a.equal(S.pick(s,v),null);
});
