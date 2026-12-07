"use strict";
const TransomSpatial=(P)=>{
const radius=.23, watcher=.21, watcherHeight=1.86, railRadius=radius+.047;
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
// Two full-height linen-storage faces. The left aisle and both original
// exits stay open; their alternating ends make the workbench a dogleg.
const partitions=Object.freeze([
 Object.freeze({id:"linen-baffle",x0:3.96,x1:4.18,z0:-2.54,z1:.77}),
 Object.freeze({id:"store-baffle",x0:4.92,x1:5.15,z0:-.69,z1:2.54}),
]);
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
const inside=(p,b,pad=0)=>p[0]>=b.x0-pad&&p[0]<=b.x1+pad&&p[1]>=b.z0-pad&&p[1]<=b.z1+pad;
function safe(s,p){
 if(partitions.some(b=>inside(p,b,radius))||!floor(s,...p)||rails[s.screen]&&distance(p,rails[s.screen])<railRadius)return false;
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  if(!floor(s,p[0]+Math.cos(a)*radius,p[1]+Math.sin(a)*radius))return false;
 }
 return true;
}
function segmentHits(a,b,box,pad=0){
 let low=0,high=1;
 for(const [i,min,max] of [[0,box.x0-pad,box.x1+pad],[1,box.z0-pad,box.z1+pad]]){
  const d=b[i]-a[i];
  if(Math.abs(d)<1e-8){if(a[i]<min||a[i]>max)return false;continue;}
  const t=(min-a[i])/d,u=(max-a[i])/d;
  low=Math.max(low,Math.min(t,u));high=Math.min(high,Math.max(t,u));
  if(low>high)return false;
 }
 return true;
}
// A tiny local visibility graph around the two physical blockers. Ordinary
// inter-room paths still use their authored passage anchors.
function waypoint(s,from,to){
 const pad=radius+.032,clear=(a,b)=>!partitions.some(w=>segmentHits(a,b,w,pad));
 if(clear(from,to)||partitions.some(w=>inside(from,w,pad)))return to;
 const corners=partitions.flatMap(b=>[b.x0-pad-.024,b.x1+pad+.024].flatMap(x=>
   [b.z0-pad-.024,b.z1+pad+.024].map(z=>[x,z]))).filter(p=>safe(s,p));
 const nodes=[from,to,...corners],dist=nodes.map((_,i)=>i===0?0:Infinity),prev=[],used=new Set();
 const line=(a,b)=>{
  if(!clear(a,b))return false;
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.14);
  for(let i=1;i<n;i++)if(!safe(s,[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]))return false;
  return true;
 };
 for(let i=0;i<nodes.length;i++){
  let k=-1;
  for(let j=0;j<nodes.length;j++)if(!used.has(j)&&(k<0||dist[j]<dist[k]))k=j;
  if(k<0||!Number.isFinite(dist[k]))break;
  if(k===1){while(prev[k]>0)k=prev[k];return nodes[k];}
  used.add(k);
  for(let j=1;j<nodes.length;j++)if(!used.has(j)){
   const score=dist[k]+Math.hypot(nodes[k][0]-nodes[j][0],nodes[k][1]-nodes[j][1]);
   if(score<dist[j]&&line(nodes[k],nodes[j])){dist[j]=score;prev[j]=k;}
  }
 }
 return to;
}
// 3D ray/box in segment coordinates. The two raised slits are air for
// light and sight, never floor for the walking/body-radius rules.
const box3=(x0,x1,y0,y1,z0,z1)=>[[x0,x1],[y0,y1],[z0,z1]];
const ceiling=2.86, partitionHeight=2.72, maskHeight=2.14;
const volumes=boxes.map(({id,x0,x1,z0,z1})=>({id,range:box3(x0,x1,0,ceiling,z0,z1)}));
const parts=partitions.map(({x0,x1,z0,z1})=>box3(x0,x1,0,partitionHeight,z0,z1));
const slots=lintels.sides.map(([z0,z1])=>box3(lintels.x0,lintels.x1,lintels.low,lintels.high,z0,z1));
const cloth=rails.map(r=>[
 box3(r.a[0]-.045,r.a[0]+.045,0,maskHeight,r.a[1],r.b[1]),
 box3(r.a[0]-.051,r.a[0]+.051,.40,1.99,r.a[1]+.055,r.b[1]-.055),
 ...[r.a[1]+.055,r.b[1]-.085].map(z=>box3(r.a[0]-.058,r.a[0]+.058,.13,2.13,z,z+.032))
]);
function interval(from,to,box){
 let lo=0,hi=1;
 for(let axis=0;axis<3;axis++){
  const d=to[axis]-from[axis],[min,max]=box[axis],a=from[axis];
  if(Math.abs(d)<1e-10){if(a<min||a>max)return null;continue;}
  const p=(min-a)/d,q=(max-a)/d;
  lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
  if(lo>hi)return null;
 }
 return [lo,hi];
}
function seeHeight(s,from,to){
 if([...from,...to].length!==6||![...from,...to].every(Number.isFinite))return false;
 if(parts.some(w=>interval(from,to,w))||(cloth[s.screen]||[]).some(w=>interval(from,to,w)))return false;
 const spans=[];
 for(const {id,range} of volumes){
  if(id==="sill"&&!s.opened||id==="letter"&&!s.proof)continue;
  const span=interval(from,to,range);if(span)spans.push(span);
 }
 for(const gap of slots){const span=interval(from,to,gap);if(span)spans.push(span);}
 spans.sort((a,b)=>a[0]-b[0]);
 let end=0;
 for(const [lo,hi] of spans){
  if(lo>end+1e-10)return false;
  end=Math.max(end,hi);
  if(end>=1-1e-10)return true;
 }
 return false;
}
const see=(s,from,to)=>seeHeight(s,[from[0],1.57,from[1]],[to[0],1.57,to[1]]);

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
const bodyGap=(p,body)=>body?Math.hypot(p[0]-body[0],p[1]-body[1]):Infinity;
function separates(p,body,before){
 const d=bodyGap(p,body);
 return d>=radius+watcher||d>bodyGap(before,body)+.000001;
}
function bodyOccludes(v,body,direction,distance){
 if(!body)return false;
 const [dx,dy,dz]=direction,den=dx*dx+dz*dz;
 if(den<.005)return false;
 const x=body.x-v.x,z=body.z-v.z,t=(x*dx+z*dz)/den;
 const height=1.57+dy*t;
 return t>.06&&t<distance&&height>=0&&height<=watcherHeight&&Math.hypot(x-dx*t,z-dz*t)<watcher;
}
function walk(s,view,dx,dz,delta,speed=2.65,body){
 if(!Number.isFinite(delta)||delta<=0)return view;
 const length=Math.max(1,Math.hypot(dx,dz)), step=Math.min(.1,delta)*speed/length;
 const dxs=dx*step,dzs=dz*step,n=Math.max(1,Math.ceil(Math.hypot(dxs,dzs)/.052));
 const fits=p=>safe(s,p)&&separates(p,body,[view.x,view.z]);
 for(let i=0;i<n;i++){
  if(fits([view.x+dxs/n,view.z]))view.x+=dxs/n;
  if(fits([view.x,view.z+dzs/n]))view.z+=dzs/n;
 }
 view.area=floor(s,view.x,view.z)||view.area;
 return view;
}
return {rails,boxes,lintels,partitions,clearance:radius+watcher,watcherHeight,bodyOccludes,separates,floor,distance,safe,see,seeHeight,ceiling,partitionHeight,maskHeight,slide,adjacentStop,walk,beam,waypoint};
};
if(typeof module!=="undefined"&&module.exports)module.exports=TransomSpatial(require("./TransomWatch"));
