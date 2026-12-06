/* First-person collision and picking for the same rotating vestibule. */
"use strict";
const ShutWindSpatial=(G=>{
 const layout=Object.freeze([{room:"vestibule",x0:-4.28,z0:-3.46,x1:4.28,z1:3.99}]);
 const eye=1.56,radius=.26,halfBlade=.080,height=1.86;
 const box=(name,x0,y0,z0,x1,y1,z1)=>Object.freeze({name,x0,y0,z0,x1,y1,z1});
 const fixed=Object.freeze([
   box("spindle",-.122,0,-.122,.122,2.72,.122),
   box("stand",-1.30,0,2.57,1.36,1.09,3.08),
   box("shelf",2.30,0,-3.13,3.66,.93,-2.67),
   box("post",2.05,0,-2.27,2.27,2.47,-2.06),
   box("post",3.78,0,-2.27,4.02,2.47,-2.06)
 ]);
 const point=(name,label,x,y,z,r=.24)=>Object.freeze({name,label,x,y,z,r});
 const inputs=Object.freeze([
   point("turn-left","Turn the left grip",-.86,1.125,3.10),
   point("turn-right","Turn the right grip",0,1.125,3.10),
   point("lip","Reverse the elbow grip",.91,1.125,3.10),
   point("wet","Walk to the rain intake",-4.19,1.16,-1.25,.37),
   point("dry","Walk to the dry return",4.19,1.16,.47,.37),
   point("out","Return to the Neighbour’s Shelter",-2.75,1.2,3.90,.37)
 ]);
 const proof=point("file","Take Mara’s folded witness strip",3.05,1.005,-2.78,.28);
 const spawn=Object.freeze({x:0,z:3.69,yaw:Math.PI,pitch:-.38,room:"vestibule",lamp:false});
 const fresh=()=>({...spawn});
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
 const heading=s=>Number.isFinite(s.activeAngle)?s.activeAngle:G.angles[G.safeAngle(s.pose)];
 const floor=(_s,x,z)=>{const b=layout[0];return x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1?"vestibule":null;};
 const zone=p=>p.x>2.28&&p.x<3.75&&p.z< -2.04?"pocket":"vestibule";
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const valid=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 function fit(s,p){
   if(!valid(p)||!floor(s,p.x-radius,p.z-radius)||!floor(s,p.x+radius,p.z+radius))return false;
   if(s.sweeping&&!G.mayTurn(p))return false;
   if(G.distance(p.x,p.z,G.wing(heading(s)))<radius+halfBlade)return false;
   return !fixed.some(b=>Math.hypot(p.x-clamp(p.x,b.x0,b.x1),p.z-clamp(p.z,b.z0,b.z1))<radius);
 }
 function clear(s,a,b){
   if(!valid(a)||!valid(b))return false;
   const n=Math.max(1,Math.ceil(dist(a,b)/.055));
   if(n>200)return false;
   for(let j=0;j<=n;j++)if(!fit(s,{x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}))return false;
   return true;
 }
 function ray(s,a,b){
   const pass=(o,from,to)=>{
     let lo=.001,hi=.999;
     for(const axis of ["x","y","z"]){
       const ax=o[axis+"0"],bx=o[axis+"1"],d=to[axis]-from[axis];
       if(Math.abs(d)<1e-9){if(from[axis]<ax||from[axis]>bx)return false;continue;}
       const u=(ax-from[axis])/d,v=(bx-from[axis])/d;
       lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
       if(lo>=hi)return false;
     }
     return true;
   };
   if(fixed.some(o=>pass(o,a,b)))return false;
   const ang=heading(s),c=Math.cos(ang),n=Math.sin(ang);
   const local=p=>({x:p.x*c+p.z*n,y:p.y,z:-p.x*n+p.z*c});
   return !pass(box("wing",-G.travelRadius,0,-halfBlade,G.travelRadius,height,halfBlade),local(a),local(b));
 }
 function pick(s,v){
   const {x,z}=v,from={x,y:eye,z},c=Math.cos(v.pitch);
   const dir={x:Math.sin(v.yaw)*c,y:Math.sin(v.pitch),z:Math.cos(v.yaw)*c};
   const choices=[
     ...inputs.filter(q=> !s.filed||!["turn-left","turn-right","lip"].includes(q.name)),
     ...(s.bent&&!s.filed&&zone(v)==="pocket"?[proof]:[])
   ];
   return choices.flatMap(o=>{
     if(dist(v,o)>1.52||!ray(s,from,o))return [];
     const a=o.x-x,b=o.y-eye,c=o.z-z,d=a*dir.x+b*dir.y+c*dir.z;
     return d>0&&a*a+b*b+c*c-d*d<o.r*o.r?[{...o,d}]:[];
   }).sort((a,b)=>a.d-b.d)[0]||null;
 }
 function clean(s,raw){
   if(!fit({...s,sweeping:false,activeAngle:null},raw)||![raw.yaw,raw.pitch].every(Number.isFinite))return fresh();
   return {x:raw.x,z:raw.z,yaw:raw.yaw,pitch:clamp(raw.pitch,-.93,.93),room:zone(raw),lamp:raw.lamp===true};
 }
 function move(s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   v.yaw=((v.yaw||0)+(input.turn||0)+2*Math.PI)%(2*Math.PI);
   v.pitch=clamp((v.pitch||0)+(input.pitch||0),-.93,.93);
   const f=clamp(input.forward||0,-1,1),r=clamp(input.strafe||0,-1,1);
   const scale=Math.min(.085,dt)*1.66/Math.max(1,Math.hypot(f,r));
   const a=Math.sin(v.yaw),b=Math.cos(v.yaw),x=v.x+(a*f-b*r)*scale,z=v.z+(b*f+a*r)*scale;
   if(clear(s,v,{x,z})){v.x=x;v.z=z;}
   else{
     if(clear(s,v,{x,z:v.z}))v.x=x;
     if(clear(s,v,{x:v.x,z}))v.z=z;
   }
   v.room=zone(v);return v;
 }
 function safeControl(s,p,action){
   if(s.sweeping)return false;
   return action==="lip"?!G.touch(heading(s),p):G.mayTurn(p);
 }
 return Object.freeze({layout,fixed,box,eye,radius,height,halfBlade,inputs,proof,floor,fresh,fit,clear,ray,move,pick,heading,clean,zone,safeControl});
})(typeof module!=="undefined"&&module.exports?require("./ShutWindGeometry"):ShutWindGeometry);
if(typeof module!=="undefined"&&module.exports)module.exports=ShutWindSpatial;
