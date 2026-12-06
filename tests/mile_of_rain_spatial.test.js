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

function sight(s,part,from,y){
 const p=S.fittings[part],ac=(p.min+p.max)/2;
 const x=p.axis==="x"?p.location:ac,z=p.axis==="z"?p.location:ac;
 return S.pick(s,{x:from[0],z:from[1],yaw:Math.atan2(x-from[0],z-from[1]),
                   pitch:Math.atan2(y-1.57,Math.hypot(x-from[0],z-from[1]))});
}
test("the native fittings use the same clues, routing rules and wrong-pour recovery",()=>{
 for(let n=0;n<24;n++){
  const s=M.fresh(),e=M.edition(n);
  const setting=(part,pt,y,id)=>{
    const hit=sight(s,part,pt,y);
    a.equal(hit?.name,id,JSON.stringify({n,part,pt,y,hit}));
    a.equal(hit.room,s.room);
    return M.action(s,id,hit.value,n);
  };
  a.equal(sight(s,"westValve",[-.80,.46],1.74),null,"no ready float, no detent");
  trace(s,n,[[0,-3.35]]);
  a.equal(setting("bench",[.22,-3.44],1.21,"scoop"),"taken");
  a.equal(sight(s,"bench",[.22,-3.44],1.68),null,"float still missing");
  trace(s,n,[[0,0],[0,2.19]],{x:0,z:-3.35,room:s.room});
  a.equal(setting("crest",[0,2.14],1.14,"float"),"taken");
  a.equal(setting("crest",[0,2.14],1.66,"crest"),"marked");
  trace(s,n,[[0,0],[0,-3.34]],{x:0,z:2.19,room:s.room});
  a.equal(setting("bench",[.22,-3.44],1.68,"fit"),"fit");
  trace(s,n,[[0,0],[2.8,0]],{x:0,z:-3.34,room:s.room});
  a.equal(setting("eastTread",[2.84,-.1],1.38,"drop"),"marked");
  trace(s,n,[[0,0]],{x:2.8,z:0,room:s.room});
  for(let i=0;i<e.height;i++)a.equal(setting("westValve",[-.78,.43],1.73,"height"),"set");
  const v=p=>p==="west"?["westValve",[-.78,.43],1.25]:["eastValve",[.78,.43],1.25];
  a.equal(setting(...v(e.correct==="west"?"east":"west"),"route"),"splashed");
  trace(s,n,[[0,-3.32]]);
  a.equal(setting("canopy",[-.34,-3.27],1.18,"drain"),"cover-first");
  a.equal(setting("canopy",[-.34,-3.27],1.70,"cover"),"covered");
  a.equal(setting("canopy",[-.34,-3.27],1.18,"drain"),"drained");
  trace(s,n,[[0,0]],{x:0,z:-3.32,room:s.room});
  a.equal(setting(...v(e.correct),"route"),"crossing");
 }
});
test("fitting shells stop shoulders without blocking the lane",()=>{
 const s=M.fresh();
 for(const q of Object.values(S.fittings)){
   const b=S.fixtureBounds(q);
   a.equal(S.safe(s,(b.x0+b.x1)/2,(b.z0+b.z1)/2),false);
 }
 for(const [x,z] of [[0,-3.25],[0,-1.55],[0,0],[0,2.35],[3.16,0],[-3.16,0]])a.ok(S.safe(s,x,z));
});

test("a visible water trace needs a steady actual view, not an Inspect press",()=>{
 const s={...M.fresh(),room:"gutter",float:true};
 const p={room:"gutter",x:0,z:2.14,yaw:0,pitch:.21},f={};
 a.equal(S.observe(s,{...p,yaw:Math.PI},f,1),null);
 a.equal(S.observe(s,p,f,10),null,"a large time jump cannot inspect instantly");
 a.equal(S.observe(s,p,f,.05),null);
 a.equal(S.observe(s,{...p,yaw:Math.PI},f,.05),null,"looking away clears the held sightline");
 for(let i=0;i<4;i++)a.equal(S.observe(s,p,f,.05),null);
 a.equal(S.observe(s,p,f,.05),"crest");
 M.action(s,"crest",null,0);
 a.equal(S.observe(s,p,f,.4),null,"an observed clue does not fire again");
 a.equal(S.observe({...s,crest:false},{...p,room:"gallery"},f,.4),null,"cannot mark it from the wrong room");
});
