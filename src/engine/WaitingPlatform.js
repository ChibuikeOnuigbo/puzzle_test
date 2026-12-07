"use strict";
// Collisions, the width of the moving screen, and its shadow use the same
// footprint. The optional evidence never changes the physical escape.
const WaitingPlatform=(AI=>{
 const key="waiting-platform",parent="northclock",room="waitplatform",max=.10;
 const hall={x0:-3.95,x1:3.95,z0:-3.55,z1:3.85},clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const p=(x,z,y=1.05)=>({x,y,z}),valid=n=>Number.isFinite(n)?n:0,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const pads=[p(-.05,-2.94),p(-2.28,-.61),p(2.48,-.59),p(-2.32,2.16),p(2.35,2.18),p(.22,-.61)];
 const home=p(1.42,2.99),signal=p(-2.51,3.08),screenSignal=p(.48,-.03),out=p(-.05,-3.47,1.26),take=p(2.56,2.82,1.22);
 const xStops=[-.12,-1.86],doors={guard:p(1.42,2.99),player:p(-.05,-2.94)};
 const solids=[
  {x0:1.91,x1:3.64,z0:3.01,z1:3.64,h:1.27,kind:"box"},
  {x0:-3.72,x1:-2.86,z0:1.25,z1:2.86,h:2.20,kind:"cabinet"},
  {x0:1.84,x1:3.72,z0:-.07,z1:.64,h:1.15,kind:"bench"}
 ];
 const box=x=>({x0:x-.92,x1:x+.92,z0:.64,z1:.82,h:2.34,kind:"screen"});
 const placement=s=>s.slide?xStops[s.slide.from]+(xStops[s.slide.to]-xStops[s.slide.from])*(s.slide.f*s.slide.f*(3-2*s.slide.f)):xStops[s.stops];
 const screen=s=>box(placement(s));
 const blocks=s=>s.slide?[...solids,{...box(xStops[1]),x1:box(xStops[0]).x1}]:[...solids,screen(s)];
 const point=(b,x,z,r=0)=>x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r;
 const floor=(s,x,z,r=.18)=>Number.isFinite(x)&&Number.isFinite(z)&&point(hall,x,z,-r)&&!blocks(s).some(b=>point(b,x,z,r));
 function intersects(a,b,o,r=0,height=true){
  let t0=.002,t1=.998;
  for(const [k,lo,hi] of [["x",o.x0-r,o.x1+r],["z",o.z0-r,o.z1+r],...(height?[["y",0,o.h]]:[])]){
   const d=b[k]-a[k];if(Math.abs(d)<1e-8){if(a[k]<=lo||a[k]>=hi)return false;continue;}
   const l=(lo-a[k])/d,h=(hi-a[k])/d;t0=Math.max(t0,Math.min(l,h));t1=Math.min(t1,Math.max(l,h));if(t0>t1)return false;
  }
  return true;
 }
 const walk=(s,a,b,r=.18)=>floor(s,a.x,a.z,r)&&floor(s,b.x,b.z,r)&&!blocks(s).some(o=>intersects(a,b,o,r,false));
 const sight=(s,a,b)=>![...solids,screen(s)].some(o=>intersects(a,b,o));
 const save=(raw={})=>({turned:raw?.turned===true,kept:raw?.kept===true,stops:raw?.stops===1?1:0});
 function unit(){return new AI({room,position:home,speed:2.00,hearingRadius:7.6,memorySeconds:5.5,unseenPace:{creep:.17,delay:2,ramp:.86}});}
 function fresh(raw){const a=save(raw);return {...a,unit:unit(),quiet:0,clock:0,slide:null,crouched:false,catchCount:0,facing:Math.PI,grace:1.6,safe:a.kept};}
 const start=()=>({...doors.player,eyeY:1.56,yaw:0,pitch:0,lamp:true,room});
 const cover=(s,v)=>s.crouched&&!sight(s,s.unit.position,p(v.x,v.z,.71));
 const closing=(v)=>dist(v,doors.player)<.87;
 function route(s,a,b){
  if(walk(s,a,b,.23))return b;
  const corners=[p(-3.35,.10),p(-3.26,1.04),p(-1.28,1.48),p(1.41,1.27),p(.82,.22),p(1.47,2.64),p(1.47,-.30),p(-2.40,.32),p(-1.73,-1.72),p(2.70,-1.37)];
  const points=[a,...corners,b],len=points.length,done=new Set(),w=points.map((_,i)=>i?Infinity:0),pr=[0];
  while(done.size<len){
   const ix=w.reduce((id,v,i)=>!done.has(i)&&Number.isFinite(v)&&(id<0||v<w[id])?i:id,-1);
   if(ix<0)return a;
   if(ix===len-1){let j=ix;while(pr[j]!==0)j=pr[j];return points[j];}
   done.add(ix);
   for(let j=1;j<len;j++)if(!done.has(j)&&walk(s,points[ix],points[j],.23)){
    const g=w[ix]+dist(points[ix],points[j]);if(g<w[j]){w[j]=g;pr[j]=ix;}
   }
  }
  return a;
 }
 function move(s,v,k={},dt=0){
  v.yaw=(v.yaw+valid(k.turn))%(2*Math.PI);v.pitch=clamp(v.pitch+valid(k.pitch),-1.13,1.09);
  const a=clamp(valid(k.forward),-1,1),b=clamp(valid(k.strafe),-1,1);
  const scale=clamp(valid(dt),0,max)*(s.crouched?1.08:k.sprint?2.92:1.91)/8/Math.max(1,Math.hypot(a,b));
  let moved=false;
  for(let i=0;i<8;i++){
   const dx=scale*(a*Math.sin(v.yaw)+b*Math.cos(v.yaw)),dz=scale*(a*Math.cos(v.yaw)-b*Math.sin(v.yaw));
   if(floor(s,v.x+dx,v.z)){v.x+=dx;moved||=Math.abs(dx)>.0001;}
   if(floor(s,v.x,v.z+dz)){v.z+=dz;moved||=Math.abs(dz)>.0001;}
  }
  if(moved&&!s.crouched&&!s.safe&&k.sprint&&s.quiet<=0){
   s.unit.hear({position:p(v.x,v.z,.85),kind:"sprint",room,loudness:1.1});s.quiet=.34;
  }
 }
 const latch=s=>p(placement(s)+.77,.52,1.31);
 const inside=(v,t,reach)=>dist(v,t)<reach;
 const things=s=>[{id:"back",...out,label:"Climb back to the recorder",reach:1.15},
  {id:"slide",...latch(s),label:"Slide the iron privacy screen",reach:1.35},
  ...(!s.kept?[{id:"take",...take,label:"Lift the wax cylinder from the pad",reach:1.17}]:[])];
 function pick(s,v){
  const eye=p(v.x,v.z,v.eyeY),sin=Math.sin(v.yaw),cos=Math.cos(v.yaw),cp=Math.cos(v.pitch),sp=Math.sin(v.pitch);
  let best=null,dot=.937;
  for(const t of things(s)){
   if(!inside(v,t,t.reach)||!sight(s,eye,t))continue;
   const x=t.x-v.x,y=t.y-v.eyeY,z=t.z-v.z,k=(x*sin*cp+y*sp+z*cos*cp)/Math.hypot(x,y,z);
   if(k>dot){best=t;dot=k;}
  }
  return best;
 }
 function use(s,id,v){
  const t=things(s).find(o=>o.id===id);
  if(!t||!inside(v,t,t.reach)||!sight(s,p(v.x,v.z,v.eyeY||1.56),t))return "reach";
  if(id==="take"){s.kept=true;return "kept";}
  if(id==="back")return "exit";
  if(s.slide)return "busy";
  const swept={...box(xStops[1]),x1:box(xStops[0]).x1};
  if(point(swept,v.x,v.z,.23)||point(swept,s.unit.position.x,s.unit.position.z,.25))return "blocked";
  s.slide={from:s.stops,to:1-s.stops,f:0};
  s.unit.hear({position:screenSignal,room,kind:"screen",loudness:.83});return "sliding";
 }
 function tick(s,v,dt){
  dt=clamp(valid(dt),0,max);
  if(s.slide){s.slide.f=Math.min(1,s.slide.f+dt/.49);if(s.slide.f===1){s.stops=s.slide.to;s.slide=null;}}
  if(s.safe)return "quiet";
  s.clock+=dt;s.quiet=Math.max(0,s.quiet-dt);s.grace=Math.max(0,s.grace-dt);
  if(s.turned&&s.clock>1.65){s.unit.hear({position:signal,room,kind:"clock",loudness:.9});s.clock=0;}
  if(!s.turned&&s.clock>6){s.unit.hear({position:screenSignal,room,kind:"hall",loudness:.27});s.clock=0;}
  if(s.grace>0)return "warning";
  const player=p(v.x,v.z,v.eyeY),prev={...s.unit.position};
  const f=p(Math.sin(v.yaw)*Math.cos(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch));
  const report=s.unit.update(dt,{camera:{position:player,forward:f,fovY:1.18,aspect:clamp(v.aspect||1.7,.66,2.5),near:.055,far:11},
    flashlight:{enabled:v.lamp,range:7.55,halfAngle:.55},hasLineOfSight:(a,b)=>sight(s,a,b),
    player:cover(s,v)||closing(v)?{position:null,room}:{position:p(v.x,v.z,s.crouched?.71:1.52),room},
    waypoint:(a,b)=>route(s,a,p(b.x,b.z,1.05)),
    nextPosition(a,b){return walk(s,b,a,.23)?a:false;}});
  if(dist(prev,s.unit.position)>.001)s.facing=Math.atan2(s.unit.position.x-prev.x,s.unit.position.z-prev.z);
  if(!closing(v)&&dist(v,s.unit.position)<.44&&sight(s,s.unit.position,player)){
    Object.assign(v,start());s.unit=unit();s.grace=1.7;s.catchCount++;s.crouched=false;s.safe=s.kept;return "retreat";
  }
  return report.pace;
 }
 const actor=s=>s.safe?null:{room,position:s.unit.position,distance:0,facing:s.facing};
 const links=(a,b,opened)=>a===parent&&b===room?opened===true:a===room&&b===parent;
 return Object.freeze({room,parent,key,hall,pads,solids,screen,placement,save,start,fresh,cover,closing,floor,sight,walk,route,
  latch,pick,move,use,tick,actor,things,links});
})(typeof module==="object"&&module.exports?require("./EntityAI"):EntityAI);
if(typeof module==="object"&&module.exports)module.exports=WaitingPlatform;
