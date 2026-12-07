/* Native first-person crossing: use the same lantern edge as the illustrated court. */
"use strict";
const ServiceCourtSpatial=(C=>{
 const lay=Object.freeze([Object.freeze({room:"yard",x0:-4.72,z0:-.30,x1:4.72,z1:6.88})]);
 const radius=.18,eye=1.57;
 const start=Object.freeze({x:0,z:6.48,yaw:Math.PI,pitch:0,room:"shelter",lamp:false});
 const box=(name,x,y,z,X,Y,Z)=>Object.freeze({name,x0:x,y0:y,z0:z,x1:X,y1:Y,z1:Z});
 const railX=Object.freeze([-1.04,.37,1.72]);
 const fixed=Object.freeze([
   box("oak",-4.52,0,4.71,-4.11,2.50,6.62),
   box("stone",-4.58,0,.32,-3.99,1.04,2.09),
   box("oak",4.11,0,5.71,4.56,2.35,6.81),
   box("stone",3.90,0,-.21,4.48,1.36,1.04),
   ...C.lanes.map(x=>box("stone",x-.48,0,1.92,x+.48,.86,2.29)),
   ...railX.map(x=>box("iron",x-.065,0,5.76,x+.065,1.62,5.85))
 ]);
 const floor=(s,x,z)=>x>=lay[0].x0&&x<=lay[0].x1&&z>=lay[0].z0&&z<=lay[0].z1?"yard":null;
 const zone=z=>z>5.6?"shelter":z<2.8?"curb":"crossing";
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const occ=(x,z,r,b)=>Math.hypot(x-clamp(x,b.x0,b.x1),z-clamp(z,b.z0,b.z1))<r;
 const screen=(s)=>{
   const x=s.screen<0?-3.65:s.edition.locks[s.screen];
   return box("screen",x-C.half,0,C.screenZ-.075,x+C.half,2.35,C.screenZ+.075);
 };
 const solids=s=>[...fixed,screen(s)];
 function fit(s,p,r=radius,h=1.74){
   if(!p||![p.x,p.z].every(Number.isFinite)||!floor(s,p.x-r,p.z-r)||!floor(s,p.x+r,p.z+r))return false;
   return !solids(s).some(b=>b.y0<h&&occ(p.x,p.z,r,b));
 }
 function clear(s,a,b){
   const count=Math.max(1,Math.ceil(distance(a,b)/.055));
   for(let n=0;n<=count;n++)if(!fit(s,{x:a.x+(b.x-a.x)*n/count,z:a.z+(b.z-a.z)*n/count}))return false;
   return true;
 }
 function ray(s,a,b){
   return !solids(s).some(o=>{
     let start=.001,end=.999;
     for(const [k,lo,hi] of [["x",o.x0,o.x1],["y",o.y0,o.y1],["z",o.z0,o.z1]]){
       const d=b[k]-a[k];if(Math.abs(d)<1e-8){if(a[k]<=lo||a[k]>=hi)return false;continue;}
       const u=(lo-a[k])/d,v=(hi-a[k])/d;
       start=Math.max(start,Math.min(u,v));end=Math.min(end,Math.max(u,v));
       if(start>=end)return false;
     }
     return true;
   });
 }
 const fresh=()=>({...start});
 const curb=(i)=>({x:C.lanes[i],z:2.56,yaw:Math.PI,pitch:0,room:"curb",lamp:false});
 const findLane=x=>C.lanes.findIndex(n=>Math.abs(x-n)<.64);
 const target=(s)=>({name:"sash",label:"Take the torn sash",x:C.lanes[s.edition.trail],y:1.40,z:2.28,r:.27});
 const controls=Object.freeze(C.lanes.map((_,i)=>Object.freeze({name:"rail"+i,label:"Slide screen to the "+C.names[i].toLowerCase()+" stop",x:railX[i],y:1.52,z:5.884,r:.24})));
 function pick(s,v){
   const from={x:v.x,y:eye,z:v.z},t=Math.cos(v.pitch),dir={x:Math.sin(v.yaw)*t,y:Math.sin(v.pitch),z:Math.cos(v.yaw)*t};
   const candidates=v.z>5.6&&s.side<0?controls:(!s.filed&&s.side===s.edition.trail?[target(s)]:[]);
   return candidates.flatMap(q=>{
     if(distance(q,v)>1.46||!ray(s,from,q))return [];
     const x=q.x-v.x,z=q.z-v.z,y=q.y-eye,d=x*dir.x+y*dir.y+z*dir.z;
     return d>0&&x*x+y*y+z*z-d*d<q.r*q.r?[{...q,d}]:[];
   }).sort((a,b)=>a.d-b.d)[0]||null;
 }
 function move(s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   v.yaw=((v.yaw||0)+(input.turn||0)+Math.PI*2)%(Math.PI*2);
   v.pitch=clamp((v.pitch||0)+(input.pitch||0),-.91,.91);
   const f=clamp(input.forward||0,-1,1),r=clamp(input.strafe||0,-1,1),sy=Math.sin(v.yaw),cy=Math.cos(v.yaw);
   const scale=Math.min(.085,dt)*(input.sprint?2.13:1.68)/Math.max(1,Math.hypot(f,r));
   const x=v.x+(sy*f-cy*r)*scale,z=v.z+(cy*f+sy*r)*scale;
   if(clear(s,v,{x,z})){v.x=x;v.z=z;}
   else{
     if(clear(s,v,{x,z:v.z}))v.x=x;
     if(clear(s,v,{x:v.x,z}))v.z=z;
   }
   v.room=zone(v.z);
   return v;
 }
 function step(s,v){
   if(s.filed)return null;
   if(v.room==="crossing"&&!C.obscured(s.edition,s.screen,v.x,v.z))return "caught";
   if(v.room==="curb"&&s.side<0){
     const lane=findLane(v.x);
     if(!C.safe(s.edition,s.screen,lane))return "caught";
     s.side=lane;return lane===s.edition.trail?"trail":"dry";
   }
   if(v.room==="shelter"&&s.side>=0&&!s.filed){s.side=-1;return "back";}
   return null;
 }
 function clean(s,raw){
   if(!raw||![raw.x,raw.z,raw.yaw,raw.pitch].every(Number.isFinite)||!fit(s,raw))return s.side>=0?curb(s.side):fresh();
   const room=zone(raw.z);
   if(room==="crossing"&&!C.obscured(s.edition,s.screen,raw.x,raw.z)||room==="curb"&&s.side<0)
     return s.side>=0?curb(s.side):fresh();
   return {x:raw.x,z:raw.z,yaw:raw.yaw,pitch:clamp(raw.pitch,-.91,.91),room,lamp:raw.lamp===true};
 }
 return Object.freeze({layout:lay,box,controls,start,fresh,curb,floor,zone,screen,solids,fit,clear,ray,move,pick,step,clean,target});
})(typeof ServiceCourt==="undefined"?require("./ServiceCourt"):ServiceCourt);
if(typeof module!=="undefined"&&module.exports)module.exports=ServiceCourtSpatial;
