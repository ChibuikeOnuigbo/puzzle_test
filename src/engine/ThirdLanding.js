"use strict";
const ThirdLanding=(AI=>{
 const key="third-landing",parent="tubeend",office="thirdlanding",room="casefreight",tau=Math.PI*2;
 const hall=Object.freeze({x0:-3.75,x1:3.75,z0:-3.85,z1:3.9});
 const box=(x0,x1,z0,z1,h,kind)=>Object.freeze({x0,x1,z0,z1,h,kind});
 const racks=Object.freeze([box(-.95,.74,-.95,.94,2.18,"rack"),box(1.93,3.69,.45,1.41,2.41,"rack"),
   box(-3.54,-1.95,-2.37,-1.83,1.35,"bench"),box(-3.57,3.58,3.19,3.76,.98,"cage")]);
 const caseSolids=Object.freeze([-2.64,0,2.64].map(x=>box(x-.61,x+.61,3.134,3.72,1.63,"case")));
 const obstacles=Object.freeze([...racks,...caseSolids]);
 const cover=box(-3.47,-2.23,-3.55,-2.55,1.35,"cover");
 const pos=(x,y,z)=>({x,y,z});
 const standAt=(x,z)=>({x,z,y:1.08});
 const touch=(b,x,z,r=0)=>x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r;
 const radius=.18,guardRadius=.265,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const fin=n=>Number.isFinite(n)?n:0,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const home=Object.freeze(pos(2.94,1.08,1.77));
 const owns=id=>id===office||id===room;
 const links=(a,b,on)=>a===parent&&b===office?on===true:a===office&&(b===parent||b===room)||a===room&&b===office;
 const start=()=>({x:-1.28,z:-3.21,eyeY:1.58,yaw:.02,pitch:0,lamp:true,room});
 const targets=Object.freeze([-2.64,0,2.64].map((x,i)=>Object.freeze({id:"case-"+i,x,y:1.22,z:3.113,label:"Check under the luggage label",reach:.21})));
 const plans=Object.freeze({id:"plans",x:3.714,y:1.23,z:2.47,label:"Enter the plan closet",reach:.45});
 const door=Object.freeze({id:"back",x:-1.28,y:1.22,z:-3.7,label:"Return to the dispatch desk",reach:.5});
 function edition(seed){
  const n=Math.abs(Math.trunc(fin(Number(seed))))%100000,target=n%3,a=Math.floor(n/3)%3,b=Math.floor(n/9)%3;
  const correct=[a,b],left=[(a+1)%3,b],right=[a,(b+2)%3];
  const order=[null,null,null];order[target]=correct;order[(target+1)%3]=left;order[(target+2)%3]=right;
  return {order,target,correct};
 }
 function restore(raw,e){
   const tag=raw?.tag===e.target?e.target:null;
   return {tag,kept:tag!==null&&raw?.kept===true};
 }
 const floor=(x,z,r=radius)=>[x,z].every(Number.isFinite)&&touch(hall,x,z,-r)&&!obstacles.some(b=>touch(b,x,z,r));
 function rayHits(a,b,r=0,height=true){
   if(!a||!b)return true;
   return obstacles.some(o=>{
    let lo=.004,hi=.997;
    for(const [k,min,max] of [["x",o.x0-r,o.x1+r],["z",o.z0-r,o.z1+r],...(height?[["y",0,o.h]]:[])]){
     const d=b[k]-a[k];
     if(Math.abs(d)<1e-8){if(a[k]<=min||a[k]>=max)return false;continue;}
     const u=(min-a[k])/d,v=(max-a[k])/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
     if(lo>hi)return false;
    }
    return true;
   });
 }
 const sight=(a,b)=>!rayHits(a,b);
 const walk=(a,b,r=radius)=>floor(a.x,a.z,r)&&floor(b.x,b.z,r)&&!rayHits(a,b,r,false);
 const refuge=(t,p)=>t.crouch&&touch(cover,p.x,p.z)&&!sight(t.w.unit.position,{x:p.x,z:p.z,y:.72});
 function watch(){
   return {unit:new AI({position:home,room,speed:2.24,hearingRadius:8.2,memorySeconds:4.6,unseenPace:{creep:.185,delay:2,ramp:.9}}),
     yaw:Math.PI,distance:0,frozen:false,clock:0,way:null};
 }
 const setup=(seed,raw)=>{const e=edition(seed);return {e,s:restore(raw,e),w:watch(),crouch:false,pursuing:false,caught:0,wake:0};};
 const turns=[[-2.42,1.15],[-1.34,1.39],[.98,1.3],[1.34,-1.34],[-1.27,-1.43],[-1.39,-2.52],[-1.22,2.65],[1.53,2.7],[1.44,-.21]].map(([x,z])=>standAt(x,z));
 function route(from,to){
   if(walk(from,to,guardRadius))return to;
   const pts=[from,...turns,to],ds=pts.map((_,i)=>i?Infinity:0),seen=new Set(),parent=pts.map(()=>0);
   while(seen.size<pts.length){
    let n=-1;for(let i=0;i<pts.length;i++)if(!seen.has(i)&&(n<0||ds[i]<ds[n]))n=i;
    if(n<0||!Number.isFinite(ds[n]))return null;
    if(n===pts.length-1){while(parent[n]!==0)n=parent[n];return pts[n];}
    seen.add(n);
    for(let j=1;j<pts.length;j++)if(!seen.has(j)){
     const d=ds[n]+dist(pts[n],pts[j]);if(d<ds[j]&&walk(pts[n],pts[j],guardRadius)){ds[j]=d;parent[j]=n;}
    }
   }
   return null;
 }
 function move(t,v,k={},dt=0){
   v.yaw=(v.yaw+fin(k.turn))%tau;v.pitch=clamp(v.pitch+fin(k.pitch),-1.12,1.02);
   const f=clamp(fin(k.forward),-1,1),s=clamp(fin(k.strafe),-1,1),
     d=clamp(fin(dt),0,.12)*(t.crouch?1.02:k.sprint?2.91:1.85)/8/Math.max(1,Math.hypot(f,s));
   const dx=d*(f*Math.sin(v.yaw)+s*Math.cos(v.yaw)),dz=d*(f*Math.cos(v.yaw)-s*Math.sin(v.yaw));
   const g=t.w.unit.position;
   const clear=(x,z)=>floor(x,z)&&(t.s.kept||Math.hypot(x-g.x,z-g.z)>.33||Math.hypot(x-g.x,z-g.z)>dist(v,g));
   for(let j=0;j<8;j++){
    if(clear(v.x+dx,v.z))v.x+=dx;
    if(clear(v.x,v.z+dz))v.z+=dz;
   }
 }
 function tick(t,v,dt){
   if(t.s.kept||!t.pursuing)return "calm";
   const d=clamp(fin(dt),0,.11),w=t.w,guard=w.unit,prev={...guard.position},p=pos(v.x,v.eyeY,v.z),c=refuge(t,v);
   const f={x:Math.sin(v.yaw)*Math.cos(v.pitch),y:Math.sin(v.pitch),z:Math.cos(v.yaw)*Math.cos(v.pitch)};
   w.clock-=d;t.wake=Math.max(0,t.wake-d);
   const report=guard.update(d,{
    camera:{position:p,forward:f,fovY:1.164,aspect:clamp(v.aspect||1.57,.66,2.5),near:.055,far:12},
    flashlight:{enabled:v.lamp,range:7.5,halfAngle:.54},hasLineOfSight:sight,player:c?{position:null,room}:{position:p,room},
    waypoint(from,to){
     if(w.clock<=0||!w.way||dist(w.way,from)<.17||!walk(from,w.way,guardRadius)){
      w.way=route(from,{...to,y:1.08});w.clock=.15;
     }
     return w.way||from;
    },nextPosition:p=>floor(p.x,p.z,guardRadius)?{...p,y:1.08}:false});
   w.frozen=report.frozen;
   const len=dist(prev,report.position);if(len>1e-5){w.distance+=len;w.yaw=Math.atan2(report.position.x-prev.x,report.position.z-prev.z);}
   if(t.wake===0&&!c&&!report.frozen&&dist(report.position,p)<.42&&sight(report.position,p)){
    t.caught++;t.w=watch();t.crouch=false;Object.assign(v,start(),{lamp:v.lamp});return "retreat";
   }
   return report.pace;
 }
 function use(t,id,native=false){
   if(id==="file"&&t.s.tag!==null&&!t.s.kept){t.s.kept=true;return "filed";}
   if(!/^case-[0-2]$/.test(id)||t.s.tag!==null)return "";
   const i=Number(id.slice(-1));
   if(i!==t.e.target)return "empty";
   t.s.tag=i;t.pursuing=native;t.wake=native?.60:0;return "tagged";
 }
 function target(t,v){
   const origin=pos(v.x,v.eyeY,v.z),dir=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
   return [door,plans,...(t.s.tag===null?targets:[])].flatMap(o=>{
    const r=[o.x-v.x,o.y-v.eyeY,o.z-v.z],along=r.reduce((n,x,i)=>n+x*dir[i],0);
    const offset=Math.hypot(...r.map((x,i)=>x-along*dir[i]));
    return along>.09&&along<1.52&&offset<o.reach&&sight(origin,o)?[{o,offset}]:[];
   }).sort((a,b)=>a.offset-b.offset)[0]?.o??null;
 }
 const actor=t=>t.pursuing&&!t.s.kept?{room,position:t.w.unit.position,distance:t.w.distance,facing:t.w.yaw,frozen:t.w.frozen}:null;
 return Object.freeze({key,parent,office,room,hall,racks,caseSolids,cover,home,targets,door,plans,owns,links,start,edition,restore,floor,sight,walk,refuge,route,setup,move,tick,use,target,actor});
})(typeof module==="object"&&module.exports?require("./EntityAI"):EntityAI);
if(typeof module==="object"&&module.exports)module.exports=ThirdLanding;
