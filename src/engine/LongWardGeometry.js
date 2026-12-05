/* Bed parts share the pass/shelter/drag geometry; no drawn fake cover. */
"use strict";
const LongWardGeometry=(()=>{
const X=[-1.39,0,1.39], floor={x0:-2.75,x1:2.75,z0:-1.65,z1:3.65};
const radius=.23, standing=1.62,crouched=.58;
const alcove={x0:1.53,x1:2.72,z0:3.01,z1:3.61,y0:.7,y1:.91};
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const between=(v,lo,hi)=>v>=lo&&v<=hi;
function bed(i){
 if(!Number.isInteger(i)||!Object.hasOwn(X,i))return null;
 const x=X[i],z=.90,w=1.26,l=1.98,h=.84,rail=.67,leg=.11;
 return {x,z,w,l,h,rail,parts:[
  {kind:"mattress",x0:x-w/2,x1:x+w/2,z0:z-l/2,z1:z+l/2,y0:rail,y1:h},
  ...[-1,1].flatMap(dx=>[-1,1].map(dz=>{
    const xx=x+dx*(w/2-leg*1.1),zz=z+dz*(l/2-leg*1.22);
    return {kind:"leg",x0:xx-leg,x1:xx+leg,z0:zz-leg,z1:zz+leg,y0:0,y1:rail};
  }))
 ]};
}
function touching(a,b,rad){
 return between(a.x,b.x0-rad,b.x1+rad)&&between(a.z,b.z0-rad,b.z1+rad);
}
function pass(st,pose){
 if(!valid(pose)||!between(pose.x,floor.x0+radius,floor.x1-radius)||!between(pose.z,floor.z0+radius,floor.z1-radius))return false;
 if(!st.crossed&&pose.z>2.84)return false;
 const h=pose.duck?crouched:standing;
 return !!bed(st.bed)&&!bed(st.bed).parts.some(o=>o.y0<h&&touching(pose,o,radius))&&
   !(st.crossed&&alcove.y0<h&&touching(pose,alcove,radius));
}
function shelter(st,pose){
 const b=bed(st.bed);
 return !!b&&pose.duck&&pass(st,pose)&&(touching(pose,b.parts[0],-.19)||st.crossed&&touching(pose,alcove,-.13));
}
function walk(st,pose,dx,dz,delta){
 if(!pass(st,pose)||![dx,dz,delta].every(Number.isFinite)||delta<=0)return pose;
 const velocity=pose.duck?1.48:2.34,dt=Math.min(delta,.1),mag=Math.max(1,Math.hypot(dx,dz));
 const u=dx*velocity*dt/mag/5,v=dz*velocity*dt/mag/5;
 let p={...pose};
 for(let i=0;i<5;i++){
   if(pass(st,{...p,x:p.x+u}))p.x+=u;
   if(pass(st,{...p,z:p.z+v}))p.z+=v;
 }
 return p;
}
function slide(st,next,player){
 if(next===st.bed)return "unchanged";
 const a=bed(st.bed),b=bed(next);
 if(!a||!b||!st.attached||!valid(player)||Math.abs(player.z-a.z)>1.56)return "unready";
 const sweep={x0:Math.min(a.x-a.w/2,b.x-b.w/2),x1:Math.max(a.x+a.w/2,b.x+b.w/2),z0:a.z-a.l/2,z1:a.z+a.l/2};
 if(touching(player,sweep,radius))return "occupied";
 st.bed=next;return "moved";
}
return {bed,pass,shelter,walk,slide,alcove};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LongWardGeometry;
