/* A bound sprite pose from actual metre-scale travel, not the wall clock. */
"use strict";
const BellKeeperFrames=(()=>{
  const strideScale=4.6,cycle=4/strideScale,octant=Math.PI/4;
  const mod=(n,d)=>(n%d+d)%d;
  const wrap=n=>Math.atan2(Math.sin(n),Math.cos(n));
  function restore(e,snapshot){
    e.facing=Number.isFinite(snapshot?.facing)?wrap(snapshot.facing):Math.atan2(-e.position.x,-e.position.z);
    e.stride=Number.isFinite(snapshot?.stride)&&snapshot.stride>=0?
      (snapshot.stride<cycle?snapshot.stride:mod(snapshot.stride,cycle)):0;
  }
  function move(e,prior){
    const dx=e.position.x-prior.x,dz=e.position.z-prior.z,d=Math.hypot(dx,dz);
    if(!Number.isFinite(d)||d<.00001)return false;
    e.facing=Math.atan2(dx,dz);
    e.stride=mod(e.stride+d,cycle);
    return true;
  }
  function index(v,e){
    const yaw=Math.atan2(v.x-e.position.x,v.z-e.position.z)-e.facing;
    const direction=mod(Math.round(yaw/octant),8),phase=Math.floor(Math.max(0,e.stride)*strideScale)%4;
    return direction*4+phase;
  }
  function pose(id){
    const i=mod(Math.trunc(Number(id)||0),32),dir=i>>2,phase=i%4;
    return {dir,phase,look:Math.cos(dir*octant),side:Math.sin(dir*octant),step:[0,1,0,-1][phase]};
  }
  return Object.freeze({restore,move,index,pose});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BellKeeperFrames;
