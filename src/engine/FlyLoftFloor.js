/*  connected real elevations with a usable undercroft.
 * All source coordinates are world-space metres, not painter sort keys. */
"use strict";
const FlyLoftFloor=(()=>{
 const W=Object.freeze({x0:-3.05,x1:3.05,z0:-3.70,z1:3.27});
 const tread=.305,rise=.204,count=12,radius=.175,crown=count*rise,body=1.76;
 const steps=Array.from({length:count},(_,i)=>Object.freeze({
  id:"tread-"+i,x0:-2.67,x1:-1.45,z0:-2.505+i*tread,z1:-2.505+(i+1)*tread,y:(i+1)*rise
 }));
 const deck=Object.freeze({id:"mezzanine",x0:-2.67,x1:2.62,z0:1.155,z1:3.16,y:crown,thickness:.18});
 const floor=Object.freeze({id:"floor",...W,y:0});
 const slab=(x0,x1,z0,z1,y0,y1,id)=>Object.freeze({x0,x1,z0,z1,y0,y1,id});
 const turn=Object.freeze([
  ...steps.flatMap((s,i)=>[
    slab(-2.733,-2.668,s.z0,s.z1,0,s.y+1.11,"stair outer "+i),
    slab(-1.452,-1.387,s.z0,s.z1,0,s.y+1.11,"stair inner "+i)
  ]),
  slab(-1.452,2.62,1.155,1.247,crown,crown+1.12,"deck rail (front)"),
  slab(2.535,2.62,1.155,3.16,crown,crown+1.12,"deck rail (end)"),
  slab(-2.735,-2.67,1.155,3.16,crown,crown+1.12,"deck rail (west)"),
  slab(-2.67,2.62,3.067,3.16,crown,crown+1.12,"deck rail (back)"),
  slab(-.44,.35,-.72,.84,0,2.06,"floor trap housing"),
  slab(1.14,1.70,2.23,2.72,crown,crown+2.02,"crank cabinet")
 ]);
 const solids=Object.freeze([
  ...turn,
  ...steps.map(k=>slab(k.x0,k.x1,k.z0,k.z1,0,k.y,k.id)),
  slab(deck.x0,deck.x1,deck.z0,deck.z1,deck.y-deck.thickness,deck.y,deck.id)
 ]);
 const inside=(s,x,z)=>x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1;
 const hit=(s,x,z,r)=>x+r>s.x0&&x-r<s.x1&&z+r>s.z0&&z-r<s.z1;
 const collide=(s,x,z,r,y,other)=>hit(s,x,z,r)&&(s.y1>y+.005&&s.y0<y+other-.002);
 const groundAt=(x,z)=>inside(deck,x,z)?[deck,floor]:[...steps.filter(s=>inside(s,x,z)),floor];
 function land(pos,x,z,{r=radius,h=body,maxStep=.225,drop=.226}={}){
   if(![pos?.x,pos?.y,pos?.z,x,z,r,h,maxStep,drop].every(Number.isFinite)||r<.07||r>.38||h<.64||h>2.04||
       maxStep<0||maxStep>.225||drop<0||drop>.23||!inside(W,x-r,z-r)||!inside(W,x+r,z+r))return null;
   const valid=groundAt(x,z).filter(s=>s.y-pos.y>=-drop&&s.y-pos.y<=maxStep).sort((a,b)=>b.y-a.y);
   for(const s of valid){
     if(solids.some(o=>{
       // Riser corner allowance only applies in the defined stair lane
       // and when the actor is level with the next tread, never for walls.
       if(o.id.startsWith("tread-")&&o.y1-ySafe(s)<=maxStep&&x>=o.x0+r&&x<=o.x1-r)return false;
       return collide(o,x,z,r,s.y,h);
     }))continue;
     return {x,y:s.y,z,support:s.id};
   }
   return null;
 }
 const ySafe=s=>s.y+.0005;
 function move(p,dx,dz,options){
   if(![dx,dz].every(Number.isFinite)||Math.hypot(dx,dz)>.38)return p;
   let v=p;
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.026));
   for(let i=0;i<n;i++){
     const X=v.x+dx/n,Z=v.z+dz/n;
     v=land(v,X,Z,options)||land(v,X,v.z,options)||land(v,v.x,Z,options)||v;
   }
   return v;
 }
 function occluded(a,b){
   if(![a?.x,a?.y,a?.z,b?.x,b?.y,b?.z].every(Number.isFinite))return true;
   // Physical line-of-sight on real slab faces, with finite segment depth.
   return solids.some(s=>{
     let low=.001,high=.999;
     for(const axis of ["x","y","z"]){
       const d=b[axis]-a[axis],u=s[axis+"0"],v=s[axis+"1"];
       if(Math.abs(d)<1e-9){if(a[axis]<u||a[axis]>v)return false;continue;}
       const p=(u-a[axis])/d,q=(v-a[axis])/d;
       low=Math.max(low,Math.min(p,q));high=Math.min(high,Math.max(p,q));if(high<=low)return false;
     }
     return high>low;
   });
 }
 return Object.freeze({bounds:W,steps,deck,floor,solids,land,move,occluded,groundAt,radius,body});
})();
if(typeof module==="object"&&module.exports)module.exports=FlyLoftFloor;
