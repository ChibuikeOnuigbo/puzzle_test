/* transform actual destination-room geometry through an ordinary
 * jamb and clip the preview to the aperture's eye-dependent sight pyramid. */
"use strict";
const ThresholdSlice=(()=>{
const V=(x,y,z)=>({x,y,z}),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,
 sum=(a,b)=>V(a.x+b.x,a.y+b.y,a.z+b.z),rev=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z),times=(v,k)=>V(v.x*k,v.y*k,v.z*k),
 cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const finite=v=>v&&[v.x,v.y,v.z].every(Number.isFinite);
function basis(anchor,forward){
 if(!finite(anchor)||!finite(forward))return null;
 const r=Math.hypot(forward.x,forward.z);
 if(r<.0001)return null;
 return {anchor:{...anchor},forward:V(forward.x/r,0,forward.z/r),right:V(forward.z/r,0,-forward.x/r)};
}
function transform(dest,through,q){
 if(!dest||!through||!finite(q))return null;
 const v=rev(q,dest.anchor),x=dot(v,dest.right),z=dot(v,dest.forward);
 return sum(through.anchor,sum(times(through.right,x),sum(V(0,v.y,0),times(through.forward,z))));
}
function fringe(polygon,sign){
 let out=[];
 for(let k=0;k<polygon.length;k++){
   const a=polygon[(k+polygon.length-1)%polygon.length],b=polygon[k],u=sign(a),v=sign(b);
   if((u>=0)!==(v>=0))out.push(sum(a,times(rev(b,a),u/(u-v))));
   if(v>=0)out.push(b);
 }
 return out;
}
function limits(eye,through,w,h,maxDepth){
 if(!finite(eye)||!through||!Number.isFinite(w)||w<=0||!Number.isFinite(h)||h<=0||!Number.isFinite(maxDepth)||maxDepth<=0)return [];
 const {anchor,forward,right}=through;
 if(dot(rev(eye,anchor),forward)>-.001)return [];
 const c=(x,y)=>sum(anchor,sum(times(right,x*w),V(0,y*h,0))),
  quad=[c(-.5,0),c(.5,0),c(.5,1),c(-.5,1)],center=sum(c(0,.5),times(forward,maxDepth*.55));
 const planes=hull(eye,quad,center);
 if(!planes.length)return [];
 return [p=>dot(rev(p,anchor),forward)-.004,p=>maxDepth-dot(rev(p,anchor),forward),...planes];
}
function hull(eye,quad,center){
 return quad.map((a,i)=>{
   const b=quad[(i+1)%quad.length],raw=cross(rev(a,eye),rev(b,eye)),r=Math.hypot(raw.x,raw.y,raw.z);
   const n=times(raw,(r<.000001?0:Math.sign(dot(raw,rev(center,eye)))/r));
   return p=>dot(n,rev(p,eye))+.000001;
 });
}
function slice(eye,through,destination,w,h,maxDepth,patch){
 if(!Array.isArray(patch)||patch.length<3||!patch.every(finite))return [];
 const ls=limits(eye,through,w,h,maxDepth);if(!ls.length)return [];
 let faces=patch.map(q=>transform(destination,through,q));if(faces.some(q=>!q))return [];
 for(const sign of ls){faces=fringe(faces,sign);if(faces.length<3)return [];}
 return faces;
}
// Geometry available behind the physical wall must also stay inside the
// connecting bay. Only the native depth buffer chooses what the viewer sees.
function volume(through,dest,w,h,depth,patch){
 if(!through||!dest||![w,h,depth].every(a=>Number.isFinite(a)&&a>0)||!Array.isArray(patch)||!patch.every(finite))return [];
 let points=patch.map(p=>transform(dest,through,p));
 const local=p=>rev(p,through.anchor),z=p=>dot(local(p),through.forward),x=p=>dot(local(p),through.right);
 const maxHalf=p=>w*.5+Math.max(0,z(p))*.19;
 const limits=[p=>z(p)-.012,p=>depth-z(p),p=>maxHalf(p)-x(p),p=>maxHalf(p)+x(p),
  p=>local(p).y+.025,p=>h+.18-local(p).y];
 for(const clip of limits){points=fringe(points,clip);if(points.length<3)return [];}
 return points;
}
const jamb=(through,w,h)=>{
 if(!through||![w,h].every(a=>Number.isFinite(a)&&a>0))return [];
 const a=through.anchor,v=through.right;return [sum(a,times(v,-w/2)),sum(a,times(v,w/2)),
   sum(sum(a,times(v,w/2)),V(0,h,0)),sum(sum(a,times(v,-w/2)),V(0,h,0))];
};
function projectToJamb(eye,through,p){
 if(!finite(eye)||!through||!finite(p))return null;
 const ray=rev(p,eye),den=dot(ray,through.forward);
 if(den<=.00001)return null;
 const t=dot(rev(through.anchor,eye),through.forward)/den;
 return t>=0&&t<=1.000001?sum(eye,times(ray,t)):null;
}
return Object.freeze({basis,transform,slice,volume,jamb,projectToJamb});
})();
if(typeof module==="object"&&module.exports)module.exports=ThresholdSlice;
