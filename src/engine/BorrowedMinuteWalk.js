/* Rounded physical actor, rail housing, relay face and actual return alcove. */
"use strict";
const BorrowedMinuteWalk=(B=>{
 const R=.164,eye=1.57;
 const layout=[{x0:-3.42,x1:3.42,z0:-.88,z1:4.66},{x0:-3.10,x1:-2.03,z0:-1.66,z1:-.88}];
 const walls=[{x0:-.47,x1:.47,z0:.55,z1:2.69,h:2.35},{x0:-.62,x1:.62,z0:.105,z1:.46,h:1.37},
   {x0:-3.34,x1:-2.91,z0:1.02,z1:1.63,h:1.30},{x0:-.52,x1:.52,z0:4.43,z1:4.651,h:1.63}];
 const slit=Object.freeze({near:2.075,far:2.64,bottom:1.095,top:1.875,bars:[2.11,2.27,2.43,2.59],width:.018});
 const floor=(_s,x,z)=>layout.some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?"relay":null;
 const clamp=(p,a,b)=>Math.min(b,Math.max(a,p));
 const boxDist=(x,z,b)=>Math.hypot(x-clamp(x,b.x0,b.x1),z-clamp(z,b.z0,b.z1));
 const stable=v=>Number.isFinite(v.x)&&Number.isFinite(v.z);
 const fit=(x,z)=>[[-R,0],[R,0],[0,-R],[0,R],[-.707*R,.707*R],[.707*R,.707*R],[-.707*R,-.707*R],[.707*R,-.707*R]]
   .every(([dx,dz])=>floor(null,x+dx,z+dz))&&!walls.some(b=>boxDist(x,z,b)<R);
 const north={x:0,z:-.47,yaw:0,pitch:0,room:"relay",eyeY:eye};
 function move(_s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   v.yaw=Math.atan2(Math.sin(v.yaw+(input.turn||0)),Math.cos(v.yaw+(input.turn||0)));
   v.pitch=clamp(v.pitch+(input.pitch||0),-.90,.84);
   const u=input.forward||0,w=input.strafe||0,norm=B.speed*Math.min(.085,dt)/Math.max(1,Math.hypot(u,w));
   const dx=norm*(Math.sin(v.yaw)*u+Math.cos(v.yaw)*w),dz=norm*(Math.cos(v.yaw)*u-Math.sin(v.yaw)*w);
   const size=Math.ceil(Math.hypot(dx,dz)/.034);
   // All substeps stay on the requested segment, so the trace is the
   // same path the 3D body took even beside a housing corner.
   for(let i=0;i<size;i++){
     const x=v.x+dx/size,z=v.z+dz/size;
     if(!fit(x,z))break;
     v.x=x;v.z=z;
   }
   return v;
 }
 const entry=()=>({...north});
 function fittings(s){
   const plate=B.node(s.e.echo);
   return [
     {name:"record",node:"desk",x:-.355,y:1.27,z:.075,label:"Cut footsteps onto the foil"},
     {name:"play",node:"desk",x:0,y:1.27,z:.075,label:"Play the recorded footsteps"},
     {name:"reset",node:"desk",x:.367,y:1.27,z:.075,label:"Stop the relay"},
     {name:"takefoil",node:"foil",x:-2.87,y:1.13,z:1.36,label:"Take the wax foil"},
     {name:"seal",node:s.e.echo,x:plate.x,y:1.32,z:plate.z+.24,label:"Pull the fibre-plate brake"},
     {name:"witness",node:"pocket",x:0,y:1.26,z:4.38,label:"Lift Etta’s witness from the drawer"},
     {name:"exit",x:-2.56,y:1.39,z:-1.23,label:"Return through the open passage"},
   ];
 }
 function can(s,v,item){
   if(!item||!stable(v))return false;
   const h=Math.hypot(v.x-item.x,v.z-item.z);
   if(h>(item.name==="exit"?1.65:1.05))return false;
   return ({
     record:s.saved.foil&&!s.open&&["idle","ready"].includes(s.phase),
     play:s.phase==="ready",
     reset:["playing","recording"].includes(s.phase),
     takefoil:!s.saved.foil,
     // The recorder must physically capture pressure, not just see a lever.
     seal:s.phase==="recording"&&Math.hypot(v.x-B.node(s.e.echo).x,v.z-B.node(s.e.echo).z)<.228,
     witness:s.open&&!s.saved.filed,exit:true
   })[item.name]===true;
 }
 function clear(from,to){
   const steps=Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.034);
   for(let i=1;i<steps;i++){
     const t=i/steps,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t,y=from.y+(to.y-from.y)*t;
     if(walls.some((b,j)=>{
       if(y>=b.h||boxDist(x,z,b)>=.012)return false;
       if(j!==0)return true;
       return y<=slit.bottom||y>=slit.top||z<=slit.near||z>=slit.far||
         slit.bars.some(bar=>z>=bar&&z<=bar+slit.width);
     }))return false;
   }
   return true;
 }
 function pick(s,v){
   const c=Math.cos(v.pitch),dir=[Math.sin(v.yaw)*c,Math.sin(v.pitch),Math.cos(v.yaw)*c],hits=[];
   for(const f of fittings(s)){
     if(!can(s,v,f)||!clear({x:v.x,y:eye,z:v.z},f))continue;
     const L=[f.x-v.x,f.y-eye,f.z-v.z],d=L.reduce((sum,u,i)=>sum+u*dir[i],0);
     const reach=f.name==="exit"?.38:f.name==="seal"?.123:.128;
     if(d>.04&&L.reduce((sum,u,i)=>sum+(u-d*dir[i])**2,0)<reach**2)hits.push({...f,d});
   }
   return hits.sort((a,b)=>a.d-b.d)[0]||null;
 }
 return {R,layout,walls,slit,floor,fit,clear,entry,fresh:entry,move,fittings,can,pick};
})(typeof module!=="undefined"&&module.exports?require("./BorrowedMinute"):BorrowedMinute);
if(typeof module!=="undefined"&&module.exports)module.exports=BorrowedMinuteWalk;
