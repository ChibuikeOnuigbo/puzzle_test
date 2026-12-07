/* A measured view through each particular jamb. Destination faces are
 * limited to the real bay and the reticle ray still respects the leaf. */
"use strict";
const ApronAdjacent=((R,T,S)=>{
const P=(x,y,z)=>({x,y,z}),sum=(a,b)=>P(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>P(a.x-b.x,a.y-b.y,a.z-b.z),
 dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,mul=(p,k)=>P(p.x*k,p.y*k,p.z*k);
const stock=Object.freeze({
 storage:{entry:P(-1.69,0,-2.86),normal:P(0,0,1),ink:[.181,.175,.148]},
 stagewing:{entry:P(-1.69,0,-2.86),normal:P(0,0,1),ink:[.175,.157,.143]},
 callroom:{entry:P(-1.69,0,-2.86),normal:P(0,0,1),ink:[.137,.159,.164]}
});
function own(slot){
 const p=T.threshold["apron"+slot];if(!p)return null;
 const yaw=p.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw),
   x=p.x+c*R.width*.5,z=p.z-s*R.width*.5;
 return S.basis(P(x,p.y,z),P(s,0,c));
}
function surfaces(t,slot,eye,nearby){
 const room=t.order[slot],r=stock[room],a=own(slot);
 if(!r||!a||t.pegs[slot].turn||!Array.isArray(nearby))return [];
 const src=S.basis(r.entry,r.normal),extent=2.41,gap=R.width-.018,floor=2.17;
 return nearby.map(face=>{
   const poly=S.volume(a,src,gap,floor,extent,face.v);
   if(poly.length<3)return null;
   const cropped=S.slice(eye,a,a,gap,floor,extent,poly),v=cropped.map(v=>S.projectToJamb(eye,a,v));
   if(v.length<3||v.some(x=>x===null))return null;
   // Resolve the clipping plane's numerical tolerance back onto the
   // exact rectangle before handing it to a fixed-view painter.
   const inset=k=>Math.max(-gap*.5,Math.min(gap*.5,k));
   const clipped=v.map(p=>sum(a.anchor,sum(mul(a.right,inset(dot(sub(p,a.anchor),a.right))),
      P(0,Math.min(floor,Math.max(0,p.y-a.anchor.y)),0))));
   const step=cropped.reduce((acc,o)=>acc+dot(sub(o,a.anchor),a.forward),0)/cropped.length,
       fog=Math.max(0,Math.min(.47,.085+step*.15)),c=face.c.map((v,i)=>v*.71*(1-fog)+r.ink[i]*fog);
   return {v:clipped,c,z:step};
 }).filter(x=>x!==null).sort((a,b)=>b.z-a.z);
}
function native(t,slot,faces){
 const room=t.order[slot],r=stock[room],a=own(slot);
 if(!r||!a||t.pegs[slot].turn||!Array.isArray(faces))return [];
 const source=S.basis(r.entry,r.normal),w=R.width-.018,y=2.17,z=2.39;
 const surface=(x,h,d)=>sum(a.anchor,sum(mul(a.right,x),sum(P(0,h,0),mul(a.forward,d))));
 const color=r.ink.map(x=>x*.59),Q=(x,z,y)=>surface(x,y,z),f=(v,c=color)=>({v,c});
 const t0=w*.5, t1=t0+z*.19;
 const out=[f([Q(-t1,z,0),Q(t1,z,0),Q(t1,z,y+.18),Q(-t1,z,y+.18)])];
 for(const side of [-1,1]){
  out.push(f([Q(side*t0,.013,0),Q(side*t1,z,0),Q(side*t1,z,y+.18),Q(side*t0,.013,y)]));
  out.push(f([Q(side*t0,.013,y),Q(side*t1,z,y+.18),Q(0,z,y+.18),Q(0,.013,y)]));
 }
 for(const face of faces){
  const v=S.volume(a,source,w,y,z,face.v);
  if(v.length<3)continue;
  const d=v.reduce((n,p)=>n+dot(sub(p,a.anchor),a.forward),0)/v.length;
  const fog=Math.min(.52,.1+.16*d);
  out.push(f(v,face.c.map((x,i)=>x*.8*(1-fog)+r.ink[i]*fog)));
 }
 return out;
}
function openRay(t,slot,eye,axis){
 const a=own(slot),k=t.pegs[slot];if(!a||!k||k.turn)return null;
 const face=dot(axis,a.forward);if(face<=1e-5)return null;
 const depth=dot(sub(a.anchor,eye),a.forward)/face;
 if(depth<.03||depth>5.7)return null;
 const tip=sum(eye,mul(axis,depth)),inside=sub(tip,a.anchor),reach=dot(inside,a.right);
 if(Math.abs(reach)>R.width*.49||inside.y<.018||inside.y>2.17)return null;
 const hinge=T.threshold["apron"+slot],blade=R.rig(hinge,k.phase);
 if(R.overlap(eye,sum(tip,mul(a.forward,.037)),blade))return null;
 return {room:t.order[slot],portal:tip,distance:depth};
}
return Object.freeze({own,surfaces,native,openRay,stock});
})(...(typeof module==="object"&&module.exports?[require("./ApronPortal"),require("./ApronTravel"),require("./ThresholdSlice")]:[ApronPortal,ApronTravel,ThresholdSlice]));
if(typeof module==="object"&&module.exports)module.exports=ApronAdjacent;
