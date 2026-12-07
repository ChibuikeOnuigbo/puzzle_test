/* Unwired native geometry prototype. The room, traces and input share coordinates. */
"use strict";
const LevelTableSpace=(L=>{
 const eye=1.57,radius=.169,height=2.82,tau=2*Math.PI;
 const frozen=ns=>Object.freeze(ns.map(Object.freeze));
 const floors=frozen([
   {x0:-3.30,x1:3.30,z0:-2.65,z1:3.15},
   {x0:-.73,x1:.73,z0:-3.68,z1:-2.65},
 ]);
 const wall=(x0,x1,z0,z1)=>({x0,x1,z0,z1,h:height});
 const walls=frozen([
   wall(-3.30,-3.30,-2.65,3.15),wall(3.30,3.30,-2.65,3.15),wall(-3.30,3.30,3.15,3.15),
   wall(-3.30,-.73,-2.65,-2.65),wall(.73,3.30,-2.65,-2.65),
   wall(-.73,-.73,-3.68,-2.65),wall(.73,.73,-3.68,-2.65),wall(-.73,.73,-3.68,-3.68)
 ]);
 const boxes=frozen([
   {id:"bench",x0:-1.34,x1:1.34,z0:.40,z1:2.18,h:1.01},
   {id:"left-bag-cupboard",x0:-3.25,x1:-2.56,z0:.59,z1:2.58,h:1.51},
   {id:"tray-shelf",x0:2.83,x1:3.28,z0:-.29,z1:1.80,h:1.07}
 ]);
 const bounds=Object.freeze({x0:-1.146,x1:1.146,z0:.58,z1:2.0,h:1.083});
 const solids=Object.freeze([...walls,...boxes]);
 const own=(p,x,z)=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1;
 const distance=(x,z,p)=>Math.hypot(Math.max(0,p.x0-x,x-p.x1),Math.max(0,p.z0-z,z-p.z1));
 const fits=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&floors.some(p=>own(p,x,z))&&solids.every(p=>distance(x,z,p)>=radius);
 const leaving=v=>v.z<-3.39&&Math.abs(v.x)<.54;
 const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
 const fresh=()=>({x:.09,z:-1.89,yaw:0,pitch:-.11,eyeY:eye,room:L.bench,lamp:true});
 function restore(raw){
   if(![raw?.x,raw?.z,raw?.yaw,raw?.pitch].every(Number.isFinite)||!fits(raw.x,raw.z)||leaving(raw))
     return fresh();
   return {x:raw.x,z:raw.z,yaw:((raw.yaw%tau)+tau)%tau,pitch:clamp(raw.pitch,-1,1),
      eyeY:eye,room:L.bench,lamp:raw.lamp!==false};
 }
 const position=(u,v)=>[bounds.x0+(bounds.x1-bounds.x0)*u/L.W,bounds.h,bounds.z0+(bounds.z1-bounds.z0)*v/L.H];
 const cell=p=>position(p%L.W+.5,Math.floor(p/L.W)+.5);
 function move(_,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return;
   const read=n=>Number.isFinite(n)?n:0;
   v.yaw=((v.yaw+read(input.turn))%tau+tau)%tau;
   v.pitch=clamp(v.pitch+read(input.pitch),-1,1);
   const f=read(input.forward),s=read(input.strafe),speed=input.sprint&&f>0?2.93:2.01;
   const scale=Math.min(.081,dt)*speed/Math.max(1,Math.hypot(f,s)),
     x=scale*(Math.sin(v.yaw)*f+Math.cos(v.yaw)*s),z=scale*(Math.cos(v.yaw)*f-Math.sin(v.yaw)*s);
   const count=Math.max(1,Math.ceil(Math.hypot(x,z)/.028));
   for(let i=0;i<count;i++){
     const X=v.x+x/count,Z=v.z+z/count;
     if(fits(X,v.z))v.x=X;if(fits(v.x,Z))v.z=Z;
   }
 }
 function occluded(a,b){
   return solids.some(box=>{
     let l=.002,u=.996;
     for(const [i,[min,max]] of [[box.x0,box.x1],[0,box.h],[box.z0,box.z1]].entries()){
       const d=b[i]-a[i];
       if(Math.abs(d)<1e-8){if(a[i]<min||a[i]>max)return false;}
       else{const x=(min-a[i])/d,y=(max-a[i])/d;l=Math.max(l,Math.min(x,y));u=Math.min(u,Math.max(x,y));if(l>u)return false;}
     }
     return true;
   });
 }
 const thing=(x,y,z,id,label)=>({x,y,z,id,label});
 const controls=frozen([
   thing(-.89,1.075,.302,"roll-0","Tilt toward the back"),
   thing(-.38,1.075,.302,"roll-1","Tilt to the right"),
   thing(.14,1.075,.302,"roll-2","Tilt toward you"),
   thing(.66,1.075,.302,"roll-3","Tilt to the left"),
   thing(1.13,1.11,.284,"wash","Rinse the float"),
 ]);
 function targets(s){return s.filed?[]:s.caught?[thing(.06,1.11,.289,"keep","Take the stamped wax")]:controls;}
 function pick({s},v){
   const A=[v.x,v.eyeY??eye,v.z],n=Math.cos(v.pitch),
     D=[Math.sin(v.yaw)*n,Math.sin(v.pitch),Math.cos(v.yaw)*n];
   let best=null,score=Infinity;
   for(const p of targets(s)){
     const B=[p.x,p.y,p.z],dif=B.map((k,i)=>k-A[i]),front=D.reduce((r,k,i)=>r+k*dif[i],0),g=Math.hypot(...dif);
     const err=Math.hypot(...dif.map((k,i)=>k-D[i]*front));
     if(front<=0||g>1.62||err>.21||err/g>=score||occluded(A,B))continue;
     score=err/g;best={name:p.id,label:p.label};
   }
   return best;
 }
 return {eye,radius,height,floors,walls,boxes,bounds,fits,leaving,fresh,restore,position,cell,move,targets,pick,occluded};
})(typeof LevelTable!=="undefined"?LevelTable:require("./LevelTable"));
if(typeof module!=="undefined"&&module.exports)module.exports=LevelTableSpace;
