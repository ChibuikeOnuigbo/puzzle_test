/* Untethered prototype: housing a sculpted face, not entering a code.
 * The capture, collision and material work share real witness points. */
"use strict";
const MaskCradle=(()=>{
const P=(x,y,z)=>({x,y,z}),mix=(a,b,k)=>a+(b-a)*k,own=(v)=>v&&[v.x,v.y,v.z].every(Number.isFinite),
 length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),turn=Math.PI/2,
 box=Object.freeze({x0:-3.5,x1:3.5,z0:-2.65,z1:2.95}),
 table=Object.freeze({x0:.62,x1:2.3,z0:.03,z1:.86,height:1.11}),
 pegs=Object.freeze([
 {center:P(-2.66,1.43,1.90),foot:P(-2.66,0,1.39),stop:"right"},
 {center:P(-1.58,1.43,1.90),foot:P(-1.58,0,1.39),stop:"left"},
 {center:P(-.51,1.43,1.90),foot:P(-.51,0,1.39),stop:"right"}
 ]),
 home=Object.freeze(P(-2.90,0,-2.30)),out=Object.freeze(P(2.90,0,-2.30)),
 cradle=Object.freeze(P(1.47,1.218,.47)),reach=Object.freeze(P(1.47,0,-.44)),
 witness=Object.freeze(P(1.97,1.48,1.42));
const masks=Object.freeze([
 {width:.342,chin:.214,height:.364,peg:[P(-.069,.054,.029),P(.133,-.081,.034)],cut:".017",tone:0},
 {width:.359,chin:.196,height:.353,peg:[P(-.103,-.051,.030),P(.118,.102,.022)],cut:".029",tone:1},
 {width:.348,chin:.229,height:.341,peg:[P(-.092,.108,.019),P(.134,-.114,.027)],cut:".021",tone:2}
 ]);
 const normals=[P(0,0,-1),P(1,0,0),P(0,0,1),P(-1,0,0)];
function hash(n){let x=Number(n)>>>0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);return (x^x>>>16)>>>0;}
function real(n){const id=hash(n),proper=id%3,angle=(id>>>6)%4;
 const arrangement=[0,1,2].map(i=>(i+(id>>>13)%3)%3);
 return {id,proper,angle,arrangement};
}
const matrix=(angle)=>({c:Math.cos(angle),s:Math.sin(angle)});
function posed(origin,angle,p){const {c,s}=matrix(angle);return P(origin.x+p.x*c+p.z*s,origin.y+p.y,origin.z+p.z*c-p.x*s);}
const vec=(a,b)=>P(a.x-b.x,a.y-b.y,a.z-b.z);
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
function reflected(q,origin,normal){
 if(![q,origin,normal].every(own))return null;
 const norm=dot(normal,normal);if(norm<1e-8)return null;
 const k=dot(vec(q,origin),normal)*2/norm;
 return P(q.x-k*normal.x,q.y-k*normal.y,q.z-k*normal.z);
}
function opening(eye,q,mirror,n){
 const ghost=reflected(q,mirror,n);if(!ghost)return null;
 const ray=vec(ghost,eye),r=dot(ray,n);
 if(Math.abs(r)<.0001)return null;
 const s=dot(vec(mirror,eye),n)/r;if(s<=0||s>=1||dot(vec(eye,mirror),n)*dot(vec(q,mirror),n)<=0)return null;
 const at=P(eye.x+s*ray.x,eye.y+s*ray.y,eye.z+s*ray.z),right=P(n.z,0,-n.x);
 return Math.abs(dot(vec(at,mirror),right))<=.51&&Math.abs(at.y-mirror.y)<=.44?at:null;
}
function witnessDots(e){
 return masks[e.proper].peg.map(q=>posed(witness,e.angle*turn,q));
}
const onFoot=(p,k,r)=>own(p)&&Math.hypot(p.x-k.x,p.z-k.z)<r;
function corridor(a,b,r=.178){
 if(![a,b].every(own)||r<.08||r>.42)return false;
 const gap=(p)=>p.x-r>box.x0&&p.x+r<box.x1&&p.z-r>box.z0&&p.z+r<box.z1;
 if(!gap(a)||!gap(b))return false;
 const blocked=(b0)=>{
  let lo=0,hi=1;
  for(const k of ["x","z"]){
   const x=b0[k+"0"]-r,X=b0[k+"1"]+r,q=b[k]-a[k];
   if(Math.abs(q)<1e-8){if(a[k]<x||a[k]>X)return false;continue;}
   const l=(x-a[k])/q,u=(X-a[k])/q;
   lo=Math.max(lo,Math.min(l,u));hi=Math.min(hi,Math.max(l,u));
   if(lo>hi)return false;
  }
  return true;
 };
 return ![table,{x0:-3.15,x1:.06,z0:2.13,z1:2.30},{x0:1.84,x1:2.18,z0:1.30,z1:1.54}].some(blocked);
}
function fresh(n,raw){
 const e=real(n),valid=raw?.id===e.id,held=valid&&[0,1,2].includes(raw?.held)?raw.held:null,
  yaw=valid&&[0,1,2,3].includes(raw?.yaw)?raw.yaw:0;
 const placed=valid&&raw?.fitted===true&&held===e.proper&&yaw===e.angle;
 return {e,held,used:valid&&raw?.used===true&&held!==null,yaw,fitted:placed,collected:placed&&raw?.collected===true,
  pose:yaw*turn,rotation:null,scratch:false};
}
function acquire(w,i,p){
 const pos=pegs[i];
 if(!pos||w.held!==null||w.collected||!onFoot(p,pos.foot,.49)||!corridor(p,p))return false;
 w.held=w.e.arrangement[i];w.pose=0;w.yaw=0;w.used=false;w.scratch=false;return true;
}
function returnToPeg(w,i,p){
 if(!pegs[i]||w.held===null||w.e.arrangement[i]!==w.held||w.fitted||w.rotation||!onFoot(p,pegs[i].foot,.49))return false;
 w.held=null;w.used=false;w.scratch=false;return true;
}
function rotate(w,d,p){
 if(![1,-1].includes(d)||w.held===null||w.fitted||w.rotation||!onFoot(p,reach,.50))return false;
 w.rotation={from:w.pose,to:w.pose+turn*d,slot:(w.yaw+4+d)%4,s:0};return true;
}
function tick(w,dt){
 const q=w.rotation;if(!q||!Number.isFinite(dt)||dt<=0)return false;
 q.s=Math.min(1,q.s+Math.min(.08,dt)/.31);const a=q.s*q.s*(3-2*q.s);
 w.pose=mix(q.from,q.to,a);
 if(q.s===1){w.yaw=q.slot;w.pose=w.yaw*turn;w.rotation=null;w.used=true;}
 return true;
}
function contacts(w){
 if(w.held===null)return [];
 return masks[w.held].peg.map(q=>posed(cradle,w.pose,q));
}
function seat(w,p){
 if(!onFoot(p,reach,.49)||w.held===null||w.rotation||w.fitted)return "not reached";
 if(!w.used&&w.e.angle!==0)return "turn the face";
 const guide=masks[w.e.proper].peg.map(q=>posed(cradle,w.e.angle*turn,q)),spots=contacts(w);
 if(w.held!==w.e.proper||!spots.every((q,i)=>length(q,guide[i])<.024)){
  w.scratch=true;
  return "edge holds";
 }
 w.fitted=true;w.scratch=false;return "seated";
}
function claim(w,p){
 if(!w.fitted||w.collected||!onFoot(p,reach,.49)||!corridor(p,p))return false;
 w.collected=true;return true;
}
function exit(w,p){if(onFoot(p,home,.44))return "apron";if(onFoot(p,out,.44))return "wardrobe";return null;}
const save=w=>({id:w.e.id,held:w.held,used:w.used,yaw:w.yaw,fitted:w.fitted,collected:w.collected});
return {box,real,posed,reflected,opening,witnessDots,corridor,fresh,acquire,returnToPeg,rotate,tick,contacts,
 seat,claim,exit,save,masks,normals,pegs,home,out,reach,table,witness,cradle};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MaskCradle;
