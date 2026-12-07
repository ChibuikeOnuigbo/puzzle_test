/* Reversible sightline and floor model for the Prompter's Pit prototype.
 * No navigation route depends on evidence, felt position, fog or an entity. */
"use strict";
const PromptFloor=(()=>{
const P=(x,y,z)=>({x,y,z});
const B=Object.freeze({x0:-4.05,x1:4.08,z0:-3.91,z1:3.97});
const slab=(id,x0,x1,z0,z1,h)=>Object.freeze({id,x0,x1,z0,z1,h});
const masses=Object.freeze([
 slab("pipe-plinth",2.64,3.98,-2.67,2.97,.97),
 slab("prompt-back",-.93,1.18,-.22,.27,1.98),
 slab("bookcase",-3.91,-2.31,.76,1.84,1.88),
 slab("watch-tube",-1.21,-.69,2.13,2.66,2.18),
 slab("counter",-.88,.73,-3.68,-3.20,.83),
 slab("felt rack",-3.83,-3.50,-1.25,-.71,1.83)
]);
const exit=Object.freeze([{id:"gallery",p:P(-2.79,1.22,B.z0),foot:P(-2.79,0,-3.59)},
 {id:"dock",p:P(3.35,1.19,B.z1),foot:P(3.35,0,3.66)}]);
const horns=Object.freeze(Array.from({length:4},(_,i)=>({id:"horn"+i,p:P(2.68,1.27,-2.03+i*1.46),
 foot:P(2.30,0,-2.03+i*1.46)})));
const grips=Object.freeze([{id:"return0",p:P(-3.46,1.05,-2.39),foot:P(-3.15,0,-2.39)},
 {id:"return1",p:P(-3.70,.99,.54),foot:P(-3.34,0,.29)}]);
const record=Object.freeze({id:"receipt",p:P(-.10,1.24,-3.26),foot:P(-.10,0,-2.86)});
const rack=Object.freeze({id:"felt",p:P(-3.46,1.06,-.98),foot:P(-3.12,0,-.98)});
const bound=(p,r)=>p&&[p.x,p.y,p.z,r].every(Number.isFinite)&&r>=.055&&r<=.45&&
 p.x-r>B.x0&&p.x+r<B.x1&&p.z-r>B.z0&&p.z+r<B.z1;
const collides=(p,r,b)=>p.x+r>=b.x0&&p.x-r<=b.x1&&p.z+r>=b.z0&&p.z-r<=b.z1;
const floor=(p,r=.176)=>bound(p,r)&&!masses.some(b=>collides(p,r,b));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function swept(a,b,r=.176){
 if(!floor(a,r)||!floor(b,r))return false;
 // Check continuous segment/capsule-envelope overlap. A few samples can
 // skip a narrow interval at a furniture corner, leaving queued feet stuck.
 return !masses.some(m=>{
  let near=0,far=1;
  for(const axis of ["x","z"]){
   const lo=m[axis+"0"]-r,hi=m[axis+"1"]+r,base=a[axis],delta=b[axis]-base;
   if(Math.abs(delta)<1e-9){if(base<lo||base>hi)return false;continue;}
   const u=(lo-base)/delta,v=(hi-base)/delta;
   near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v));
   if(near>far)return false;
  }
  return near<=far;
 });
}
// Both 0.75 m paths around the centered prompt wall remain physical.
// In the broader room, corners join so an initial specific wall is never
// bypassed by an artificial teleport or a deleted nearest perch.
const waypoint=Object.freeze([
  ...exit.map(x=>x.foot),P(-2.04,0,-2.70),P(1.95,0,-2.71),P(1.95,0,.56),
  P(-1.69,0,-.48),P(-1.69,0,.54),P(1.91,0,2.84),P(-1.55,0,2.91),
  P(1.90,0,3.66),P(-1.52,0,3.64),...horns.map(h=>h.foot),...grips.map(g=>g.foot),
  rack.foot,record.foot
]);
function path(a,b,r=.176){
 if(swept(a,b,r))return [b];
 const ns=[a,b,...waypoint.filter(x=>floor(x,r))],d=Array(ns.length).fill(Infinity),last=Array(ns.length).fill(-1),done=new Set();d[0]=0;
 while(done.size<ns.length){
  let i=-1;
  for(let j=0;j<ns.length;j++)if(!done.has(j)&&(i<0||d[j]<d[i]))i=j;
  if(i<0||!Number.isFinite(d[i]))break;
  if(i===1){const p=[];while(i>0){p.unshift(ns[i]);i=last[i];}return p;}
  done.add(i);
  for(let j=1;j<ns.length;j++){
   if(done.has(j))continue;
   const c=dist(ns[i],ns[j])+d[i];
   if(c>=d[j]||!swept(ns[i],ns[j],r))continue;
   d[j]=c;last[j]=i;
  }
 }
 return null;
}
function blocked(a,b){
 return masses.some(o=>{
   let lo=.001,hi=.998;
   for(const k of ["x","y","z"]){
    const low=k==="y"?0:o[k+"0"],high=k==="y"?o.h:o[k+"1"],d=b[k]-a[k];
    if(Math.abs(d)<1e-8){if(a[k]<low||a[k]>high)return false;continue;}
    const u=(low-a[k])/d,v=(high-a[k])/d;
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
    if(hi<=lo)return false;
   }
   return hi>lo;
 });
}
function visible(x,y){
 return [x?.x,x?.y,x?.z,y?.x,y?.y,y?.z].every(Number.isFinite)&&!blocked(x,y);
}
return Object.freeze({B,masses,exit,horns,grips,record,rack,floor,swept,path,visible});
})();
if(typeof module==="object"&&module.exports)module.exports=PromptFloor;
