/* Two travelling bar magnets; three independent bearings on one survey board. */
"use strict";
const FalseMeridian=(()=>{
 const room="falsemeridian",home="sillwitness",key="false-meridian";
 const rails=Object.freeze([-1,0,1]),sensors=Object.freeze([[-.83,.02],[.07,.43],[.79,-.07]].map(p=>Object.freeze(p)));
 const ambient=[.31,-.79],magLayout=Object.freeze([[-1.37,-1.03],[1.34,-.97]].map(p=>Object.freeze(p)));
 const pos=(side,amount)=>[magLayout[side][0],magLayout[side][1]*amount];
 const dipole=(probe,source,m)=>{
   const x=probe[0]-source[0],y=probe[1]-source[1],d=Math.hypot(x,y);
   if(d<.05)return [0,0];
   const ux=x/d,uy=y/d,proj=m[0]*ux+m[1]*uy,k=1/(d*d*d);
   return [(3*ux*proj-m[0])*k,(3*uy*proj-m[1])*k];
 };
 const angle=([x,y])=>Math.atan2(x,-y);
 function angles(l,r,pole){
   const theta=.94+(pole===true?Math.PI:pole===false?0:pole),vector=[.84*Math.cos(theta),.84*Math.sin(theta)];
   return sensors.map(p=>{
     const a=dipole(p,pos(0,l),[.42,-.87]),b=dipole(p,pos(1,r),vector);
     return angle([ambient[0]+a[0]+b[0],ambient[1]+a[1]+b[1]]);
   });
 }
 function edition(seed){
   const n=(Number(seed)>>>0)%8,left=n&1?1:-1,right=n&2?1:-1,pole=!!(n&4);
   return {target:angles(left,right,pole)};
 }
 const gap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 const aligned=(s,e)=>angles(s.left,s.right,s.pole).every((a,i)=>gap(a,e.target[i])<.047);
 function restore(raw,e){
   const s={left:rails.includes(raw?.left)?raw.left:0,right:rails.includes(raw?.right)?raw.right:0,pole:raw?.pole===true,latch:false,filed:false};
   s.latch=raw?.latch===true&&aligned(s,e);s.filed=s.latch&&raw?.filed===true;return s;
 }
 const session=(seed,raw)=>{const e=edition(seed);return {e,s:restore(raw,e),motion:null};};
 const linked=(a,b,ok)=>a===room&&b===home||a===home&&b===room&&ok===true;
 const lerp=(a,b,w)=>a+(b-a)*w;
 function view(t){
   const s=t.s,m=t.motion,phase=m?m.time/.31:1,w=phase*phase*(3-2*phase);
   const l=m?.id==="left"?lerp(s.left,m.next,w):s.left,r=m?.id==="right"?lerp(s.right,m.next,w):s.right;
   const pole=m?.id==="pole"?Math.PI*(s.pole?1-w:w):s.pole?Math.PI:0;
   return {l,r,pole,angles:angles(l,r,pole)};
 }
 function act(t,id){
   const s=t.s;
   if(t.motion||s.filed)return "";
   if(id==="take"&&s.latch){s.filed=true;return "filed";}
   if(s.latch)return "";
   if(id==="left"||id==="right"||id==="pole"){
     t.motion={id,time:0,next:id==="pole"?!s.pole:s[id]===1?-1:s[id]+1};return "moving";
   }
   if(id!=="press")return "";
   if(!aligned(s,t.e))return "miss";
   s.latch=true;return "latch";
 }
 function tick(t,dt){
   if(!t.motion||!Number.isFinite(dt)||dt<=0)return "";
   const m=t.motion;m.time=Math.min(.31,m.time+Math.min(.085,dt));
   if(m.time<.31)return "";
   t.s[m.id]=m.next;t.motion=null;return "settled";
 }
 return {room,home,key,rails,sensors,pos,dipole,angles,gap,edition,aligned,session,restore,linked,view,act,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FalseMeridian;
