/* Native dais coordinates. The same shadow, actions and save as the cutaway. */
"use strict";
const OutlineWalk=(B=>{
 const half=3.52,front=.28,back=B.zScreen-.07,radius=.17,TAU=Math.PI*2;
 const V=(x,y,z)=>({x,y,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),sign=(n=>n>=0?1:-1);
 const anchor=(x,z)=>[x-.17,x+.17,z-.19,z+.19];
 const obstacles=[...B.lamps.map(l=>anchor(l.x,l.z)),[-3.05,-2.68,1.23,1.61],[2.53,2.85,3.73,4.13],[-.37,.42,4.00,4.37]];
 const eye=low=>low?1.06:1.59;
 function spawn(s){
  const {x,z}=B.slabs[s.slot];
  return {x,z,yaw:0,pitch:0,eyeY:eye(s.low),room:"outlineward",lamp:false};
 }
 function fits(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||x< -half+radius||x>half-radius||z<front+radius||z>back-radius)return false;
  return obstacles.every(([l,r,f,b])=>Math.hypot(x-Math.min(r,Math.max(l,x)),z-Math.min(b,Math.max(f,z)))>=radius-1e-6);
 }
 function sweep(v,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.025));
  for(let i=0;i<n;i++){
   if(fits(v.x+dx/n,v.z))v.x+=dx/n;
   if(fits(v.x,v.z+dz/n))v.z+=dz/n;
  }
  return v;
 }
 const safe=v=>Number.isFinite(v)?v:0;
 function move(s,v,input,dt){
  if(!Number.isFinite(dt)||dt<=0)return v;
  const dx=safe(input.strafe),dz=safe(input.forward);
  v.yaw=(v.yaw+safe(input.turn)+TAU)%TAU;
  v.pitch=Math.max(-1.04,Math.min(1.04,v.pitch+safe(input.pitch)));
  v.eyeY=eye(s.low);
  const k=Math.min(dt,.085)*(s.low?1.29:1.91)/Math.max(1,Math.hypot(dx,dz));
  return sweep(v,k*(Math.cos(v.yaw)*dx+Math.sin(v.yaw)*dz),k*(Math.cos(v.yaw)*dz-Math.sin(v.yaw)*dx));
 }
 function props(s){
  const a=[
   {id:"out",p:V(-3.35,1.11,3.67),exit:B.home,label:"Return to the linen theatre"},
   {id:"bay",p:V(3.35,1.11,3.67),exit:B.wash,label:"Enter the stencil bay"},
  ];
  if(s.open){
   if(!s.filed)a.push({id:"file",p:V(.12,.86,4.10),label:"Take the paper from the released tray"});
   return a;
  }
  a.push({id:"posture",p:V(-2.63,.76,1.36),label:s.low?"Stand at the low rail":"Duck below the low rail"});
  for(const [i,l] of B.lamps.entries())a.push({id:"lamp",n:i,p:V(l.x-sign(l.x)*.16,.92,l.z+.17),label:(s.mask&(1<<i)?"Close":"Open")+" the "+(i?"right":"left")+" lantern"});
  for(const [i,p] of B.slabs.entries())a.push({id:"step",n:i,p:V(p.x,.045,p.z),label:"Set my feet on this slab"});
  return a;
 }
 function pick(s,v){
  const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch);
  let best=null,score=.875;
  for(const o of props(s)){
   const x=o.p.x-v.x,y=o.p.y-v.eyeY,z=o.p.z-v.z,r=Math.hypot(x,y,z),h=Math.hypot(x,z);
   if(r<.02||h>(o.id==="step"?.74:o.exit?.96:1.13))continue;
   const q=(x*sy*cp+y*sp+z*cy*cp)/r;
   if(q>=score){score=q;best=o;}
  }
  return best;
 }
 function setFeet(v,target){
  if(dist(v,target)>.74)return false;
  const check={...v};sweep(check,target.x-v.x,target.z-v.z);
  if(dist(check,target)>.012)return false;
  v.x=target.x;v.z=target.z;return true;
 }
 function use(s,ed,v,o){
  if(!o)return "";
  o=props(s).find(p=>p.id===o.id&&p.n===o.n);
  if(!o)return "";
  const h=dist(v,o.p);
  if(h>(o.id==="step"?.74:o.exit?.96:1.13))return "";
  if(o.exit)return o.exit;
  if(o.id==="step"){
   if(!setFeet(v,B.slabs[o.n]))return "blocked";
   B.act(s,ed,"walk",o.n);
   return B.act(s,ed,"shutter")==="open"?"open":"move";
  }
  const r=B.act(s,ed,o.id,o.n);
  if(r==="stance")v.eyeY=eye(s.low);
  return r;
 }
 return {half,front,back,radius,obstacles,fits,spawn,move,sweep,pick,props,use,setFeet,eye};
})(typeof module!=="undefined"&&module.exports?require("./BorrowedOutline"):BorrowedOutline);
if(typeof module!=="undefined"&&module.exports)module.exports=OutlineWalk;
