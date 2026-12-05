/* Authored contact geometry for the walkable dream. These boxes are world
 * units and are also drawn; the camera never gets its own invisible furniture. */
"use strict";
const PreviewSpatial=(()=>{
  const actorRadius=.14, watcherRadius=.18;
  const solid=(material,x0,y0,z0,x1,y1,z1)=>Object.freeze({material,x0,y0,z0,x1,y1,z1});
  const hub=Object.freeze({
    viewerBase:solid("floor",-.54,0,2.10,.54,1.04,2.43),
    viewerFace:solid("brass",-.52,.98,2.04,.53,1.74,2.19),
    winchFoot:solid("metal",1.05,0,-2.83,2.01,.23,-2.60),
    winchBase:solid("metal",.98,.20,-2.85,2.05,.79,-2.57),
    winchColumn:solid("brass",1.66,.75,-2.65,2.01,1.60,-2.47),
    winchHandle:solid("metal",1.74,1.14,-2.58,2.01,1.39,-2.40),
    lampPost:solid("floor",-2.70,0,-3.87,-2.50,2.33,-2.34),
    lampBracket:solid("metal",-2.61,1.21,-3.32,-2.44,1.26,-2.97),
    slideSupport:solid("metal",-.31,0,-1.70,.33,.56,-1.61),
    slideShelf:solid("floor",-.39,.55,-1.73,.42,.69,-1.50),
    slideBack:solid("metal",-.32,.69,-1.72,.31,1.48,-1.68)
  });
  const west=Object.freeze({
    frameSupport:solid("metal",-6.78,0,-1.65,-5.89,.52,-1.54),
    frameShelf:solid("floor",-6.85,.51,-1.68,-5.83,.78,-1.31),
    frameBack:solid("metal",-6.81,.78,-1.48,-5.95,1.75,-1.42)
  });
  const vault=Object.freeze({
    cabinet:solid("metal",-3.30,0,-2.30,-2.20,2,-1.60),
    crate:solid("metal",2.55,0,-3.50,3.55,.45,-2.60),
    stand:solid("floor",-.65,0,1.92,.65,.93,2.53),
    machine:solid("metal",-.49,.93,2.08,.49,1.65,2.35)
  });
  const hubBoxes=Object.freeze(Object.values(hub)), westBoxes=Object.freeze(Object.values(west)), vaultBoxes=Object.freeze(Object.values(vault));
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function overlaps(box,x,z,r=actorRadius) {
    const dx=x-clamp(x,box.x0,box.x1),dz=z-clamp(z,box.z0,box.z1);
    return dx*dx+dz*dz<r*r;
  }
  function rayHits(box,a,b) {
    let near=.002,far=.998;
    for(const [k,lo,hi] of [["x",box.x0,box.x1],["y",box.y0,box.y1],["z",box.z0,box.z1]]){
      const v=a[k],d=b[k]-v;
      if(!d){if(v<=lo||v>=hi)return false;continue;}
      const u=(lo-v)/d,w=(hi-v)/d;
      near=Math.max(near,Math.min(u,w));far=Math.min(far,Math.max(u,w));
      if(near>=far)return false;
    }
    return true;
  }
  function slide(p,dx,dz,allow) {
    if(![p.x,p.z,dx,dz].every(Number.isFinite))return false;
    const size=Math.hypot(dx,dz);
    if(!size||size>1)return false;
    const steps=Math.ceil(size/.045),x=dx/steps,z=dz/steps,startX=p.x,startZ=p.z;
    for(let step=0;step<steps;step++){
      if(x&&allow(p.x+x,p.z))p.x+=x;
      if(z&&allow(p.x,p.z+z))p.z+=z;
    }
    return startX!==p.x||startZ!==p.z;
  }
  return {hub,west,vault,hubBoxes,westBoxes,vaultBoxes,actorRadius,watcherRadius,overlaps,rayHits,slide};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=PreviewSpatial;
