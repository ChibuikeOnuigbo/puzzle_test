"use strict";

// World units are metres. The stage, collision and sight use these same solids.
const UnderShelfGeometry=(()=>{
const inside = Object.freeze({left:-4.5,right:4.5,near:-3.3,far:3.3});
const profiles = Object.freeze({
  person:Object.freeze({r:.31,h:1.68,eye:1.48}),
  crawler:Object.freeze({r:.22,h:.32,eye:.24})
});
const bays = Object.freeze([-2.85,-.75,1.35]);
const rails=Object.freeze([-1.98,-.48,1.02]);
const sleeves=Object.freeze([[-.70,2.40],[-2.70,2.40],[-2.40,.80]].map(Object.freeze));
const lintel=.46;
const wallNear=-.23,wallFar=.23,wallRight=3.05;
const box=(lo,hi,near,far,bottom=0,top=2.56)=>Object.freeze({lo,hi,near,far,bottom,top});

function layout(seed) {
  const n=Number(seed)>>>0;
  const live=n%3;
  const slot=bays[live], left=slot-.44,right=slot+.44;
  const partition=Object.freeze([
    box(inside.left,left,wallNear,wallFar),
    box(left,right,wallNear,wallFar,lintel),
    box(right,wallRight,wallNear,wallFar)
  ]);
  // A rough strip ends at two false bays; only one rail has an actual slot
  // to accept the trolley. These are staging positions, not teleport gates.
  const tray=sleeves[live][Math.floor(n/3)%2];
  return Object.freeze({live,slot,tray,partition,archX:3.67});
}
function trolley(x,z) { return box(x-.48,x+.48,z-.16,z+.16,0,.61); }

function solids(room,cart) { return cart ? [...room.partition,cart] : room.partition; }
function fits(room,body,x,z,cart) {
  if(!Number.isFinite(x)||!Number.isFinite(z))return false;
  if(x-body.r<inside.left || x+body.r>inside.right ||
     z-body.r<inside.near || z+body.r>inside.far)return false;
  for(const wall of solids(room,cart)){
    if(body.h<=wall.bottom||wall.top<=0)continue;
    const dx=x-Math.max(wall.lo,Math.min(x,wall.hi));
    const dz=z-Math.max(wall.near,Math.min(z,wall.far));
    if(dx*dx+dz*dz<body.r*body.r)return false;
  }
  return true;
}

function trace(wall,from,to) {
  let start=0,end=1;
  for (const [axis,min,max] of [["x",wall.lo,wall.hi],["y",wall.bottom,wall.top],["z",wall.near,wall.far]]) {
    const origin=from[axis],step=to[axis]-origin;
    if(Math.abs(step)<1e-9){
      if(origin<min||origin>max)return false;
      continue;
    }
    const a=(min-origin)/step,b=(max-origin)/step;
    start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b));
    if(start>end)return false;
  }
  return true;
}
const visible=(room,from,to,cart)=>!solids(room,cart).some(wall=>trace(wall,from,to));

function march(room,body,from,to,cart) {
  if(!fits(room,body,from.x,from.z,cart)||!fits(room,body,to.x,to.z,cart))return false;
  const length=Math.hypot(to.x-from.x,to.z-from.z);
  const ticks=Math.max(1,Math.ceil(length/(body.r*.43)));
  for(let i=1;i<ticks;i++){
    const t=i/ticks;
    if(!fits(room,body,from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t,cart))return false;
  }
  return true;
}

return Object.freeze({inside,profiles,bays,rails,lintel,wallNear,wallFar,wallRight,layout,trolley,fits,visible,march});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UnderShelfGeometry;
