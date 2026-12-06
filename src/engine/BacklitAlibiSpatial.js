/* The native renderer and swept movement use the exact same physical bounds. */
"use strict";
const BacklitAlibiSpatial=(M=>{
 const eye=1.57,radius=.163,TAU=Math.PI*2;
 const portal=Object.freeze({room:"vestibule",x0:-.65,x1:.65,z0:-4.30,z1:M.roomBounds.z0});
 const layout=Object.freeze([Object.freeze({...M.roomBounds,room:"studio"}),portal]);
 const floor=(_s,x,z)=>layout.find(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room||null;
 const fittings=Object.freeze([
   {id:"arm",x:-2.42,y:1.13,z:-1.24,label:"Throw the brass lamp switch"},
   {id:"lamp",x:-1.48,y:1.11,z:-1.46,label:"Slide the trolley lamp"},
   {id:"a",x:-.77,y:1.10,z:-1.34,label:"Move the nearer angular form"},
   {id:"b",x:1.04,y:1.10,z:-.87,label:"Move the farther rounded form"},
   {id:"expose",x:2.60,y:1.08,z:1.05,label:"Expose the witness plate"},
   {id:"take",x:2.62,y:1.16,z:1.92,label:"Take the exposed witness plate"}
 ].map(m=>Object.freeze(m)));
 function blocks(s){
   return [...fittings.map(f=>({id:f.id,x0:f.x-.11,x1:f.x+.11,z0:f.z-.12,z1:f.z+.12,h:f.y-.07})),
     ...[0,1].map(i=>{const [x,y,z]=M.body(i,s);return {id:i===0?"form-a":"form-b",x0:x-.275,x1:x+.275,z0:z-.22,z1:z+.22,h:y+.28};})];
 }
 const rectDistance=(b,x,z)=>Math.hypot(x-Math.min(b.x1,Math.max(b.x0,x)),z-Math.min(b.z1,Math.max(b.z0,z)));
 const footprints=Array.from({length:12},(_,i)=>[Math.cos(i*TAU/12)*radius,Math.sin(i*TAU/12)*radius]);
 function fits(s,x,z){
   return Number.isFinite(x)&&Number.isFinite(z)&&!!floor(s,x,z)&&
     footprints.every(([u,v])=>floor(s,x+u,z+v))&&blocks(s).every(b=>rectDistance(b,x,z)>=radius);
 }
 function move(g,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   const safe=n=>Number.isFinite(n)?n:0;
   v.yaw=((v.yaw+safe(input.turn))%TAU+TAU)%TAU;
   v.pitch=Math.min(.83,Math.max(-.83,v.pitch+safe(input.pitch)));
   const f=safe(input.forward),s=safe(input.strafe),l=Math.min(dt,.085)*1.82/Math.max(1,Math.hypot(f,s)),
     dx=l*(Math.sin(v.yaw)*f+Math.cos(v.yaw)*s),dz=l*(Math.cos(v.yaw)*f-Math.sin(v.yaw)*s);
   if(dx||dz){
     const n=Math.ceil(Math.hypot(dx,dz)/.032);
     for(let i=0;i<n;i++){
       if(fits(g.s,v.x+dx/n,v.z))v.x+=dx/n;
       if(fits(g.s,v.x,v.z+dz/n))v.z+=dz/n;
     }
     v.room=floor(g.s,v.x,v.z);
   }
   return v;
 }
 function segment(a,b,box){
   let near=.002,far=.998;
   const bounds=[[box.x0,box.x1],[0,box.h],[box.z0,box.z1]];
   for(let j=0;j<3;j++){
     let lo,hi;const d=b[j]-a[j],[x,X]=bounds[j];
     if(Math.abs(d)<.00005){if(a[j]<x||a[j]>X)return false;continue;}
     lo=(x-a[j])/d;hi=(X-a[j])/d;
     near=Math.max(near,Math.min(lo,hi));far=Math.min(far,Math.max(lo,hi));
     if(near>far)return false;
   }
   return true;
 }
 const clear=(s,a,b,except)=>!blocks(s).some(k=>k.id!==except&&segment(a,b,k));
 function pick(g,v){
   const s=g.s,from=[v.x,eye,v.z],co=Math.cos(v.pitch),cx=Math.sin(v.yaw)*co,cy=Math.sin(v.pitch),cz=Math.cos(v.yaw)*co;
   let best=null;
   for(const f of fittings){
     if((s.printed&&f.id!=="take")||(f.id==="take"&&(!s.printed||s.filed))||(f.id==="arm"&&s.armed))continue;
     const x=f.x-v.x,y=f.y-eye,z=f.z-v.z,d=x*cx+y*cy+z*cz;
     if(d<=.045||d>=1.54||x*x+y*y+z*z-d*d>.147**2||(best&&best.d<d)||!clear(s,from,[f.x,f.y,f.z],f.id))continue;
     best={name:f.id,label:f.label,d};
   }
   return best;
 }
 const fresh=()=>({x:0,z:-2.34,yaw:0,pitch:0,room:"studio",lamp:false});
 function restorePose(g,v){
   if(![v?.x,v?.z,v?.yaw,v?.pitch].every(Number.isFinite)||!fits(g.s,v.x,v.z)||v.z<M.roomBounds.z0)return fresh();
   return {x:v.x,z:v.z,yaw:((v.yaw%TAU)+TAU)%TAU,pitch:Math.max(-.83,Math.min(.83,v.pitch)),room:"studio",lamp:v.lamp===true};
 }
 function use(g,id,v){
   if(id!=="a"&&id!=="b")return M.act(g,id);
   const s={...g.s};s[id]=s[id]===1?-1:s[id]+1;
   if(!fits(s,v.x,v.z))return "blocked";
   return M.act(g,id);
 }
 const crossed=v=>v.room===portal.room&&v.z<-3.84;
 return {eye,radius,layout,portal,floor,fittings,blocks,fits,move,clear,pick,fresh,restorePose,use,crossed};
})(typeof module!=="undefined"&&module.exports?require("./BacklitAlibi"):BacklitAlibi);
if(typeof module!=="undefined"&&module.exports)module.exports=BacklitAlibiSpatial;
