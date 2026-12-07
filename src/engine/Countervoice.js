/* Original optional conservatory pursuit. Solid room hardware is shared
 * by the sight, movement, cover and clearance queries. */
"use strict";
const Countervoice=(AI=>{
 const key="countervoice-v1",room="countervoice",radius=.165,caretakerRadius=.244,TAU=Math.PI*2;
 const box=(x0,x1,z0,z1,h=3)=>Object.freeze({x0,x1,z0,z1,h});
 const hall=box(-2.61,2.61,-3.64,4.32);
 const nurseryBench=box(-.84,.85,-.61,.98,1.28);
 const tankBench=box(-2.54,-1.34,1.31,2.81,1.76);
 const ironScreen=box(.72,2.20,2.55,2.75,2.15);
 const cupboard=box(-2.56,-1.32,-2.33,-1.47,2.60);
 const basin=box(.62,2.54,-3.09,-2.34,1.00);
 const objects=Object.freeze([nurseryBench,tankBench,ironScreen,cupboard,basin]);
 const shelter=box(-2.46,-1.43,-3.46,-2.47,1.25);
 const spot=(id,x,y,z,limit=.10)=>Object.freeze({id,x,y,z,limit});
 const shutters=Object.freeze([spot("screen-A",-1.35,1.39,1.64),spot("screen-B",1.73,1.41,2.54)]);
 const tag=spot("tag",-.21,1.08,3.96),tray=spot("file",1.22,1.07,-2.33),baffle=spot("baffle",.98,1.135,1.48);
 const puddle=spot("mess",1.17,.115,-1.09,.15);
 const wallPositions=Object.freeze([[-2.61,0],[2.61,0],[0,-3.64],[0,4.32]]);
 const positions=()=>({x:-1.355,z:-3.04,yaw:.07,pitch:0,eyeY:1.59,lamp:true,aspect:1.55,room});
 const touches=(b,x,z,r=0)=>x>=b.x0-r&&x<=b.x1+r&&z>=b.z0-r&&z<=b.z1+r;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const finite=v=>Number.isFinite(v)?v:0;
 const edition=(seed)=>{const n=Math.abs(Math.trunc(finite(Number(seed))));return Object.freeze({sound:n%2,crack:Math.floor(n/2)%4});};
 const fresh=()=>({shutter:null,tested:0,heard:false,tag:false,filed:false,rags:false});
 function restore(raw={},e=edition(0)){
  if(!raw||typeof raw!=="object")raw={};
  const checked=Number.isInteger(raw.tested)&&raw.tested>=0&&raw.tested<4?raw.tested:0;
  const shutter=raw.shutter===0||raw.shutter===1?raw.shutter:null;
  const heard=checked===3&&shutter===1-e.sound&&raw.heard===true;
  const has=heard&&raw.tag===true;
  return {tested:checked,shutter,heard,tag:has,filed:has&&raw.filed===true,rags:raw.rags===true};
 }
 function stand(x,z,r=radius){
  return Number.isFinite(x+z)&&touches(hall,x,z,-r)&&!objects.some(o=>touches(o,x,z,r));
 }
 function sight(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dz,dy)/.028);
  for(let i=1;i<n;i++){
   const d=i/n,x=a.x+dx*d,z=a.z+dz*d,y=a.y+dy*d;
   if(!touches(hall,x,z)||objects.some(o=>y>=0&&y<=o.h&&touches(o,x,z)))return false;
  }
  return true;
 }
 function clearDrop(a,b){
   const outside=p=>touches(hall,p.x,p.z)&&!objects.some(o=>p.y>=0&&p.y<=o.h&&touches(o,p.x,p.z));
   return outside(a)&&outside(b)&&sight(a,b);
 }
 function clearPath(a,b,r=caretakerRadius){
  if(!stand(a?.x,a?.z,r)||!stand(b?.x,b?.z,r))return false;
  const n=Math.ceil(distance(a,b)/.038);
  for(let i=1;i<=n;i++){const f=i/n;if(!stand(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,r))return false;}
  return true;
 }
 const nodes=Object.freeze([[-1.4,-1.04],[1.34,-1.31],[-1.51,.76],[1.46,1.32],[.10,2.21],
  [-.81,3.21],[.34,3.06],[.40,3.62],[2.27,3.24],[2.34,1.89],[-1.24,-2.81],[-.14,-2.01]].map(([x,z])=>Object.freeze({x,z,y:1.16})));
 function path(start,to){
  const goal={x:to.x,z:to.z,y:1.16};
  if(!stand(goal.x,goal.z,caretakerRadius)){
   const steps=nodes.filter(n=>distance(n,goal)<1.2).sort((a,b)=>distance(a,goal)-distance(b,goal));
   if(!steps.length)return null;
   Object.assign(goal,steps[0]);
  }
  if(clearPath(start,goal))return goal;
  const all=[start,...nodes,goal],end=all.length-1,dist=all.map((_p,i)=>i===0?0:Infinity),prev=all.map(()=>null),seen=new Set();
  while(seen.size<all.length){
   let v=-1;
   for(let i=0;i<all.length;i++)if(!seen.has(i)&&(v<0||dist[i]<dist[v]))v=i;
   if(v<0||!Number.isFinite(dist[v]))break;
   if(v===end){while(prev[v]!==0&&prev[v]!==null)v=prev[v];return all[v];}
   seen.add(v);
   for(let j=1;j<all.length;j++)if(!seen.has(j)){
    const score=dist[v]+distance(all[v],all[j]);
    if(score<dist[j]&&clearPath(all[v],all[j])){dist[j]=score;prev[j]=v;}
   }
  }
  return null;
 }
 function startActor(e){
  const home={x:e.sound?-.48:.19,y:1.16,z:3.32},a=new AI({position:home,room,speed:2.21,hearingRadius:9.6,memorySeconds:5.7,
    unseenPace:{creep:.165,delay:2.02,ramp:.84}});
  return {a,home,yaw:Math.PI,stride:0,frozen:false,capture:0,noiseLeft:0,route:null,routeLeft:0,lure:0};
 }
 function session(seed,raw){
  const e=edition(seed);
  return {e,s:restore(raw,e),specter:startActor(e),heardNow:null,crouch:false,investigation:0};
 }
 function act(t,id){
  const s=t.s;
  if(id==="screen-A"||id==="screen-B"){
   if(s.heard)return "set";
   const n=id.endsWith("A")?0:1;s.tested|=1<<n;s.shutter=n;
   t.heardNow=n===t.e.sound?"empty":"beat";
   if(s.tested===3&&t.heardNow==="beat"){s.heard=true;return "breath";}
   return t.heardNow;
  }
  if(id==="tag"&&s.heard&&!s.tag){s.tag=true;return "tagged";}
  if(id==="file"&&s.tag&&!s.filed){s.filed=true;return "filed";}
  if(id==="mess"){s.rags=!s.rags;return s.rags?"folded":"lowered";}
  if(id==="baffle"&&s.heard&&!s.filed&&t.specter.lure<=0){
   const a=t.specter;
   a.lure=3.6;
   a.a.hear({position:{x:1.51,y:1.16,z:1.50},room,kind:"baffle",loudness:3.1});
   return "lure";
  }
  return "blunt";
 }
 function move(t,v,k={},time=0){
  const dt=Math.max(0,Math.min(.12,finite(time))),f=Math.max(-1,Math.min(1,finite(k.forward))),s=Math.max(-1,Math.min(1,finite(k.strafe)));
  v.yaw=(v.yaw+finite(k.turn))%TAU;v.pitch=Math.max(-1.25,Math.min(.98,v.pitch+finite(k.pitch)));
  const speed=t.crouch?.95:k.sprint?2.98:1.91,step=dt*speed/8/Math.max(1,Math.hypot(f,s));
  const dx=step*(f*Math.sin(v.yaw)+s*Math.cos(v.yaw)),dz=step*(f*Math.cos(v.yaw)-s*Math.sin(v.yaw));
  let traveled=0;
  const frozen=t.s.heard&&!t.s.filed&&t.specter.frozen?t.specter.a.position:null;
  const canStand=(x,z)=>{
   if(!stand(x,z))return false;
   if(!frozen)return true;
   const adjacent=Math.hypot(x-frozen.x,z-frozen.z);
   return adjacent>=.358||adjacent>distance(v,frozen);
  };
  for(let i=0;i<8;i++){
   if(canStand(v.x+dx,v.z)){v.x+=dx;traveled+=Math.abs(dx);}
   if(canStand(v.x,v.z+dz)){v.z+=dz;traveled+=Math.abs(dz);}
  }
  if(traveled>.014&&k.sprint&&t.s.heard&&!t.s.filed&&t.specter.noiseLeft<=0){
   t.specter.a.hear({position:{x:v.x,y:1.16,z:v.z},room,kind:"boots",loudness:.9});
   t.specter.noiseLeft=.55;
  }
 }
 const inCover=(t,v)=>t.crouch&&touches(shelter,v.x,v.z);
 function tick(t,v,time){
  if(!t.s.heard||t.s.filed)return "calm";
  const d=Math.max(0,Math.min(.11,finite(time))),q=t.specter,a=q.a,loc=a.position,base={x:v.x,y:v.eyeY,z:v.z};
  const forward={x:Math.sin(v.yaw)*Math.cos(v.pitch),y:Math.sin(v.pitch),z:Math.cos(v.yaw)*Math.cos(v.pitch)};
  const lookout={position:base,forward,fovY:1.19,aspect:Math.min(2.5,Math.max(.66,v.aspect||1.55)),near:.025,far:13};
  q.noiseLeft=Math.max(0,q.noiseLeft-d);q.routeLeft-=d;q.lure=Math.max(0,q.lure-d);
  const cover=inCover(t,v);
  const view=a.update(d,{camera:lookout,flashlight:{enabled:v.lamp,range:6.6,halfAngle:.51},
    hasLineOfSight:sight,player:cover||q.lure>0?{position:null,room}:{position:base,room},
    waypoint:(from,to)=>{
     if(q.routeLeft<=0||!q.route||distance(from,q.route)<.20||!clearPath(from,q.route)){
      q.route=path(from,to);q.routeLeft=.14;
     }
     return q.route||{...from};
    },
    nextPosition:p=>stand(p.x,p.z,caretakerRadius)?{...p,y:1.16}:false});
  q.frozen=view.frozen;
  const shift=distance(loc,view.position);
  if(shift>.00003){q.stride+=shift;q.yaw=Math.atan2(view.position.x-loc.x,view.position.z-loc.z);}
  if(!cover&&!view.frozen&&distance(v,view.position)<.369&&sight({...view.position,y:1.04},base)){
   Object.assign(v,positions(),{lamp:v.lamp,aspect:v.aspect});t.crouch=false;
   t.specter=startActor(t.e);t.specter.capture=q.capture+1;return "retreat";
  }
  return view.pace;
 }
 function pick(t,v){
  const focus=[...shutters,puddle,...(t.s.heard&&!t.s.filed?[t.s.tag?tray:tag,baffle]:[])];
  const f=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
  return focus.flatMap(o=>{
   const s=[o.x-v.x,o.y-v.eyeY,o.z-v.z],d=s.reduce((b,p,i)=>b+p*f[i],0);
   const r=Math.hypot(...s.map((a,i)=>a-d*f[i]));
   return d>.10&&d<1.51&&r<o.limit&&sight({x:v.x,y:v.eyeY,z:v.z},o)?[{o,r}]:[];
  }).sort((a,b)=>a.r-b.r)[0]?.o??null;
 }
 function actor(t){
  if(!t.s.heard||t.s.filed)return null;
  const q=t.specter,a=q.a,k=a.position;
  return {position:{x:k.x,z:k.z},feet:0,yaw:q.yaw,phase:q.stride,frozen:q.frozen,room};
 }
 return Object.freeze({key,room,hall,objects,nurseryBench,tankBench,ironScreen,cupboard,basin,shelter,tag,tray,baffle,puddle,shutters,wallPositions,nodes,start:positions,
  edition,restore,session,stand,sight,clearDrop,clearPath,path,act,move,tick,actor,pick,inCover});
})(typeof module==="object"&&module.exports?require("./EntityAI"):EntityAI);
if(typeof module==="object"&&module.exports)module.exports=Countervoice;
