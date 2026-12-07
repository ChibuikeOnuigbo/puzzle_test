/* The loaded scenery rolls along one axis only under physical contact. */
"use strict";
const RailSkid=(()=>{
 const room={x0:-2.9,x1:2.9,z0:-3.2,z1:3.2};
 const fixed=Object.freeze([{x0:-1.68,x1:-1.11,z0:-.19,z1:1.33,height:2.30},
   {x0:1.93,x1:2.65,z0:1.59,z1:2.12,height:.93}].map(Object.freeze));
 const rail=Object.freeze({min:.49,max:1.83,z:.74,w:.81,d:.64});
 const inRange=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 const pos=v=>inRange(v,rail.min,rail.max)?v:rail.min;
 const bound=(x,z,hx,hz)=>({x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz});
 const load=x=>bound(pos(x),rail.z,rail.w/2,rail.d/2);
 const overlap=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.z0<b.z1&&a.z1>b.z0;
 const valid=b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&inRange(b.radius,.07,.40);
 function fit(q,blockers=fixed){
   return q.x0>=room.x0&&q.x1<=room.x1&&q.z0>=room.z0&&q.z1<=room.z1&&!blockers.some(b=>overlap(q,b));
 }
 function push(x,player,move,bodies=[],blockers=fixed){
   const initial=pos(x),stop=()=>({x:initial,p:player,step:0});
   if(!valid(player)||!Array.isArray(bodies)||bodies.some(b=>!valid(b))||!move||
      !inRange(move.seconds,0,.09)||!inRange(move.dx,-1,1))return stop();
   const dir=Math.sign(move.dx),c=load(initial);
   if(!dir||Math.abs(player.z-rail.z)>rail.d/2-.041)return stop();
   const seat=dir>0?c.x0-player.radius:c.x1+player.radius;
   // Input has to come from the opposing face, within a small existing
   // collision gap. Opposite-side pulls and diagonal remote presses fail.
   const gap=(seat-player.x)*dir;
   if(gap<-.008||gap>.049)return stop();
   const amount=Math.min(.84*move.seconds*Math.abs(move.dx),dir>0?rail.max-initial:initial-rail.min);
   let step=0;
   for(let i=1,n=Math.max(1,Math.ceil(amount/.009));i<=n;i++){
     const d=amount*i/n*dir,q=load(initial+d),u=bound(player.x+d,player.z,player.radius,player.radius);
     const hit=bodies.some(b=>{const z=bound(b.x,b.z,b.radius,b.radius);return overlap(q,z)||overlap(u,z);});
     if(hit||!fit(q,blockers)||!fit(u,blockers))break;
     step=d;
   }
   return {x:initial+step,p:{...player,x:player.x+step},step};
 }
 return Object.freeze({rail,room:Object.freeze(room),fixed,pos,load,push,overlap,fit});
})();
if(typeof module==="object"&&module.exports)module.exports=RailSkid;
