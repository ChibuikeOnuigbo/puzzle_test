/* Four paper quadrants share two real, perpendicular folds.
 * The artwork and the peg fit use the same spatial transformation. */
"use strict";
const CreasedAddress=(()=>{
 const key="creased-address-v1",rails=Object.freeze([5.5,6.5,7.5]),side=12.24;
 const stocks=Object.freeze([
  {edge:"single bite",holes:[[9,9],[11,9],[10,12]]},
  {edge:"double bite",holes:[[9,8],[12,10],[9,11]]},
  {edge:"sheared edge",holes:[[8,9],[10,11],[12,8]]},
 ].map(x=>Object.freeze({...x,holes:Object.freeze(x.holes.map(Object.freeze))})));
 const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
 const normalize=(n,limit)=>Math.abs(Math.trunc(Number(n)||0))%limit;
 const clip=(a)=>Number.isFinite(a)?Math.max(0,Math.min(Math.PI,a)):0;
 const orientation=(p,reverse)=>reverse?[p[1],p[0]]:p;
 function fold(p,xRail,yRail,xAngle=0,yAngle=0){
  let [x,y,z=0]=p;
  const X=rails[xRail],Y=rails[yRail],dx=x-X,dy=y-Y,A=clip(xAngle),B=clip(yAngle);
  if(dx>0&&A){x=X+Math.cos(A)*dx;z+=Math.sin(A)*dx;}
  if(dy>0&&B){
   const old=z;
   y=Y+Math.cos(B)*dy-Math.sin(B)*old;
   z=Math.sin(B)*dy+Math.cos(B)*old;
  }
  return [x,y,z];
 }
 const round=n=>Math.round(n*1e6)/1e6;
 const stampKey=points=>points.map(([x,y])=>round(x)+","+round(y)).sort().join(";");
 function stamps(stock,reverse,rx,ry,a=0,b=0){
  if(!valid(stock,stocks.length))return [];
  return stocks[stock].holes.map(p=>fold(orientation(p,reverse),rx,ry,a,b));
 }
 function edition(seed){
  const i=normalize(seed,54),stock=i%3,reverse=i%6>=3,x=Math.floor(i/6)%3,y=Math.floor(i/18);
  const witness=stamps(stock,reverse,x,y,Math.PI,Math.PI).map(([u,v])=>[round(u),round(v)]);
  return {stock,reverse,x,y,witness};
 }
 const fresh=()=>({stock:null,reverse:false,x:0,y:0,folds:0,noticed:false,pressed:false,filed:false});
 function fit(e,s){
  if(s.stock===null||s.folds!==3)return {ready:false,pins:0};
  const layer=stamps(s.stock,s.reverse,s.x,s.y,Math.PI,Math.PI);
  const pins=layer.reduce((n,p)=>n+(e.witness.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.05)?1:0),0);
  return {ready:pins===3&&s.noticed&&s.stock===e.stock,pins};
 }
 function restore(e,v){
  const s=fresh();if(!v||typeof v!=="object")return s;
  s.stock=valid(v.stock,stocks.length)?v.stock:null;
  s.noticed=v.noticed===true;
  if(s.stock===null)return s;
  s.reverse=v.reverse===true;s.x=valid(v.x,3)?v.x:0;s.y=valid(v.y,3)?v.y:0;
  s.folds=[0,1,3].includes(v.folds)?v.folds:0;
  s.pressed=v.pressed===true&&fit(e,s).ready;
  s.filed=s.pressed&&v.filed===true;return s;
 }
 function act(e,s,id,n){
  if(id==="observe"){s.noticed=true;return "seen";}
  if(s.filed)return "filed";
  if(id==="take"){
   if(!s.pressed)return "nothing";
   s.filed=true;return "filed";
  }
  if(s.pressed){if(id==="lift"){s.pressed=false;return "lifted";}return "latched";}
  if(id==="stock"&&valid(n,stocks.length)){
   s.stock=n;s.reverse=false;s.folds=0;return "stock";
  }
  if(s.stock===null)return "empty";
  if(id==="turn"){s.reverse=!s.reverse;s.folds=0;return "turned";}
  if((id==="x"||id==="y")&&valid(n,rails.length)){
   s[id]=n;s.folds=id==="x"?0:s.folds&1;return "rail";
  }
  if(id==="foldX"){
   if(s.folds&2)return "sidefirst";
   s.folds^=1;return "folded";
  }
  if(id==="foldY"){
   if(!(s.folds&1))return "longfirst";
   s.folds^=2;return "folded";
  }
  if(id==="press"){
   if(!s.noticed)return "witness";
   if(s.folds!==3)return "open";
   if(!fit(e,s).ready)return "catch";
   s.pressed=true;return "pressed";
  }
  return "nothing";
 }
 function quadrants(s,a,b){
  const x=rails[s.x],y=rails[s.y],p=(x,y)=>fold([x,y,0],s.x,s.y,a,b);
  return [[0,x,0,y],[x,side,0,y],[0,x,y,side],[x,side,y,side]].map(([u,v,w,z],i)=>({
   order:((i&1)?(clip(a)>Math.PI*.5?2:-2):0)+((i&2)?(clip(b)>Math.PI*.5?4:-4):0),
   corners:[p(u,w),p(v,w),p(v,z),p(u,z)]
  })).sort((j,k)=>j.order-k.order);
 }
 return Object.freeze({key,rails,side,stocks,fold,stamps,stampKey,edition,restore,fresh,fit,act,quadrants});
})();
if(typeof module==="object"&&module.exports)module.exports=CreasedAddress;
