/* Rear-mounted theatre seat; the same transform drives the visible
 * cushion, latch, contact sweep and sight tests. World-space geometry. */
"use strict";
const GallerySeatHinge=(()=>{
const half=.255,length=.525,thick=.073,up=1.445,down=0;
const sat=(x,a,b)=>Math.min(b,Math.max(a,x));
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const rig=(s,a)=>{
 if(!finite(s)||!Number.isFinite(a))return null;
 const t=sat(a,down,up),c=Math.cos(t),n=Math.sin(t);
 const local=(u,v,w)=>({x:s.x+u,y:s.y+n*v+c*w,z:s.z+c*v-n*w});
 return {angle:t,c,n,local};
};
function corners(s,a){
 const f=rig(s,a);if(!f)return [];
 const out=[];
 for(const u of [-half,half])for(const v of [0,length])for(const w of [-thick*.5,thick*.5])out.push(f.local(u,v,w));
 return out;
}
const axis=(a,b)=>({x:b.x-a.x,y:b.y-a.y,z:b.z-a.z});
function hitBox(p,q,ranges){
 const delta=axis(p,q);let lo=0,hi=1;
 for(const k of ["x","y","z"]){
   const [a,b]=ranges[k],v=delta[k],d=p[k];
   if(Math.abs(v)<1e-8){if(d<a||d>b)return false;continue;}
   const r=(a-d)/v,s=(b-d)/v;
   lo=Math.max(lo,Math.min(r,s));hi=Math.min(hi,Math.max(r,s));if(lo>hi)return false;
 }
 return true;
}
function localPoint(s,f,p){
 const y=p.y-s.y,z=p.z-s.z;
 return {x:p.x-s.x,y:y*f.n+z*f.c,z:y*f.c-z*f.n};
}
function visibleThrough(s,a,p,q){
 const f=rig(s,a);if(!f||!finite(p)||!finite(q))return false;
 return !hitBox(localPoint(s,f,p),localPoint(s,f,q),
  {x:[-half,half],y:[0,length],z:[-thick/2,thick/2]});
}
function intersects(s,a,body,gap=0){
 const f=rig(s,a);
 if(!f||!finite(body)||!Number.isFinite(body.r)||!Number.isFinite(body.h)||body.r<.055||body.r>.45||body.h<=.11)return true;
 // Transform the body's vertical spine into the cushion axes. Expand
 // bounds by radius to conservatively account for the capsule edge.
 const p=localPoint(s,f,{x:body.x,y:body.y,z:body.z}),
       q=localPoint(s,f,{x:body.x,y:body.y+body.h,z:body.z}),r=body.r+gap;
 return hitBox(p,q,{x:[-half-r,half+r],y:[-r,length+r],z:[-thick/2-r,thick/2+r]});
}
function sweep(s,from,to,collision=[]){
 if(!Array.isArray(collision)||!rig(s,from)||!rig(s,to))return null;
 const a=sat(from,down,up),b=sat(to,down,up),N=Math.max(1,Math.ceil(Math.abs(b-a)/.018)),
   easing=.010;
 if(collision.some(r=>intersects(s,a,r,easing)))return null;
 for(let j=1;j<=N;j++){
  const phi=a+(b-a)*j/N;
  if(collision.some(r=>intersects(s,phi,r,easing)))return null;
 }
 return b;
}
return Object.freeze({up,down,half,length,rig,corners,sweep,intersects,visibleThrough});
})();
if(typeof module==="object"&&module.exports)module.exports=GallerySeatHinge;
