/* Standalone control model for the optional original 3D route.
 * Host must map effects to the existing Sluice flags, not create a
 * competing campaign outcome. */
"use strict";
const SluicePlay=(()=>{
const F=(typeof module!=="undefined"&&module.exports?require("./SluiceFooting"):SluiceFooting),P=(x,y,z)=>({x,y,z}),mag=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const C=F.points,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),n=u=>Number.isFinite(u)?u:0;
function state(code,old){
 return {edition:F.edition(code),assembled:old?.assembled===true||old?.escaped===true,closed:old?.closed===true&&old?.escaped!==true,
  coil:old?.coil===true,shoe:old?.shoe===true,lured:old?.lured===true,escaped:old?.escaped===true,
  stage:old?.stage||"intake",latchPose:old?.closed===true&&old?.escaped!==true?1:0,time:0,progress:old?.lured===true?1:0,lastErr:null,retreat:0};
}
function view(stage){
 const a=F.safeSpawn(stage);
 return {x:a.x,z:a.z,eyeY:stage==="caught"?1.11:1.54,pitch:0,yaw:0,lamp:true,room:stage};
}
const T=[
 {id:"basement",v:P(-.26,1.22,-4.01),spot:C.basement,label:"Climb back to the basement"},
 {id:"shoe",v:P(-1.16,1.08,-2.03),spot:C.shoe,label:"Lift the iron shoe"},
 {id:"fit-left",v:P(1.36,1.09,-1.70),spot:C.coil,label:"Seat the coil with the left rail clear"},
 {id:"fit-right",v:P(1.66,1.09,-1.70),spot:C.coil,label:"Seat the coil with the right rail clear"},
 {id:"port0",v:P(.65,1.26,1.99),spot:C.post,label:"Route to the round spur"},
 {id:"port1",v:P(.83,1.26,1.99),spot:C.post,label:"Route to the square spur"},
 {id:"port2",v:P(1.01,1.26,1.99),spot:C.post,label:"Route to the forked spur"},
 {id:"latch",v:P(.35,1.10,5.86),spot:C.onward,label:"Lock the grille behind me"},
 {id:"ladder",v:P(.25,1.38,8.05),spot:C.ladder,label:"Climb toward the street"},
 {id:"recover",v:P(-2.87,.84,1.92),spot:C.cover,label:"Crawl below the rail"}
];
function setStage(s,p,stage){
 s.stage=stage;Object.assign(p,view(stage));return stage;
}
function caught(s,p){
 s.lured=false;s.closed=false;s.latchPose=0;s.activePort=null;s.retreat=s.time;
 return setStage(s,p,"caught");
}
function objects(s){
 if(s.stage==="caught")return [T.find(q=>q.id==="recover")];
 return T.filter(q=>q.id.startsWith("fit")?!s.assembled&&s.coil&&s.shoe:
  q.id.startsWith("port")?!s.lured&&s.assembled&&!s.escaped:
  q.id==="latch"?!s.closed&&!s.escaped:q.id==="shoe"?!s.shoe&&!s.escaped:q.id!=="recover").map(q=>q.id==="shoe"?{...q,label:q.label+"; polished "+s.edition.face+" rail"}:q);
}
function use(s,p,id){
 const o=objects(s).find(q=>q.id===id);
 if(!o||mag(p,o.spot)>.70)return "out of reach";
 if(id==="basement")return "basement";
 if(id==="shoe"){s.shoe=true;return "shoe";}
 if(id.startsWith("fit-")){
  if(id.slice(4)!==s.edition.face)return "bound edge";
  s.assembled=true;return "assemble";
 }
 if(id.startsWith("port")){
  const port=Number(id.at(-1));s.activePort=port;
  if(port!==s.edition.port)return caught(s,p);
  s.lured=true;s.progress=0;return "lured";
 }
 if(id==="latch")return F.latch(s,p)?"latched":"out of reach";
 if(id==="ladder"){
  if(!s.escaped&&!s.closed)return caught(s,p);
  s.escaped=true;return "porch";
 }
 if(id==="recover"){s.progress=0;return setStage(s,p,"bend");}
 return "nothing";
}
function move(s,p,input,dt){
 p.yaw=(n(p.yaw)+n(input.turn)+4*Math.PI)%(2*Math.PI);
 p.pitch=clamp(n(p.pitch)+n(input.pitch),-1.11,1.06);
 if(s.stage==="caught")return false;
 const f=n(input.forward),side=n(input.strafe),l=Math.hypot(f,side);
 if(l<.0001)return false;
 const r=2.29*clamp(n(dt),0,.09)/Math.max(1,l),a=Math.sin(p.yaw),c=Math.cos(p.yaw),
  dx=r*(a*f+c*side),dz=r*(c*f-a*side);
 // A slow frame can propose a step larger than the space between
 // the capsule and bank. Approach the solid rim rather than stopping
 // one whole frame early; each fractional approach is still swept.
 const choices=[];
 for(const k of [1,.65,.37,.15]){
  if(Math.hypot(dx*k,dz*k)<.0015)continue;
  choices.push(P(p.x+dx*k,0,p.z+dz*k));
  if(dx!==0&&dz!==0)choices.push(P(p.x,0,p.z+dz*k),P(p.x+dx*k,0,p.z));
 }
 for(const j of choices){
  const out=F.edge(s,p,j);
  if(out==="blocked")continue;
  if(out==="caught"){caught(s,p);return "caught";}
  p.x=j.x;p.z=j.z;
  const depth=j.z>1.32&&j.z<2.46?clamp((-j.x-2.62)/.44,0,1):0;
  p.eyeY=1.54-.43*depth*depth*(3-2*depth);
  const stage=p.z>4.62?"grille":p.z>.60?"bend":"intake";
  p.room=stage;s.stage=stage;return true;
 }
 return false;
}
function pick(s,p){
 const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),c=Math.cos(p.pitch),h=Math.sin(p.pitch);
 let best=null,score=.949;
 for(const o of objects(s)){
  if(mag(p,o.spot)>.71)continue;
  const d=P(o.v.x-p.x,o.v.y-p.eyeY,o.v.z-p.z),m=Math.hypot(d.x,d.y,d.z);
  if(m<.05||m>1.48)continue;
  const a=(d.x*sin*c+d.z*cos*c+d.y*h)/m;
  if(a>=score){best=o;score=a;}
 }
 return best;
}
function tick(s,dt,paused=false){
 if(paused)return;
 const d=clamp(n(dt),0,.09);s.time+=d;
 if(s.closed&&s.latchPose<1)s.latchPose=Math.min(1,s.latchPose+d*3.65);
 if(s.lured)s.progress=Math.min(1,s.progress+d*.67);
}
function actor(s){
 if(s.escaped||s.stage==="caught")return null;
 if(!s.lured)return {position:F.wetActor.guard,room:"far-bank",heading:Math.PI,step:0};
 const n=F.wetActor.hunts.length-1,phase=clamp(s.progress,0,1)*n,a=Math.min(n-1,Math.floor(phase)),t=phase-a,
  b=F.wetActor.hunts[a],c=F.wetActor.hunts[a+1],dx=c.x-b.x,dz=c.z-b.z;
 return {position:P(b.x+dx*t,0,b.z+dz*t),room:"far-bank",heading:Math.atan2(dx,dz),step:phase*1.32};
}
return {state,view,objects,use,move,pick,tick,actor};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SluicePlay;
