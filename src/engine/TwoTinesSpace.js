/* The conservatory bench and records shelf occupy neighboring rooms.
 * Rendered trim, walking clearance and interaction rays share these dimensions. */
"use strict";
const TwoTinesSpace=(()=>{
 const bay="tinesbay",ledger="tinesledger",radius=.166,TAU=2*Math.PI;
 const box=(x0,x1,z0,z1)=>Object.freeze({x0,x1,z0,z1});
 const volumes=(a,y0,y1)=>Object.freeze({...a,y0,y1});
 const freeze=Object.freeze;
 const rooms=freeze({[bay]:box(-2.22,2.22,-2.8,3.25),[ledger]:box(-2.22,2.22,3.61,6.82)});
 const door=box(.64,1.86,3.25,3.61);
 const table=box(-1.19,.89,.26,1.26);
 const ledge=box(-1.91,.22,6.23,6.73);
 const planter=box(-2.04,-1.49,1.96,2.87);
 const cabinet=box(-2.21,-1.65,-1.76,-.59);
 const solids=freeze([table,ledge,planter,cabinet]);
 const shutter=freeze({z:6.82,x0:.60,x1:1.99,lo:1.07,hi:2.37});
 const feet=freeze([-.85,-.51,-.17]);
 const rail=freeze(Array.from({length:8},(_,i)=>-.766+i*.159));
 const inBox=(b,x,z,p=0)=>b.x0-p<=x&&x<=b.x1+p&&b.z0-p<=z&&z<=b.z1+p;
 const roomAt=(x,z)=>inBox(rooms[bay],x,z)?bay:inBox(rooms[ledger],x,z)?ledger:null;
 const safe=(x,z)=>roomAt(x,z)!==null||inBox(door,x,z);
 const samples=freeze(Array.from({length:8},(_,i)=>[radius*Math.cos(i*TAU/8),radius*Math.sin(i*TAU/8)]));
 const stand=(x,z)=>Number.isFinite(x+z)&&!solids.some(b=>inBox(b,x,z,radius-.019))&&samples.every(([dx,dz])=>safe(x+dx,z+dz));
 const make=(room,x,z,yaw)=>({x,z,yaw,pitch:0,eyeY:1.59,lamp:true,room,area:room});
 const start=r=>r===ledger?make(ledger,1.51,4.18,-.42):make(bay,-.15,-1.13,.085);
 function move(v,k={},delta=0){
  if(!Number.isFinite(v.x+v.z+v.yaw+v.pitch))return;
  const finite=n=>Number.isFinite(n)?n:0;
  const f=Math.max(-1,Math.min(1,finite(k.forward))),s=Math.max(-1,Math.min(1,finite(k.strafe)));
  v.yaw=(v.yaw+finite(k.turn))%TAU;v.pitch=Math.max(-1.29,Math.min(.99,v.pitch+finite(k.pitch)));
  const c=Math.cos(v.yaw),n=Math.sin(v.yaw),length=Math.max(1,Math.hypot(f,s));
  const dt=Math.min(.096,Math.max(0,finite(delta))),travel=(k.sprint?3.15:2.2)*dt/8/length;
  const dx=travel*(f*n+s*c),dz=travel*(f*c-s*n);
  for(let i=0;i<8;i++){
   if(stand(v.x+dx,v.z))v.x+=dx;
   if(stand(v.x,v.z+dz))v.z+=dz;
  }
  v.room=roomAt(v.x,v.z)||v.room;v.area=v.room;
 }
 const feature=(id,n,x,y,z,room,label,aperture=.055)=>freeze({id,n,x,y,z,room,label,aperture});
 const material=freeze(feet.map((x,i)=>feature("material",i,x,1.01,.288,bay,
   ["Fit the square-heeled tongue","Fit the notched tongue","Fit the forked tongue"][i],.073)));
 const slide=freeze(rail.map((x,i)=>feature("slide",i,x,1.164,.493,bay,"Set the rail stop "+(i+1),.051)));
 const strike=feature("strike",null,-.917,1.343,.599,bay,"Sound both tongues",.085);
 const turn=feature("turn",1,.681,1.114,.395,bay,"Turn the phase wheel",.075);
 const take=feature("take",null,.497,1.283,.531,bay,"Lift the matched trace",.081);
 const dial=feature("look",1,-.227,1.593,.862,bay,"Read the worn calibration dial",.09);
 const ledgerClue=feature("look",0,-.786,1.369,6.447,ledger,"Look closely at the worn heel and rail",.12);
 const rest=feature("rest",null,-1.658,1.15,2.000,bay,"Lift the potting cloth",.12);
 const pane=feature("listen",null,1.388,1.60,6.440,ledger,"Listen at the cold window",.10);
 const blocker=freeze([volumes(table,0,1.007),volumes(ledge,0,1.038),volumes(planter,0,1.08),volumes(cabinet,0,1.86)]);
 // Check for obstructions between the pupil and the physical control.
 // Sampling bound is 2.1 cm; the thinnest blocking volume is far thicker.
 function sight(v,p){
  const dx=p.x-v.x,dz=p.z-v.z,dy=p.y-v.eyeY;
  const steps=Math.ceil(Math.hypot(dx,dy,dz)/.021);
  for(let i=1;i<steps;i++){
   const f=i/steps,x=v.x+dx*f,z=v.z+dz*f,y=v.eyeY+dy*f;
   if(!safe(x,z)||blocker.some(b=>inBox(b,x,z)&&y>=b.y0&&y<=b.y1))return false;
  }
  return true;
 }
 function spots(v,s){
  if(v.room===ledger)return [ledgerClue,pane];
  if(v.room!==bay)return [];
  return [dial,rest,...(s.filed||v.z>=table.z0+.13?[]:[...material,...slide,strike,turn,...(s.joined?[take]:[])])];
 }
 function pick(v,s){
  const ray=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
  return spots(v,s).flatMap(p=>{
   const d=[p.x-v.x,p.y-v.eyeY,p.z-v.z],depth=d.reduce((a,e,i)=>a+e*ray[i],0);
   const r=Math.hypot(...d.map((e,i)=>e-depth*ray[i]));
   return depth>.14&&depth<=1.52&&r<=p.aperture+depth*.017&&sight(v,p)?[{p,score:r/depth+depth*.002}]:[];
  }).sort((a,b)=>a.score-b.score)[0]?.p??null;
 }
 return freeze({bay,ledger,radius,rooms,door,table,ledge,planter,cabinet,shutter,feet,rail,material,slide,strike,turn,take,dial,ledgerClue,rest,pane,start,roomAt,stand,move,spots,pick,sight});
})();
if(typeof module==="object"&&module.exports)module.exports=TwoTinesSpace;
