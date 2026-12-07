/* Original low pipe-crawler. Measured gait cadence adapted from the
 * owner's centipede reference; artwork and joint-chain math are original. */
"use strict";
const PitMoutherRig=(()=>{
const pi=Math.PI,TAU=2*pi,rates=Object.freeze({crawl:4*1.6,run:6.4*1.6,walk:3*1.6});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const P=(x,y,z)=>({x,y,z});
const T=Object.freeze({stems:9,width:.63,length:1.13,mouthRadius:.102,ground:0});
function fresh(){return {cycle:0,hold:0,mode:"crawl",dropTime:0};}
function advance(r,{mode="crawl",distance=0,seconds=0,held=false}){
 if(!r||!Number.isFinite(seconds)||!Number.isFinite(distance)||seconds<0||distance<0)return r;
 if(held||distance<=.0006||!rates[mode])return r;
 const speed=mode==="run"?1.69:mode==="walk"?1.11:.88,moving=Math.min(seconds,distance/speed),k=clamp(moving,0,.132);
 return {mode,cycle:(r.cycle+(rates[mode]*k))%TAU,hold:Math.min(.28,r.hold+seconds),dropTime:(r.dropTime+k)%20};
}
function native(r,front={x:0,y:0,z:0},yaw=0){
 if(!r||![r.cycle,front?.x,front?.y,front?.z,yaw].every(Number.isFinite))return null;
 const s=Math.sin(yaw),c=Math.cos(yaw),x=r.cycle,
    transform=(u,v,d)=>P(front.x+c*u-s*d,front.y+v,front.z-s*u-c*d);
 const ribs=[],limbs=[],breath=.258+Math.abs(Math.sin(x))*.030;
 for(let i=0;i<T.stems;i++){
  const k=i/(T.stems-1),radius=.176-(.176-.095)*k,body=.076*Math.sin(x*1.3-i*.70)*(1-k*.30);
  const py=breath-.131*k+.013*Math.cos(x*.76-i*.50),z=k*T.length;
  ribs.push({p:transform(body,py,z),r:radius});
  if(i%2)continue;
  for(const side of [-1,1]){
   const theta=x*3+i*.90+(side>0?pi:0),lift=Math.max(0,Math.sin(theta)-1e-8)*.082,
         swing=.094*Math.cos(theta),width=(.295-k*.038)*side;
   // Every supporting foot is exactly on the floor, even on a capture
   // frame; fold is mild so the contact shadow doesn't move independently.
   const hinge=transform(body+side*radius*.63,py-.014,z+.022),
       knuckle=transform(body+width*.78,Math.max(lift+.041,py-.052),z+swing*.70),
       toe=transform(body+width,lift,z+swing);
   limbs.push({hinge,knuckle,toe,planted:lift<.00001});
  }
 }
 const jaw=.072+.047*Math.max(0,Math.sin(x*2.13)),bead=transform(.016,breath-jaw-.021,-.113);
 return {ribs,limbs,mouth:transform(0,breath*.96,-.085),jaw,bead};
}
const directionIndex=(eyes,front,yaw)=>((Math.round((Math.atan2(eyes.x-front.x,eyes.z-front.z)-yaw)*4/pi)%8)+8)%8;
function drop(r,p,dt){
 if(!r||!p||!Number.isFinite(r.dropTime)||r.dropTime<.24)return null;
 const t=(r.dropTime*1.4)%1;
 if(t<.38){
  const fall=Math.min(Math.max(0,p.bead.y),3.4*t*t),y=p.bead.y-fall;
  return {...p.bead,y:y<.004?.004:y,r:t>.31?.024:.011,hit:y<.004,dt};
 }
 return null;
}
return Object.freeze({fresh,advance,native,rates,directionIndex,drop,T});
})();
if(typeof module==="object"&&module.exports)module.exports=PitMoutherRig;
