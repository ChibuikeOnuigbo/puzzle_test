/* A dressing screen is a full-height obstacle, not a flat foreground decal. */
"use strict";
const FoldingScreen=(()=>{
 const point=(x,z)=>Object.freeze({x,z}),p=point(.93,.97),length=1.37,half=.065;
 const stops=Object.freeze([0,Math.PI*.39,Math.PI*.76]);
 const sub=(a,b)=>point(a.x-b.x,a.z-b.z),dot=(a,b)=>a.x*b.x+a.z*b.z;
 const cross=(a,b)=>a.x*b.z-a.z*b.x;
 const valid=k=>k&&Number.isFinite(k.x)&&Number.isFinite(k.z);
 const end=theta=>point(p.x+Math.cos(theta)*length,p.z+Math.sin(theta)*length);
 function distance(k,a,b){
   const u=sub(b,a),v=sub(k,a),t=Math.max(0,Math.min(1,dot(u,v)/dot(u,u)));
   return Math.hypot(v.x-u.x*t,v.z-u.z*t);
 }
 const at=angle=>Number.isFinite(angle)?{from:p,to:end(angle),thickness:half*2}:null;
 const pose=i=>Number.isInteger(i)&&i>=0&&i<stops.length?at(stops[i]):null;
 function touchesAngle(angle,k,r=.18){
   const q=at(angle);
   return Boolean(q&&valid(k)&&Number.isFinite(r)&&r>=0&&distance(k,q.from,q.to)<=half+r);
 }
 function lineAngle(angle,a,b,extra=0){
   const q=at(angle);
   if(!q||!valid(a)||!valid(b))return false;
   const u=sub(b,a),v=sub(q.to,q.from),w=sub(q.from,a),d=cross(u,v);
   if(Math.abs(d)>1e-10){
     const t=cross(w,v)/d,s=cross(w,u)/d;
     if(t>=0&&t<=1&&s>=0&&s<=1)return true;
   }
   if(Math.hypot(u.x,u.z)<1e-9)return touchesAngle(angle,a,extra);
   return Math.min(distance(a,q.from,q.to),distance(b,q.from,q.to),distance(q.from,a,b),distance(q.to,a,b))<=half+extra;
 }
 function canFold(source,dest,people){
   if(!pose(source)||!pose(dest)||Math.abs(source-dest)!==1||!Array.isArray(people)||
      people.some(v=>!valid(v)||!Number.isFinite(v.radius)||v.radius<0))return false;
   const a=stops[source],b=stops[dest],steps=Math.ceil(length*Math.abs(a-b)/.014);
   // Inflate by the maximum half-step motion to remain conservative between samples.
   const margin=length*Math.abs(a-b)/(2*steps);
   for(let s=0;s<=steps;s++){
     const q=end(a+(b-a)*s/steps);
     if(people.some(v=>distance(v,p,q)<=half+v.radius+margin))return false;
   }
   return true;
 }
 const touches=(i,k,r)=>touchesAngle(stops[i],k,r);
 const line=(i,a,b,r)=>lineAngle(stops[i],a,b,r);
 return Object.freeze({pose,at,stops,touches,touchesAngle,line,lineAngle,canFold});
})();
if(typeof module==="object"&&module.exports)module.exports=FoldingScreen;
