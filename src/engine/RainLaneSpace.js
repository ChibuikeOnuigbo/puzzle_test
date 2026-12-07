"use strict";
// The same floor thresholds decide which sound cue (and listener reaction)
// applies to a real step. The long central curb can't be crossed between them.
const RainLaneSpace=(D=>{
 const point=(x,z,y=0)=>({x,y,z}),clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),num=v=>Number.isFinite(v)?v:0;
 const hall={x0:-3.65,x1:3.65,z0:-3.88,z1:3.88},foot=.18;
 const blocks=Object.freeze([
   {x0:-.62,x1:.62,z0:-1.84,z1:1.90,h:1.27,kind:"wall"},
   {x0:-3.53,x1:-2.67,z0:.37,z1:2.27,h:1.45,kind:"drums"},
   {x0:2.65,x1:3.53,z0:-1.4,z1:.22,h:1.68,kind:"boards"}
 ].map(Object.freeze));
 const pads=[point(0,-3.19),point(-1.61,-.88),point(1.61,-.88),point(-1.61,.94),point(1.61,.94),point(0,2.86)].map(Object.freeze);
 const targets=Object.freeze([
   {id:"back",...point(0,-3.80,1.26),label:"Return to the street viewer",reach:1.26},
   {id:"spout",...point(.68,-2.64,1.52),label:"Turn the downspout",reach:1.32},
   {id:"letter",...point(.12,3.71,1.18),label:"Take Etta's original delivery slip",reach:1.49}
 ].map(Object.freeze));
 const contains=(b,x,z,r=0)=>x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r;
 const floor=(x,z,r=foot)=>Number.isFinite(x)&&Number.isFinite(z)&&contains(hall,x,z,-r)&&!blocks.some(b=>contains(b,x,z,r));
 const where=(x,z)=>z<-1.64?0:z>1.715?5:z<.06?(x<0?1:2):(x<0?3:4);
 const spawn=(s={at:0})=>({...pads[s.at]||pads[0],eyeY:1.57,yaw:0,pitch:0,lamp:true,room:D.room});
 function sight(a,b){
  for(const o of blocks){
   let lo=.003,hi=.997;
   for(const [k,m,M] of [["x",o.x0,o.x1],["z",o.z0,o.z1],["y",0,o.h]]){
    const v=a[k],d=b[k]-v;
    if(!d){if(v<m||v>M){hi=-1;break;}continue;}
    const p=(m-v)/d,q=(M-v)/d;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
   }
   if(hi>=lo)return false;
  }
  return true;
 }
 function move(s,v,input={},seconds=0){
  const dt=clamp(num(seconds),0,.087),dy=num(input.turn),dp=num(input.pitch);
  v.yaw=(v.yaw+dy+4*Math.PI)%(2*Math.PI);v.pitch=clamp(v.pitch+dp,-1.12,1.09);
  const f=clamp(num(input.forward),-1,1),u=clamp(num(input.strafe),-1,1);
  const x=Math.sin(v.yaw),z=Math.cos(v.yaw),pace=2.35*dt/(8*Math.max(1,Math.hypot(f,u)));
  const dx=(f*x+u*z)*pace,dz=(f*z-u*x)*pace;
  let response="";
  function step(x,z){
   if(!floor(x,z))return false;
   const at=where(x,z);
   if(at!==s.at){
    const next=D.act(s,"step",at);
    if(!next)return false;
    response=next;
    if(next==="caught"){Object.assign(v,spawn(s));return true;}
   }
   v.x=x;v.z=z;return false;
  }
  for(let i=0;i<8;i++){
   if(dx&&step(v.x+dx,v.z))break;
   if(dz&&step(v.x,v.z+dz))break;
  }
  return response;
 }
 function pick(s,v){
  const eye=point(v.x,v.z,v.eyeY),c=Math.cos(v.pitch),forward=point(Math.sin(v.yaw)*c,Math.cos(v.yaw)*c,Math.sin(v.pitch));
  let best=null,weight=.929;
  for(const p of targets){
   if((p.id==="letter"?(s.at!==5||s.kept):s.at!==0)||!sight(eye,p))continue;
   const x=p.x-v.x,z=p.z-v.z,y=p.y-v.eyeY;
   if(Math.hypot(x,z)>=p.reach)continue;
   const d=(x*forward.x+y*forward.y+z*forward.z)/Math.max(.001,Math.hypot(x,y,z));
   if(d<=weight)continue;
   best=p;weight=d;
  }
  return best;
 }
 const watcher=s=>s.kept?null:{position:point(s.alert?(s.at%2?-1.6:1.6):0,s.alert?1.13:2.83,.95),
  room:D.room,distance:0,facing:s.alert?Math.PI:Math.PI-.36};
 return Object.freeze({hall,foot,blocks,pads,targets,floor,where,spawn,sight,move,pick,watcher});
})(typeof module==="object"&&module.exports?require("./RainLane"):RainLane);
if(typeof module==="object"&&module.exports)module.exports=RainLaneSpace;
