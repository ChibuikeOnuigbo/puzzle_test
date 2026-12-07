/* A marked vertical threshold that can turn while unobserved. Local sign,
 * handle and width all use the same transform as the actual moving leaf. */
"use strict";
const ApronPortal=(()=>{
const P=(x,y,z)=>({x,y,z}),v=p=>p&&[p.x,p.y,p.z].every(Number.isFinite),
 clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pi=Math.PI,sins=Math.sin,coss=Math.cos;
const d=.101,width=1.04,height=2.20,sweepRadius=.28;
const parts=Object.freeze({
 latch:{u:.891,y:1.10,n:-d*.57}, lettering:{u:.505,y:1.80,n:-d*.57},
 lower:{u:.515,y:.49,n:0},upper:{u:.524,y:1.79,n:0}
});
const use=(k,b,dir)=>P(b.x+coss(dir)*k.u+sins(dir)*k.n,b.y+k.y,b.z-sins(dir)*k.u+coss(dir)*k.n);
function rig(anchor,angle){
 if(!v(anchor)||!Number.isFinite(angle))return null;
 const swing=clamp(angle,0,pi*.91),θ=swing+(Number.isFinite(anchor.yaw)?anchor.yaw:0),tr=(u,y,n)=>use({u,y,n},anchor,θ);
 const paint=Object.fromEntries(Object.entries(parts).map(([k,p])=>[k,tr(p.u,p.y,p.n)]));
 return {anchor,angle:θ,swing,paint,latch:paint.latch,corners:[tr(0,0,-d*.5),tr(width,0,-d*.5),
   tr(width,height,-d*.5),tr(0,height,-d*.5)],edge:[tr(0,0,0),tr(width,0,0)],toWorld:tr};
}
function local(pt,r){
 const x=pt.x-r.anchor.x,z=pt.z-r.anchor.z;
 return P(coss(r.angle)*x-sins(r.angle)*z,pt.y-r.anchor.y,sins(r.angle)*x+coss(r.angle)*z);
}
function touch(r,p,rad=sweepRadius,body=1.53){
 if(!r||!v(p)||!Number.isFinite(rad)||rad<0||!Number.isFinite(body)||body<0)return true;
 const u=local(p,r),sq=(n,a,b)=>Math.pow(n-clamp(n,a,b),2);
 if(u.y+body<0||u.y>height)return false;
 return sq(u.x,0,width)+sq(u.z,-d*.5,d*.5)<=rad*rad;
}
function overlap(a,b,r,band=0){
 if(!a||!b||!r||![a?.x,a?.y,a?.z,b?.x,b?.y,b?.z].every(Number.isFinite))return true;
 const u=local(a,r),w=local(b,r),dim={x:[-band,width+band],y:[-band,height+band],z:[-d*.5-band,d*.5+band]};
 let l=0,h=1;
 for(const k of ["x","y","z"]){
  const [p,q]=dim[k],step=w[k]-u[k];
  if(Math.abs(step)<1e-11){if(u[k]<p||u[k]>q)return false;continue;}
  const a=(p-u[k])/step,b=(q-u[k])/step;
  l=Math.max(l,Math.min(a,b));h=Math.min(h,Math.max(a,b));if(h<l)return false;
 }
 return h>=l;
}
function swept(anchor,from,to,actors=[],objects=[]){
 if(!v(anchor)||![from,to].every(Number.isFinite))return true;
 if(actors.some(p=>!v(p)||!Number.isFinite(p.radius)||!Number.isFinite(p.height)))return true;
 if(objects.some(p=>!v(p)||!Number.isFinite(p.radius)))return true;
 const step=.008,iterations=Math.max(1,Math.ceil(Math.abs(to-from)/step));
 for(let i=0;i<=iterations;i++){
    // Angular padding covers unsampled positions between adjacent samples:
    // the furthest edge travels less than width*step per interval.
    const pad=width*step*.51,current=rig(anchor,from+(to-from)*i/iterations);
    if(actors.some(p=>touch(current,p,p.radius+pad,p.height))||objects.some(p=>touch(current,p,p.radius+pad,p.radius*2)))return true;
 }
 return false;
}
function seen(r,camera,lit,sight=()=>true){
 if(!r||!v(camera?.p)||!v(camera?.look)||!lit)return false;
 const f=camera.look,len=Math.hypot(f.x,f.y,f.z),h=Math.hypot(f.x,f.z);
 if(len<1e-10)return false;
 const l=P(f.x/len,f.y/len,f.z/len),right=h>.00001?P(f.z/h,0,-f.x/h):P(1,0,0),
 up=P(l.y*right.z-l.z*right.y,l.z*right.x-l.x*right.z,l.x*right.y-l.y*right.x);
 const mul=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,rel=p=>P(p.x-camera.p.x,p.y-camera.p.y,p.z-camera.p.z),
  axis=p=>mul(rel(p),l),side=p=>mul(rel(p),right),top=p=>mul(rel(p),up);
 // Same normalized focal length as the native rasterizer. Use the
 // current viewport, including the narrower vertical phone camera.
 const aspect=clamp(Number(camera.aspect)||16/9,.55,3),focal=1.48,margin=.017;
 const planes=[p=>axis(p)-.052,p=>8.05-axis(p),p=>axis(p)*aspect/focal-side(p)+margin,
   p=>axis(p)*aspect/focal+side(p)+margin,p=>axis(p)/focal-top(p)+margin,p=>axis(p)/focal+top(p)+margin];
 const surfaces=[r.corners,r.corners.map((_,i)=>r.toWorld(i===1||i===2?width:0,i>=2?height:0,d*.5))];
 for(let j=0;j<4;j++){
   const k=(j+1)%4;surfaces.push([surfaces[0][j],surfaces[0][k],surfaces[1][k],surfaces[1][j]]);
 }
 for(let poly of surfaces){
  for(const plane of planes){
   const out=[];
   for(const [i,b] of poly.entries()){
    const a=poly[(i+poly.length-1)%poly.length],u=plane(a),w=plane(b);
    if((u>=0)!==(w>=0)){const n=u/(u-w);out.push(P(a.x+(b.x-a.x)*n,a.y+(b.y-a.y)*n,a.z+(b.z-a.z)*n));}
    if(w>=0)out.push(b);
   }
   poly=out;if(poly.length<3)break;
  }
  if(poly.length<3)continue;
  const center=poly.reduce((a,b)=>P(a.x+b.x/poly.length,a.y+b.y/poly.length,a.z+b.z/poly.length),P(0,0,0));
  if([center,...poly].some(p=>sight(camera.p,p)))return true;
 }
 return false;
}
return Object.freeze({rig,touch,overlap,swept,seen,width,height,parts});
})(...(typeof module==="object"&&module.exports?[]:[]));
if(typeof module==="object"&&module.exports)module.exports=ApronPortal;
