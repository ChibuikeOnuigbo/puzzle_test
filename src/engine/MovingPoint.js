// The plate positions are original House 17 art coordinates, not a sky atlas.
"use strict";
const MovingPoint=(()=>{
const key="moving-point";
const anchors=Object.freeze([[0,0],[2,-1],[1,3]].map(Object.freeze));
const points=Object.freeze([[-2,-2],[4,0],[1,5],[-3,3]].map(Object.freeze));
const turns=(x,y,n)=>{for(let i=0;i<(n+4)%4;i++)[x,y]=[-y,x];return [x,y];};
const shifts=Object.freeze([[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]].map(Object.freeze));
const home="attic",studio="starplates",telescope="secondsky",niche="roofwitness";
const owner=r=>[studio,telescope,niche].includes(r);
function edition(seed){
 const n=Number(seed)>>>0,spin=n%4, offset=shifts[(n>>>2)%9],target=(n>>>7)%points.length;
 const moved=points.map(([x,y],i)=>[x+(i===target?1:0),y-(i===target?1:0)]);
 const observed=xy=>turns(xy[0],xy[1],spin).map((v,i)=>v+offset[i]);
 return {lower:anchors,upper:anchors.map(observed),older:points,newer:moved.map(observed),stableLabels:["Cross","Ring","Bar","Loop"]};
}
const norm=(x,lo,hi,fallback)=>Number.isInteger(x)&&x>=lo&&x<=hi?x:fallback;
const clean=s=>{
 const rotation=norm(s?.rotation,0,3,0),dx=norm(s?.dx,-1,1,0),dy=norm(s?.dy,-1,1,0);
 const pinned=s?.pinned===true,spot=pinned?norm(s?.spot,0,3,null):null;
 const opened=spot!==null&&s?.opened===true;
 return {rotation,dx,dy,pinned,spot,opened,filed:opened&&s?.filed===true};
};
function position([x,y],s){
 const [a,b]=turns(x,y,s.rotation);
 return [a+s.dx,b+s.dy];
}
function registered(e,s){
 return e.upper.map(xy=>position(xy,s))
  .every(([x,y],i)=>x===e.lower[i][0]&&y===e.lower[i][1]);
}
function restore(e,raw){
 const s=clean(raw);
 return s.pinned&&!registered(e,s)?{...s,pinned:false,spot:null,opened:false,filed:false}:s;
}
function moving(e,s){
 if(!registered(e,s))return null;
 return e.newer.findIndex(([x,y],i)=>{
  const [a,b]=position([x,y],s);
  return a!==e.older[i][0]||b!==e.older[i][1];
 });
}
function routes(a,b,enabled,s){
 const f=clean(s);
 if(a===niche&&b===telescope||a===telescope&&b===studio||a===studio&&b===home||a===studio&&b===telescope)return true;
 if(a===home&&b===studio)return enabled===true;
 return a===telescope&&b===niche&&f.opened;
}
function act(e,raw,r,op,n){
 const s=restore(e,raw);
 if(r===studio&&!s.pinned){
  if(op==="roll"){s.rotation=(s.rotation+1)%4;return {s,result:"rotated"};}
  if(op==="slide"&&Array.isArray(n)&&n.length===2&&n.every(v=>Number.isInteger(v)&&Math.abs(v)<=1)){
   [s.dx,s.dy]=n;return {s,result:"moved"};
  }
  if(op==="pin"){
   if(!registered(e,s))return {s,result:"drift"};
   s.pinned=true;return {s,result:"fixed"};
  }
 }
 if(r===telescope&&s.pinned&&!s.opened&&op==="sight"&&Number.isInteger(n)&&n>=0&&n<4){
  if(moving(e,s)!==n)return {s,result:"fixed-star"};
  s.spot=n;s.opened=true;return {s,result:"followed"};
 }
 if(r===niche&&s.opened&&!s.filed&&op==="file"){s.filed=true;return {s,result:"found"};}
 return {s,result:""};
}
return {key,anchors,points,shifts,turns,position,edition,registered,moving,clean,restore,home,studio,telescope,niche,owner,routes,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MovingPoint;
