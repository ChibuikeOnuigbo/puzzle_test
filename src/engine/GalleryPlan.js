/* Physical seating layout and diegetic latch evidence.
 * Neither ordinary exit belongs to the evidence state machine. */
"use strict";
const GalleryPlan=((H)=>{

const P=(x,y,z)=>({x,y,z}),body=(x,z,r=.179)=>({x,y:0,z,r,h:1.64});
const bounds=Object.freeze({x0:-4.0,x1:4.0,z0:-3.90,z1:4.13});
const xslots=[-2.70,-2.03,-1.36,-.69,.69,1.36,2.03,2.70],zrows=[-.84,.60,2.02];
const seats=Object.freeze(zrows.flatMap((z,row)=>xslots.map((x,n)=>{
 const pivot=P(x,.535,z),id=row*8+n;
 return Object.freeze({row,n,pivot,id,front:body(x,z+.91),back:body(x,z-.44)});
})));
const returns=[body(-3.49,-3.59),body(3.49,3.79)],left=-3.49,right=3.49;
const touches=(p,x,z,w,d)=>Math.abs(x-p.x)<(w+p.r)&&Math.abs(z-p.z)<(d+p.r);
const floor=p=>p.x-p.r>=bounds.x0&&p.x+p.r<=bounds.x1&&p.z-p.r>=bounds.z0&&p.z+p.r<=bounds.z1;
const seedId=s=>{
 let n=(Number(s)>>>0)^0x4937aa2d;n=Math.imul(n^(n>>>16),0x7feb352d);
 return (n^(n>>>15))>>>0;
};
const clues=[1,2,5,6,9,10,13,14,17,18,21,22];
function create(seed,raw){
 const index=seedId(seed)%clues.length,subject=clues[index],manipulated=raw?.subject===subject;
 const wedged=clues[(index+5)%clues.length],bent=clues[(index+9)%clues.length];
 return {subject,wedged,bent,moved:manipulated&&raw.moved===true,read:manipulated&&raw.read===true,lifted:{}};
}
function angle(t,i){return t.lifted[i]??((i===t.subject&&!t.read||i===t.wedged||i===t.bent)?H.down:H.up);}
function clueAt(t,id){
 if(id===t.subject&&!t.moved)return "corded";
 if(id===t.wedged)return "wedged";
 if(id===t.bent)return "bent spring";
 return "ordinary";
}
function walk(t,p){
 return floor(p)&&!seats.some(s=>touches(p,s.pivot.x,s.pivot.z-.041,.251,.058)||H.intersects(s.pivot,angle(t,s.id),p));
}
function route(t,a,b,aisle=left){
 if(![left,right,0].includes(aisle)||!walk(t,a)||!walk(t,b))return null;
 // A route can use a row only if each of its traversed measured body
 // positions clears the real seat leaf and back. A blocked row calls for
 // the other lane rather than teleporting behind a seat.
 const dist=(x,y)=>Math.hypot(x.x-y.x,x.z-y.z);
 const trace=(u,v)=>{
  const n=Math.ceil(dist(u,v)/.035)||1;
  for(let k=0;k<=n;k++)if(!walk(t,body(u.x+(v.x-u.x)*k/n,u.z+(v.z-u.z)*k/n,u.r)))return false;
  return true;
 };
 if(trace(a,b))return [b];
 const mids=[body(aisle,a.z,a.r),body(aisle,b.z,b.r),b];
 if(mids.every((p,i)=>trace(i===0?a:mids[i-1],p)))return mids;
 return null;
}
function aimHasTie(t,id,v){
 const s=seats[id];if(!s||clueAt(t,id)!=="corded")return false;
 const origin=P(v.x,v.h+.05,v.z),target=P(s.pivot.x+.197,s.pivot.y+.073,s.pivot.z-.053);
 return Math.abs(v.z-s.back.z)<.28&&Math.abs(v.x-s.pivot.x)<.60&&H.visibleThrough(s.pivot,angle(t,id),origin,target);
}
const close=(a,b,len)=>Math.hypot(a.x-b.x,a.z-b.z)<len;
function loosen(t,id,v){
 if(!aimHasTie(t,id,v)||!close(v,seats[id].back,.44))return false;
 t.moved=true;return true;
}
function lift(t,id,v,actor=null){
 const s=seats[id];if(!s||!close(v,s.front,.49)||!walk(t,v)||id===t.subject&&!t.moved)return false;
 const a=angle(t,id),to=a>.4?H.down:H.up,known=H.sweep(s.pivot,a,to,actor?[v,actor]:[v]);
 if(known==null)return false;
 t.lifted[id]=known;return true;
}
function record(t,id,v){
 if(t.read||!t.moved||id!==t.subject||angle(t,id)<H.up-.04||!close(v,seats[id].front,.44))return false;
 t.read=true;return true;
}
const save=t=>({subject:t.subject,moved:t.moved,read:t.read});
return Object.freeze({seats,create,angle,walk,route,returns,clueAt,aimHasTie,loosen,lift,record,save});
})(typeof module==="object"&&module.exports?require("./SeatHinge"):GallerySeatHinge);
if(typeof module==="object"&&module.exports)module.exports=GalleryPlan;
