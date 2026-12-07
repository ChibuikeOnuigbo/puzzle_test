/* Shared world coordinates for the press, pit, shutter and refuge. */
"use strict";
const BlindIntervalWalk=(F=>{
 const eye=1.57,radius=.17,turn=Math.PI*2;
 const press={room:"press",x0:-3.25,x1:3.35,z0:-3.1,z1:1.93};
 const home={room:"tally",x0:-2.77,x1:-1.35,z0:-4,z1:-3.1};
 const shaft={room:"bridge",x0:.79,x1:2.29,z0:1.93,z1:3.09};
 const shelter={room:"shelter",x0:-2.55,x1:3.23,z0:3.09,z1:6.45};
 const layout=Object.freeze([press,home,shaft,shelter].map(Object.freeze));
 const cabinet={id:"cabinet",x0:-2.61,x1:-.48,z0:.47,z1:1.19,h:2.19};
 const socket={id:"socket",x0:1.12,x1:1.74,z0:.48,z1:.77,h:1.28};
 const bench={id:"bench",x0:-1.59,x1:.21,z0:5.57,z1:6.12,h:1.02};
 const blocks=Object.freeze([cabinet,socket,bench].map(Object.freeze));
 const usable=Object.freeze([
  {id:"rewind",room:"press",x:-2.06,y:1.35,z:.393,label:"Rewind one stop"},
  {id:"feed",room:"press",x:-1.03,y:1.35,z:.393,label:"Advance one stop"},
  {id:"short",room:"press",x:-2.17,y:.96,z:.393,label:"Pick up the short brace"},
  {id:"fork",room:"press",x:-1.56,y:.96,z:.393,label:"Pick up the forked brace"},
  {id:"long",room:"press",x:-.94,y:.96,z:.393,label:"Pick up the long brace"},
  {id:"brace",room:"press",x:1.43,y:1.16,z:.448,label:"Seat the brace"},
  {id:"file",room:"shelter",x:-.75,y:1.07,z:5.70,label:"Read the note under the handprints"},
  {id:"sit",room:"shelter",x:-1.21,y:1.07,z:5.68,label:"Touch the worn blanket"}
 ].map(Object.freeze));
 const inside=(b,x,z)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1;
 const shell=(_,x,z)=>layout.find(b=>inside(b,x,z))?.room||null;
 const isOpen=F.safe;
 const floor=(t,x,z)=>{
   const name=shell(t,x,z);
   return name==="bridge"&&!isOpen(t)?null:name;
 };
 function rim(open){
  const xs=[...new Set(layout.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b),zs=[...new Set(layout.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b);
  const is=(x,z)=>{const name=shell(null,x,z);return name&&(open||name!=="bridge");}, edges=[];
  for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){
   const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1],m=(x+X)/2,n=(z+Z)/2;
   if(!is(m,n))continue;
   if(!is(x-.01,n))edges.push({x0:x,x1:x,z0:z,z1:Z});
   if(!is(X+.01,n))edges.push({x0:X,x1:X,z0:z,z1:Z});
   if(!is(m,z-.01))edges.push({x0:x,x1:X,z0:z,z1:z});
   if(!is(m,Z+.01))edges.push({x0:x,x1:X,z0:Z,z1:Z});
  }
  return Object.freeze(edges.map(Object.freeze));
 }
 const walls=[rim(false),rim(true)],colliders=t=>blocks.concat(walls[isOpen(t)?1:0]);
 const separation=(a,b)=>Math.hypot(Math.max(0,a.x0-b.x1,b.x0-a.x1),Math.max(0,a.z0-b.z1,b.z0-a.z1));
 const span=(x,z,X=x,Z=z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
 const fits=(t,x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&!!floor(t,x,z)&&colliders(t).every(b=>separation(span(x,z),b)>=radius);
 function move(t,v,input,dt){
  if(!(dt>0)||!Number.isFinite(dt))return v;
  const n=x=>Number.isFinite(x)?x:0;
  v.yaw=((v.yaw+n(input.turn))%turn+turn)%turn;v.pitch=Math.min(.82,Math.max(-.82,v.pitch+n(input.pitch)));
  const forward=n(input.forward),side=n(input.strafe),step=Math.min(.085,dt)*(input.sprint&&forward>0?2.62:1.78)/Math.max(1,Math.hypot(forward,side));
  const dx=(forward*Math.sin(v.yaw)+side*Math.cos(v.yaw))*step,dz=(forward*Math.cos(v.yaw)-side*Math.sin(v.yaw))*step;
  const length=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.034)),hits=colliders(t);
  for(let i=0;i<length;i++){
   const x=v.x+dx/length,z=v.z+dz/length;
   if(floor(t,x,v.z)&&hits.every(b=>separation(span(v.x,v.z,x,v.z),b)>=radius))v.x=x;
   if(floor(t,v.x,z)&&hits.every(b=>separation(span(v.x,v.z,v.x,z),b)>=radius))v.z=z;
  }
  v.room=floor(t,v.x,v.z)||v.room;return v;
 }
 function ray(a,b,k){
  let lo=.004,hi=.996;
  for(const [i,[u,v]]of [[k.x0,k.x1],[0,k.h],[k.z0,k.z1]].entries()){
   const d=b[i]-a[i];
   if(Math.abs(d)<.00001){if(a[i]<u||a[i]>v)return false;continue;}
   const l=(u-a[i])/d,h=(v-a[i])/d;
   lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));if(lo>hi)return false;
  }
  return true;
 }
 function pick(t,v){
  if(t.motion)return null;
  const c=Math.cos(v.pitch),A=[v.x,eye,v.z],dir=[Math.sin(v.yaw)*c,Math.sin(v.pitch),Math.cos(v.yaw)*c];
  let picked=null;
  for(const f of usable){
   if(f.room!==v.room||f.id==="file"&&t.s.filed||(f.id==="brace"||F.pins.some(p=>p.id===f.id))&&t.s.hold)continue;
   const B=[f.x,f.y,f.z],dif=B.map((x,i)=>x-A[i]),distance=dif.reduce((s,x,i)=>s+x*dir[i],0);
   if(distance<.025||distance>1.48||dif.reduce((s,x)=>s+x*x,0)-distance**2>.143**2||
      picked&&picked.d<=distance||blocks.some(b=>ray(A,B,b)))continue;
   picked={name:f.id,d:distance,label:f.label};
  }
  return picked;
 }
 const fresh=(type="press")=>type==="shelter"?{x:1.49,z:3.65,yaw:0,pitch:0,room:"shelter",lamp:false}:
   {x:-.05,z:-1.9,yaw:0,pitch:0,room:"press",lamp:false};
 const side=v=>v.room==="shelter"||(v.room==="bridge"&&v.z>=(shaft.z0+shaft.z1)/2)?"shelter":"press";
 function restore(t,v,type){
  if(![v?.x,v?.z,v?.yaw,v?.pitch].every(Number.isFinite)||!fits(t,v.x,v.z))return fresh(type);
  const room=floor(t,v.x,v.z);
  if(room==="tally"||side({...v,room})!==type)return fresh(type);
  return {x:v.x,z:v.z,room,lamp:v.lamp===true,yaw:((v.yaw%turn)+turn)%turn,pitch:Math.min(.82,Math.max(-.82,v.pitch))};
 }
 return {eye,radius,layout,blocks,usable,floor,shell,fits,fresh,side,restore,pick,move,colliders,ray};
})(typeof module!=="undefined"&&module.exports?require("./BlindInterval"):BlindInterval);
if(typeof module!=="undefined"&&module.exports)module.exports=BlindIntervalWalk;
