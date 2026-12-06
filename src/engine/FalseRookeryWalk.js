/* Walkable planting beds, rooted bird rails, and physical shed apertures. */
"use strict";
const FalseRookeryWalk=(F=>{
 const eye=1.57,radius=.166,tau=Math.PI*2;
 const layout=Object.freeze([
  {room:"glass",x0:-3.22,x1:3.22,z0:-3.08,z1:1.80},
  {room:"stairs",x0:-2.44,x1:-1.02,z0:-3.99,z1:-3.08},
  {room:"glass-sill",x0:.83,x1:2.54,z0:1.80,z1:2.50},
  {room:"garden",x0:-3.62,x1:3.74,z0:2.50,z1:7.86},
  {room:"roost-sill",x0:.90,x1:2.53,z0:7.86,z1:8.51},
  {room:"roost",x0:-2.72,x1:3.17,z0:8.51,z1:11.93}
 ].map(Object.freeze));
 const blocks=Object.freeze([
  {id:"desk",x0:-2.74,x1:-.36,z0:.19,z1:.78,h:1.07},
  {id:"pots",x0:-2.93,x1:-2.04,z0:-1.93,z1:-1.43,h:.72},
  {id:"planter",x0:-3.25,x1:-2.31,z0:3.26,z1:4.17,h:.52},
  {id:"perch0",x0:-2.45,x1:-1.81,z0:5.39,z1:5.73,h:1.06},
  {id:"perch1",x0:-.89,x1:-.25,z0:5.39,z1:5.73,h:1.06},
  {id:"perch2",x0:.63,x1:1.27,z0:5.39,z1:5.73,h:1.06},
  {id:"vane",x0:2.93,x1:3.22,z0:4.64,z1:4.94,h:1.99},
  {id:"tree0",x0:-2.24,x1:-1.98,z0:6.40,z1:6.66,h:2.64},
  {id:"tree1",x0:-.68,x1:-.42,z0:6.60,z1:6.86,h:2.78},
  {id:"tree2",x0:.83,x1:1.09,z0:6.40,z1:6.66,h:2.64},
  {id:"bench",x0:-1.82,x1:.50,z0:10.22,z1:10.84,h:1.08}
 ].map(Object.freeze));
 const usable=Object.freeze([
  {id:"strip",room:"glass",x:-2.10,y:1.106,z:.238,label:"Replay the original call strip"},
  {id:"turn",room:"glass",x:-.57,y:1.08,z:.151,label:"Turn the frosted glass"},
  {id:"align",room:"glass",x:-1.38,y:1.50,z:.157,label:"Seat the glass against the vane mark"},
  {id:"vane",room:"garden",x:3.06,y:1.71,z:4.616,label:"Check the chipped vane edge"},
  {id:"branch0",room:"garden",x:-2.12,y:.90,z:5.356,label:"Follow the left perch"},
  {id:"branch1",room:"garden",x:-.57,y:.90,z:5.356,label:"Follow the middle perch"},
  {id:"branch2",room:"garden",x:.97,y:.90,z:5.356,label:"Follow the right perch"},
  {id:"file",room:"roost",x:-.73,y:1.12,z:10.38,label:"Recover the seam rubbing"}
 ].map(Object.freeze));
 const floor=(s,x,z)=>layout.find((b,i)=>(i<4||s.s.opened)&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room||null;
 function rim(open){
   const xs=[...new Set(layout.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b);
   const zs=[...new Set(layout.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b);
   const f=(x,z)=>floor({s:{opened:open}},x,z),out=[];
   for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){
    const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1],m=(x+X)/2,n=(z+Z)/2;
    if(!f(m,n))continue;
    if(!f(x-.01,n))out.push({x0:x,x1:x,z0:z,z1:Z,h:2.9});
    if(!f(X+.01,n))out.push({x0:X,x1:X,z0:z,z1:Z,h:2.9});
    if(!f(m,z-.01))out.push({x0:x,x1:X,z0:z,z1:z,h:2.9});
    if(!f(m,Z+.01))out.push({x0:x,x1:X,z0:Z,z1:Z,h:2.9});
   }
   return Object.freeze(out.map(Object.freeze));
 }
 const rims=[rim(false),rim(true)],colliders=t=>rims[t.s.opened?1:0].concat(blocks);
 const span=(x,z,X=x,Z=z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
 const separation=(a,b)=>Math.hypot(Math.max(0,a.x0-b.x1,b.x0-a.x1),Math.max(0,a.z0-b.z1,b.z0-a.z1));
 const fits=(t,x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&!!floor(t,x,z)&&colliders(t).every(b=>separation(span(x,z),b)>=radius);
 const side=v=>v.room==="roost"||v.room==="roost-sill"&&v.z>8.18?"roost":
    v.room==="garden"||v.room==="roost-sill"||v.room==="glass-sill"&&v.z>2.15?"garden":"glass";
 function move(t,v,input,dt){
   if(!(dt>0)||!Number.isFinite(dt))return v;
   const n=x=>Number.isFinite(x)?x:0;
   v.yaw=((v.yaw+n(input.turn))%tau+tau)%tau;
   v.pitch=Math.max(-.82,Math.min(.82,v.pitch+n(input.pitch)));
   const forward=n(input.forward),s=n(input.strafe),step=Math.min(.085,dt)*(input.sprint&&forward>0?2.69:1.80)/Math.max(1,Math.hypot(forward,s));
   const dx=(forward*Math.sin(v.yaw)+s*Math.cos(v.yaw))*step,dz=(forward*Math.cos(v.yaw)-s*Math.sin(v.yaw))*step;
   const k=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.036)),walls=colliders(t);
   for(let i=0;i<k;i++){
     const x=v.x+dx/k,z=v.z+dz/k;
     if(floor(t,x,v.z)&&walls.every(b=>separation(span(v.x,v.z,x,v.z),b)>=radius))v.x=x;
     if(floor(t,v.x,z)&&walls.every(b=>separation(span(v.x,v.z,v.x,z),b)>=radius))v.z=z;
   }
   v.room=floor(t,v.x,v.z)||v.room;return v;
 }
 function ray(a,b,k){
   let lo=.004,hi=.996;
   for(const [i,[low,high]]of [[k.x0,k.x1],[0,k.h],[k.z0,k.z1]].entries()){
     const d=b[i]-a[i];
     if(Math.abs(d)<.000001){if(a[i]<low||a[i]>high)return false;continue;}
     const x=(low-a[i])/d,z=(high-a[i])/d;
     lo=Math.max(lo,Math.min(x,z));hi=Math.min(hi,Math.max(x,z));if(lo>hi)return false;
   }
   return true;
 }
 function pick(t,v){
   const c=Math.cos(v.pitch),dir=[Math.sin(v.yaw)*c,Math.sin(v.pitch),Math.cos(v.yaw)*c],A=[v.x,eye,v.z],walls=colliders(t);
   let best=null;
   for(const f of usable){
     if(f.room!==v.room||f.id==="turn"&&t.s.viewed||f.id==="file"&&t.s.receipt||
       f.id.startsWith("branch")&&t.s.opened)continue;
     const B=[f.x,f.y,f.z],diff=B.map((v,i)=>v-A[i]),d=diff.reduce((a,v,i)=>a+v*dir[i],0);
     if(d<.02||d>1.56||diff.reduce((a,v)=>a+v*v,0)-d*d>.16**2||best&&best.d<=d||walls.some(b=>ray(A,B,b)))continue;
     best={name:f.id,label:f.label,d};
   }
   return best;
 }
 const fresh=type=>type==="roost"?{x:1.66,z:9.06,yaw:0,pitch:0,room:"roost",lamp:false}:type==="garden"?
   {x:1.70,z:3.19,yaw:0,pitch:0,room:"garden",lamp:false}:{x:1.70,z:-2.02,yaw:0,pitch:0,room:"glass",lamp:false};
 function restore(t,v,type){
   if(![v?.x,v?.z,v?.yaw,v?.pitch].every(Number.isFinite)||!fits(t,v.x,v.z))return fresh(type);
   const room=floor(t,v.x,v.z);
   if(room==="stairs"||side({...v,room})!==type)return fresh(type);
   return {x:v.x,z:v.z,yaw:((v.yaw%tau)+tau)%tau,pitch:Math.max(-.82,Math.min(.82,v.pitch)),room,lamp:v.lamp===true};
 }
 const treeRoots=Object.freeze([-2.11,-.55,.96].map((x,i)=>Object.freeze({x,z:6.53+i%2*.2,foot:1.90+i%2*.16,perchZ:6.34+i%2*.2})));
 function flight(index,elapsed){
   const f=treeRoots[index],d=Math.max(0,Math.min(1,elapsed/1.42)),side=index===0?-1:1;
   return {position:{x:f.x+side*d*(1.7+.18*index),z:f.perchZ+2.1*d},
     feet:f.foot+(d*d*.59+.94*d),phase:d*13,yaw:Math.atan2(side*1.7,2.1),done:d===1,room:"garden"};
 }
 return {eye,radius,layout,blocks,usable,floor,fits,move,side,pick,fresh,restore,treeRoots,flight};
})(typeof module!=="undefined"&&module.exports?require("./FalseRookery"):FalseRookery);
if(typeof module!=="undefined"&&module.exports)module.exports=FalseRookeryWalk;
