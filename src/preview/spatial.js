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
  // Apertures, interior jambs and the cap at a deleted wing share these
  // world units. A body's center alone cannot tell whether its shoulder fits.
  const grid=Object.freeze({
    hubX:3,hubZ:4,roomH:3.05,wingEnd:8.85,wingZ:2.47,
    sideOpening:.89,sideLintel:2.33,jambInner:.86,jambOuter:.99,jambDepth:.08,jambHeight:2.48,jambCapFloor:2.31,
    stairHalf:.80,stairZ:6.14,stairH:2.35,
    dadoStart:3.65,dadoOuter:-2.43,dadoInner:-2.31,dadoBottom:.02,dadoTop:.39,
  });
  const edgeSolid=(x0,z0,x1,z1,y0=0,y1=grid.roomH)=>solid("wall",x0,y0,z0,x1,y1,z1);
  const sideJambs=Object.freeze([
    edgeSolid(grid.hubX-grid.jambDepth,-grid.jambOuter,grid.hubX+grid.jambDepth,-grid.jambInner,0,grid.jambHeight),
    edgeSolid(grid.hubX-grid.jambDepth,grid.jambInner,grid.hubX+grid.jambDepth,grid.jambOuter,0,grid.jambHeight)
  ]);
  const jambCap=edgeSolid(grid.hubX-grid.jambDepth,-grid.jambOuter,grid.hubX+grid.jambDepth,grid.jambOuter,grid.jambCapFloor,grid.jambHeight);
  const sideOpenBoxes=Object.freeze([
    edgeSolid(grid.hubX,-grid.hubZ,grid.hubX,-grid.sideOpening),
    edgeSolid(grid.hubX,grid.sideOpening,grid.hubX,grid.hubZ),...sideJambs
  ]);
  const sideClosedBox=edgeSolid(grid.hubX,-grid.hubZ,grid.hubX,grid.hubZ);
  const stairOpenBoxes=Object.freeze([
    edgeSolid(-grid.hubX,grid.hubZ,-grid.stairHalf,grid.hubZ),
    edgeSolid(grid.stairHalf,grid.hubZ,grid.hubX,grid.hubZ),
  ]);
  const stairClosedBox=edgeSolid(-grid.hubX,grid.hubZ,grid.hubX,grid.hubZ);
  const dadoBox=edgeSolid(grid.dadoStart,grid.dadoOuter,grid.wingEnd,grid.dadoInner,grid.dadoBottom,grid.dadoTop);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function overlaps(box,x,z,r=actorRadius) {
    const dx=x-clamp(x,box.x0,box.x1),dz=z-clamp(z,box.z0,box.z1);
    return dx*dx+dz*dz<r*r;
  }
  function dreamPassage(x,z,r,westOpen,eastOpen,stairOpen,branch=null) {
    if(!Number.isFinite(x)||!Number.isFinite(z))return false;
    const side=Math.abs(x), wingOpen=x<0?westOpen:eastOpen;
    const {hubX,hubZ,wingZ,wingEnd,stairHalf,stairZ}=grid;
    // A branch owns its own floor and walls beyond the east wing seam.
    if(branch&&eastOpen&&z< -wingZ+r&&x>hubX){
      if(z<=-wingZ){if(!branch.contains(x,z,r))return false;}
      if(Math.abs(z+wingZ)<r&&branch.seam.some(b=>overlaps(b,x,z,r)))return false;
      if(z<=-wingZ||x>=branch.lo&&x<=branch.hi)return true;
    }
    if(z< -hubZ+r)return false;
    if(z>hubZ){
      if(!stairOpen||side>stairHalf-r||z>stairZ-r)return false;
    }else if(side>hubX){
      if(!wingOpen||side>wingEnd-r||Math.abs(z)>wingZ-r)return false;
      if(!(branch&&x>0)&&z<grid.dadoInner+r&&overlaps(dadoBox,side,z,r))return false;
    }
    if(side>hubX-grid.jambDepth-r&&side<hubX+grid.jambDepth+r) {
      if(wingOpen ? sideOpenBoxes.some(b=>overlaps(b,side,z,r)) : overlaps(sideClosedBox,side,z,r))return false;
    }
    if(z>hubZ-r&&z<hubZ+r) {
      if(stairOpen ? stairOpenBoxes.some(b=>overlaps(b,x,z,r)) : overlaps(stairClosedBox,x,z,r))return false;
    }
    return true;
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
  function dreamVisible(a,b,westOpen,eastOpen,stairOpen,branch=null) {
    const {hubX,hubZ,wingZ,wingEnd,roomH,sideOpening,sideLintel,stairHalf,stairZ,stairH}=grid;
    const crosses=(axis,plane,wall)=>{
      const delta=b[axis]-a[axis];
      if(!delta)return false;
      const t=(plane-a[axis])/delta;
      if(t<=.002||t>=.998)return false;
      const cross=axis==="x"?"z":"x";
      return wall(a[cross]+(b[cross]-a[cross])*t,a.y+(b.y-a.y)*t);
    };
    const wallSpan=(other,y,half,h=roomH)=>Math.abs(other)<=half&&y>=0&&y<=h;
    if(crosses("z",-hubZ,(x,y)=>wallSpan(x,y,hubX)))return false;
    if(crosses("z",hubZ,(x,y)=>wallSpan(x,y,hubX)&&(!stairOpen||Math.abs(x)>=stairHalf||y>=stairH)))return false;
    for(const side of [-1,1]){
      const open=side<0?westOpen:eastOpen;
      if(crosses("x",side*hubX,(z,y)=>wallSpan(z,y,hubZ)&&(!open||Math.abs(z)>=sideOpening||y>=sideLintel)))return false;
      if(open){
        const start={...a,x:a.x*side},end={...b,x:b.x*side};
        if(sideJambs.some(jamb=>rayHits(jamb,start,end))||rayHits(jambCap,start,end)||(!(branch&&side===1)&&rayHits(dadoBox,start,end)))return false;
        if(crosses("x",side*wingEnd,(z,y)=>wallSpan(z,y,wingZ)))return false;
        for(const z of [-wingZ,wingZ])if(crosses("z",z,(x,y)=>x*side>=hubX&&x*side<=wingEnd&&y>=0&&y<=roomH
          &&!(branch&&side===1&&z===-wingZ&&x>branch.lo&&x<branch.hi&&y<branch.head)))return false;
      }
      if(stairOpen&&crosses("x",side*stairHalf,(z,y)=>z>=hubZ&&z<=stairZ&&y>=0&&y<=stairH))return false;
    }
    return !stairOpen||!crosses("z",stairZ,(x,y)=>wallSpan(x,y,stairHalf,stairH));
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
  return {hub,west,vault,hubBoxes,westBoxes,vaultBoxes,actorRadius,watcherRadius,grid,solid,dreamPassage,dreamVisible,overlaps,rayHits,slide};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=PreviewSpatial;
