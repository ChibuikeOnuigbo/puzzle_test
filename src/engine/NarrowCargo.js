"use strict";
const NarrowCargo=(()=>{
 const key="narrow-cargo",parent="northclock",room="cargobay",bay="cargoalcove";
 const bounds={x0:-3.6,x1:3.6,z0:-3.6,z1:3.3};
 const halfLength=.56,halfWidth=.23,opening=.34;
 const initial=Object.freeze({x:-2.24,z:-2.66,yaw:0});
 function edition(seed){
  let n=Math.imul((Number(seed)>>>0)^0x32cf5347,0x85ebca6b)>>>0;
  const gapX=(n%3-1)*.29,gapZ=1.40+(Math.floor(n/3)%3)*.25;
  const walls=[
    [bounds.x0,gapX-opening,-.73,-.58],
    [gapX+opening,bounds.x1,-.73,-.58],
    [1.45,1.60,-.58,gapZ-opening],
    [1.45,1.60,gapZ+opening,bounds.z1]
  ];
  const finish={x:2.72,z:gapZ},marks=[{x:initial.x,z:initial.z},{x:gapX,z:-2},{x:gapX,z:gapZ},finish];
  return {walls,gapX,gapZ,opening,finish,marks};
 }
 function extent(t){
  const L=[Math.cos(t.yaw),Math.sin(t.yaw)],W=[-L[1],L[0]];
  const rx=Math.abs(L[0])*halfLength+Math.abs(W[0])*halfWidth;
  const rz=Math.abs(L[1])*halfLength+Math.abs(W[1])*halfWidth;
  return {L,W,rx,rz};
 }
 // Positive SAT margin is a certificate on a separating axis. Checking
 // each interval at its midpoint with a bound on every corner's travel
 // rejects even a brief wall cut that two clean endpoints could miss.
 function clearance(t,e){
  if(![t.x,t.z,t.yaw].every(Number.isFinite))return -Infinity;
  const m=extent(t);
  let slack=Math.min(t.x-m.rx-bounds.x0,bounds.x1-t.x-m.rx,t.z-m.rz-bounds.z0,bounds.z1-t.z-m.rz);
  for(const [x0,x1,z0,z1] of e.walls){
    const x=(x0+x1)*.5,z=(z0+z1)*.5,a=(x1-x0)*.5,b=(z1-z0)*.5;
    const dx=x-t.x,dz=z-t.z;
    const gap=(axis,r)=>Math.abs(dx*axis[0]+dz*axis[1])-r-a*Math.abs(axis[0])-b*Math.abs(axis[1]);
    slack=Math.min(slack,Math.max(Math.abs(dx)-m.rx-a,Math.abs(dz)-m.rz-b,gap(m.L,halfLength),gap(m.W,halfWidth)));
  }
  return slack;
 }
 const blocked=(p,e)=>clearance(p,e)<=0;
 function swing(t,e,dx,dz,a=0){
  if(![dx,dz,a].every(Number.isFinite)||Math.hypot(dx,dz)>10||Math.abs(a)>Math.PI*2||blocked(t,e))return null;
  const reach=Math.hypot(dx,dz)+Math.abs(a)*Math.hypot(halfWidth,halfLength);
  const at=u=>({x:t.x+dx*u,z:t.z+dz*u,yaw:t.yaw+a*u}),target=at(1);
  if(blocked(target,e))return null;
  const proof=(u,v,depth=0)=>{
   const mid=(u+v)*.5,slack=clearance(at(mid),e);
   if(slack<=0)return false;
   if(slack>reach*(v-u)*.5)return true;
   if(depth>=12)return false;
   return proof(u,mid,depth+1)&&proof(mid,v,depth+1);
  };
  return proof(0,1)?{...target,yaw:target.yaw%(Math.PI*2)}:null;
 }
 function restore(raw,e){
  if(!raw||!Number.isFinite(raw.yaw)||Math.abs(raw.yaw)>Math.PI*2||blocked(raw,e))return {...initial};
  return {x:raw.x,z:raw.z,yaw:raw.yaw};
 }
 const delivered=(t,e)=>Math.hypot(t.x-e.finish.x,t.z-e.finish.z)<.25&&Math.abs(Math.sin(t.yaw))<.10&&!blocked(t,e);
 const owns=id=>id===room||id===bay;
 const linked=(a,b,enabled)=>a===parent&&b===room?!!enabled:a===room&&(b===parent||b===bay)||a===bay&&b===room;
 const state=(raw,e)=>{const t=restore(raw?.t,e);return {t,opened:delivered(t,e)&&raw?.opened===true,filed:delivered(t,e)&&raw?.opened===true&&raw?.filed===true};};
 function act(s,e,id){
   if(id==="file"&&s.opened&&!s.filed){s.filed=true;return "filed";}
   if(id==="open") {
     if(s.opened)return "";
     if(!delivered(s.t,e))return "short";
     s.opened=true;return "open";
   }
   if(s.opened)return "";
   if(id==="reset"){s.t={...initial};return "reset";}
   const hit=Number.isInteger(id)?e.marks[id]:null;
   const rotation=id==="turn";
   if(!hit&&!rotation)return "";
   if(hit&&Math.hypot(hit.x-s.t.x,hit.z-s.t.z)<.03)return "";
   const move=swing(s.t,e,hit?hit.x-s.t.x:0,hit?hit.z-s.t.z:0,rotation?Math.PI/2:0);
   if(!move)return "stuck";
   s.t=move;
   return delivered(move,e)?"delivered":rotation?"turned":"moved";
 }
 return Object.freeze({key,parent,room,bay,owns,linked,state,act,bounds,initial,halfWidth,halfLength,edition,extent,blocked,swing,restore,delivered});
})();
if(typeof module==="object"&&module.exports)module.exports=NarrowCargo;
