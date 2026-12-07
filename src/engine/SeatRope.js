/* Original backstage clue. Socket selection is determined by physical
 * sight rays and an occupied/empty seat pattern, not typed symbols. */
"use strict";
const SeatRope=(()=>{
const p=(x,y,z)=>Object.freeze({x,y,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const space=Object.freeze({x0:-3.64,x1:3.63,z0:-2.43,z1:3.0,floor:0,ceiling:2.8});
const feed=p(-2.91,1.01,2.11), reel=p(-2.58,1.10,2.20), latch=p(2.71,1.03,2.17);
const cabinet=Object.freeze({offset:-.18,x0:2.44,x1:3.02,z0:1.89,z1:2.03});
const lamp=p(.08,2.43,.93),blind=p(.04,1.80,1.015);
const chairX=[-2.02,-.98,.06,1.10,2.14];
const frame=Object.freeze(chairX.map((x,i)=>Object.freeze({
 id:i,center:p(x,0,.72),chair:[x-.30,x+.30,.44,1.07,.97],
 eyelets:Object.freeze([p(x-.21,1.084,1.40),p(x+.21,1.084,1.77)]),
 aisle:p(x,0,2.239),distinguishingCut:i%2===0?"single":"double"
})));
const home=p(-2.87,0,-1.17),out=p(2.86,0,-1.16),pin=p(.81,1.15,-.78);
const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<max, tag=(i,s)=>i*2+s;
function edition(seed){
 let n=((Math.trunc(Number(seed))||0)%80+80)%80,mask=n>>3,sign=n&7;
 const pool=[];
 for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<5;c++)pool.push([a,b,c]);
 const picked=pool[mask],slots=picked.map((i,j)=>tag(i,sign>>j&1)),
  clips=frame.map(t=>({part:t.id,covered:!picked.includes(t.id),cut:picked.includes(t.id)?(sign>>picked.indexOf(t.id)&1):null}));
 return Object.freeze({id:n,slots:Object.freeze(slots),clips:Object.freeze(clips.map(x=>Object.freeze(x)))});
}
const socket=i=>valid(i,10)?frame[i>>1].eyelets[i&1]:null;
function prototype(seed,prior){
 const e=edition(seed);
 const s={e,lit:false,spool:false,links:[],attached:false,kept:prior?.kept===true,jammed:false,attempts:0,clock:0};
 if(!prior)return s;
 s.lit=prior.lit===true;s.spool=prior.spool===true;s.links=clean(s,prior.links);
 if(s.kept){s.lit=true;s.spool=true;s.links=[...s.e.slots];}
 s.attached=s.links.length===3&&(prior.attached===true||s.kept);s.jammed=s.attached&&!same(s.links,s.e.slots);
 return s;
}
function clean(s,x){
 if(!Array.isArray(x)||!s.spool)return [];
 const out=[];for(const a of x.slice(0,3)){
  if(!valid(a,10)||out.some(n=>(n>>1)>=(a>>1)))break;
  out.push(a);
 }
 return out;
}
const snapshot=s=>({kept:s.kept,lit:s.lit,spool:s.spool,links:[...s.links],attached:s.attached});
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const near=(v,t,m=.86)=>v&&t&&Math.hypot(v.x-t.x,v.z-t.z)<=m;
function act(s,here,action,id){
 if(!here||![here.x,here.z].every(Number.isFinite)||s.kept&&action!=="exit")return "unavailable";
 if(action==="exit")return near(here,home,.57)?"apron":near(here,out,.57)?"gallery":"blocked";
 if(action==="lamp"&&near(here,p(.45,0,-1.23))){
  s.lit=!s.lit;return s.lit?"lit":"dark";
 }
 if(action==="spool"&&near(here,reel)){
  if(s.spool)return "loaded";
  s.spool=true;return "spool";
 }
 if(!s.spool)return "need-spool";
 if(action==="lash"){
   const point=socket(id);
   if(!near(here,point,.91))return "unavailable";
   const at=s.links.indexOf(id);
   if(at>=0){s.links=s.links.slice(0,at);s.attached=false;s.jammed=false;return "unhook";}
   if(s.attached||s.links.length===3||(s.links.at(-1)>>1)>=(id>>1)&&s.links.length)return "crossing";
   s.links.push(id);s.jammed=false;return "hook";
 }
 if(!near(here,latch,.75))return "unavailable";
 if(action==="relax"){
   s.attached=false;s.jammed=false;return "released";
 }
 if(action==="test"){
   if(!s.lit)return "dark";
   if(s.links.length!==3)return "slack";
   s.attached=true;
   const k=s.links.findIndex((x,i)=>x!==s.e.slots[i]);
   if(k>=0){s.jammed=true;s.attempts++;return "snag";}
   s.jammed=false;return "aligned";
 }
 if(action==="take"&&s.lit&&s.attached&&!s.jammed&&same(s.links,s.e.slots)){
   s.kept=true;return "taken";
 }
 return "unavailable";
}
// Slotted housings reveal a distinct single cut or double nick in the
// beam only when lit. The actual projecting point feeds the receiving
// surface and a separate alt description of the exact drawn cut.
function gobo(s,i){
 if(!s.lit||!valid(i,5))return null;
 const d=s.e.clips[i],x=frame[i].center.x;
 if(d.covered)return {kind:"painted",points:[p(x-.25,1.80,blind.z),p(x+.26,1.80,blind.z)]};
 const n=d.cut===0?1:2,part=[];
 for(let j=0;j<n;j++){
  const w=x+(j-(n-1)*.5)*.155;
  const cut=(dx,sceneZ)=>{
   // At the fixed shutter plane, interpolate along the real emitter-to-floor ray
   // instead of inventing the position of a projected crescent.
   const k=(blind.z-lamp.z)/(sceneZ-lamp.z);
   return p(lamp.x+(w+dx-lamp.x)*k,lamp.y+(.012-lamp.y)*k,blind.z);
  };
  const a=cut(-.042,1.20),b=cut(.042,1.355);
  part.push({a,b,where:[project(lamp,a),project(lamp,b)]});
 }
 return {kind:n===1?"single":"double",cut:d.cut,parts:part};
}
function project(orig,v,floorY=.012){
 const t=(floorY-orig.y)/(v.y-orig.y);
 return p(orig.x+t*(v.x-orig.x),floorY,orig.z+t*(v.z-orig.z));
}
function cord(s){
 if(!s.spool)return [];
 const at=[feed,...s.links.map(socket),...(s.attached?[latch]:[])],result=[];
 for(let i=1;i<at.length;i++){
  const a=at[i-1],b=at[i],sag=Math.min(.25,dist(a,b)*(s.attached?.027:.14)),seg=[];
  for(let j=0;j<=9;j++){
   const t=j/9;
   seg.push(p(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t-4*t*(1-t)*sag,a.z+(b.z-a.z)*t));
  }
  result.push(Object.freeze(seg));
 }
 return result;
}
const allFixtures=[...frame.map(q=>q.chair),...frame.flatMap(q=>q.eyelets.map(v=>[v.x-.05,v.x+.05,v.z-.05,v.z+.05,v.y])),[-2.93,-2.25,1.94,2.05,1.18],[cabinet.x0,cabinet.x1,cabinet.z0,cabinet.z1,1.19]];
function free(a,r=.18){
 return a.x>space.x0+r&&a.x<space.x1-r&&a.z>space.z0+r&&a.z<space.z1-r&&
   !allFixtures.some(([x,X,z,Z])=>a.x>x-r&&a.x<X+r&&a.z>z-r&&a.z<Z+r);
}
function footway(a,b,r=.18,s=null){
 const halted=s?.attached?cord(s).map(v=>[v[0],v.at(-1)]):[];
 const testCord=(x,z)=>halted.some(([a,b])=>{
  const ux=b.x-a.x,uz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*ux+(z-a.z)*uz)/(ux*ux+uz*uz)));
  return Math.hypot(x-a.x-t*ux,z-a.z-t*uz)<r+.026;
 });
 const len=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.039));
 for(let i=0;i<=len;i++){
  const x=a.x+(b.x-a.x)*i/len,z=a.z+(b.z-a.z)*i/len;
  if(!free(p(x,0,z),r)||testCord(x,z))return false;
 }
 return true;
}
return {prototype,edition,frame,act,gobo,cord,home,out,pin,cabinet,feed,reel,latch,lamp,blind,space,snapshot,project,socket,free,footway,allFixtures};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SeatRope;
