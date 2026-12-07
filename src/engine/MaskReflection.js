/* A bounded, angled dressing glass and overlapping contact relief. The
 * ghost plane reflects an object, not a camera screenshot or UI label. */
"use strict";
const MaskReflection=(()=>{
const D=typeof module!=="undefined"&&module.exports?require("./MaskCradle"):MaskCradle,V=(x,y,z)=>({x,y,z}),sum=(a,b)=>V(a.x+b.x,a.y+b.y,a.z+b.z),
 scale=(a,k)=>V(a.x*k,a.y*k,a.z*k),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const unit=v=>scale(v,1/Math.hypot(v.x,v.y,v.z));
const normal=Object.freeze(unit(V(-.391,0,-.921))), right=Object.freeze(V(normal.z,0,-normal.x)),
 plane=Object.freeze(V(2.86,1.49,2.58)),eyePoint=Object.freeze(V(2.96,1.52,1.05));
function invert(p){return D.reflected(p,plane,normal);}
function glass(t){
  const visible=D.witnessDots(t.e);
  return visible.map(p=>({fixed:p,reflection:invert(p)}));
}
function at(v,w){
  if(!Number.isFinite(v)||!Number.isFinite(w)||Math.abs(v)>.52||Math.abs(w)>.45)return null;
  return sum(plane,sum(scale(right,v),V(0,w,0)));
}
function check(w,eye,sight=()=>true){
  return glass(w).map(a=>{
   const point=D.opening(eye,a.fixed,plane,normal);
   return {real:a.fixed,seen:point===null?false:sight(eye,point)&&sight(point,a.fixed),hit:point};
  });
}
// A photograph-like front view is still drawn from actual object vertices.
// Project and mask the two cues at the glass plane, while native depth can
// use the farther virtual coordinates after the physical clip.
function body(t,eye,vertices){
 if(!Array.isArray(vertices)||vertices.length<3)return null;
 const sub=(a,b)=>sum(a,scale(b,-1)),eyeLocal=sub(eye,plane),E=dot(eyeLocal,normal);
 const u=dot(eyeLocal,right),v=eyeLocal.y;
 if(!Number.isFinite(E)||E<=1e-6)return null;
 let poly=vertices.map(invert).filter(Boolean).map(o=>sub(o,plane));
 const d=o=>-dot(o,normal),total=o=>E+d(o),x=o=>d(o)*u+E*dot(o,right),y=o=>d(o)*v+E*o.y;
 const planes=[o=>d(o)-.004,o=>.51*total(o)-x(o),o=>.51*total(o)+x(o),
   o=>.44*total(o)-y(o),o=>.44*total(o)+y(o)];
 for(const g of planes){
  const result=[];
  for(const [i,b] of poly.entries()){
   const a=poly[(i+poly.length-1)%poly.length],A=g(a),B=g(b);
   if((A>=0)!==(B>=0))result.push(sum(a,scale(sub(b,a),A/(A-B))));
   if(B>=0)result.push(b);
  }
  poly=result;if(poly.length<3)return null;
 }
 return poly.map(o=>{
   const across=x(o)/total(o),high=y(o)/total(o);
   return {near:sum(plane,sum(scale(right,across),V(0,high,0))),far:sum(plane,o),along:across};
 });
}
return {plane,normal,right,eyePoint,glass,at,check,body};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MaskReflection;
