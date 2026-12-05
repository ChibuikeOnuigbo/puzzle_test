"use strict";
const TransomSpatial=(P)=>{
const radius=.23, railRadius=radius+.047;
const lintels={x0:2.2,x1:2.29,low:1.15,high:1.47,sides:[[-1.31,-.98],[.98,1.31]]};
const boxes=[
 {id:"center",x0:-2.2,x1:2.2,z0:-2,z1:1.58},
 {id:"hood-room",x0:-4.9,x1:-2.18,z0:-1.8,z1:.8},
 {id:"annex",x0:-4.9,x1:4,z0:-4.1,z1:-2},
 {id:"hood-room",x0:-4.2,x1:-3.1,z0:-2.03,z1:-1.75},
 {id:"screen-room",x0:2.29,x1:5.7,z0:-2.55,z1:2.55},
 {id:"screen-room",x0:2.17,x1:2.3,z0:-.54,z1:.54},
 {id:"sill",x0:5.67,x1:8.3,z0:-1.42,z1:.33},
 {id:"letter",x0:6.2,x1:8.3,z0:-4.1,z1:-1.4},
 {id:"letter",x0:3.97,x1:6.21,z0:-3.79,z1:-2.65}
];
const rails=P.masks;
const {lamp,targetPlane,tracks}=P;
function beam(s,n){
 const q=P.profile(n),sill=[targetPlane,lamp[1],q.target],painted=[targetPlane,lamp[1],q.decoy],
   chosen=[targetPlane,lamp[1],tracks[s.hood]];
 const flat=(r)=>[r[0],r[2]], start=flat(lamp);
 const occluder=rails[s.screen];
 const blocks=r=>occluder&&P.intersects(start,flat(r),occluder);
 const cut=(occluder.a[0]-start[0])/(targetPlane-start[0]);
 return {lamp,sill,painted,chosen,tracks,cut,blockedChosen:!!blocks(chosen),illuminatesSill:q.target===chosen[2]&&!blocks(sill),
   castsDecoyShadow:!!blocks(painted),occluder};
}
function floor(s,x,z){
 const r=boxes.find(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1);
 return r&&(r.id!=="sill"||s.opened)&&(r.id!=="letter"||s.proof)?r.id:null;
}
function distance(p,e){
 const vx=e.b[0]-e.a[0],vz=e.b[1]-e.a[1],den=vx*vx+vz*vz;
 if(!den)return Math.hypot(p[0]-e.a[0],p[1]-e.a[1]);
 const t=Math.max(0,Math.min(1,((p[0]-e.a[0])*vx+(p[1]-e.a[1])*vz)/den));
 return Math.hypot(p[0]-(e.a[0]+vx*t),p[1]-(e.a[1]+vz*t));
}
function safe(s,p){
 if(!floor(s,...p)||rails[s.screen]&&distance(p,rails[s.screen])<railRadius)return false;
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  if(!floor(s,p[0]+Math.cos(a)*radius,p[1]+Math.sin(a)*radius))return false;
 }
 return true;
}
function see(s,from,to){
 if(rails[s.screen]&&P.intersects(from,to,rails[s.screen]))return false;
 const n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.05);
 for(let i=0;i<=n;i++){const t=n?i/n:0;if(!floor(s,from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t))return false;}
 return true;
}
function adjacentStop(current,delta,yaw){
 const side=Math.sin(yaw)>=0?1:-1;
 return Math.max(0,Math.min(2,current+Math.sign(delta)*side));
}
function slide(s,target,player,actor){
 if(!s.joined||!rails[target]||distance(player,rails[s.screen])>1.3)return "too-far";
 const first=rails[s.screen];
 const last=rails[target];
 const min=Math.min(first.a[1],first.b[1],last.a[1],last.b[1]),max=Math.max(first.a[1],first.b[1],last.a[1],last.b[1]);
 const swept={a:[first.a[0],min],b:[first.b[0],max]};
 if(distance(player,swept)<=railRadius||actor&&distance(actor,swept)<=railRadius)return "occupied";
 s.screen=target;
 return "moved";
}
function walk(s,view,dx,dz,delta){
 if(!Number.isFinite(delta)||delta<=0)return view;
 const length=Math.max(1,Math.hypot(dx,dz)), step=Math.min(.1,delta)*2.65/length;
 const dxs=dx*step,dzs=dz*step,n=Math.max(1,Math.ceil(Math.hypot(dxs,dzs)/.052));
 for(let i=0;i<n;i++){
  if(safe(s,[view.x+dxs/n,view.z]))view.x+=dxs/n;
  if(safe(s,[view.x,view.z+dzs/n]))view.z+=dzs/n;
 }
 view.area=floor(s,view.x,view.z)||view.area;
 return view;
}
return {rails,boxes,lintels,floor,distance,safe,see,slide,adjacentStop,walk,beam};
};
if(typeof module!=="undefined"&&module.exports)module.exports=TransomSpatial(require("./TransomWatch"));
