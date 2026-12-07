/* This is the geometry of a found stage cue prop, not player damage.
 * The long upright is carried level by the marked grip. */
"use strict";
const FlyLoftCueBaton=(S=>{
const TAU=2*Math.PI,half=.88,breadth=.043,yOffset=1.08;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const finite=(v)=>v&&[v.x,v.y,v.z,v.angle].every(Number.isFinite);
const ends=p=>{
 if(!finite(p))return null;
 const dx=Math.sin(p.angle)*half,dz=Math.cos(p.angle)*half,y=p.y+yOffset;
 return [{x:p.x-dx,y,z:p.z-dz},{x:p.x+dx,y,z:p.z+dz}];
};
function volumeHit(a,b,q){
 if(a.y+breadth<q.y0||a.y-breadth>q.y1)return false;
 let t0=0,t1=1;
 for(const k of ["x","z"]){
   const d=b[k]-a[k],l=q[k+"0"]-breadth,h=q[k+"1"]+breadth;
   if(Math.abs(d)<1e-8){if(a[k]<l||a[k]>h)return false;continue;}
   const p=(l-a[k])/d,n=(h-a[k])/d;
   t0=Math.max(t0,Math.min(p,n));t1=Math.min(t1,Math.max(p,n));if(t1<=t0)return false;
 }
 return t1>t0;
}
function clear(p){
 const e=ends(p);if(!e)return false;
 const {x0,x1,z0,z1}=S.bounds;
 if(e.some(p=>p.x<x0+breadth||p.x>x1-breadth||p.z<z0+breadth||p.z>z1-breadth))return false;
 return !S.solids.some(o=>volumeHit(e[0],e[1],o));
}
function sweep(from,to){
 if(!finite(from)||!finite(to)||!clear(from))return from;
 const d=wrap(to.angle-from.angle),distance=Math.hypot(to.x-from.x,to.y-from.y,to.z-from.z);
 if(distance>.37||Math.abs(d)>.49)return from;
 const n=Math.max(1,Math.ceil((distance+half*Math.abs(d))/.027));
 let here=from;
 for(let i=1;i<=n;i++){
   const key=i/n,m=(a,b)=>a+(b-a)*key;
   const p={...to,x:m(from.x,to.x),y:m(from.y,to.y),z:m(from.z,to.z),angle:(from.angle+d*key+TAU)%TAU};
   if(!clear(p))break;
   here=p;
 }
 return here;
}
return Object.freeze({ends,clear,sweep,half});
})(typeof module==="object"&&module.exports?require("./FlyLoftFloor"):FlyLoftFloor);
if(typeof module==="object"&&module.exports)module.exports=FlyLoftCueBaton;
