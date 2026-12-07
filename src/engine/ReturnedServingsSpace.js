/* Geometry for the optional walkable version of the same three rooms. */
"use strict";
const ReturnedServingsSpace=(M=>{
 const N="returnservingfront",R="returnservingrail",F="returnservingback",pad=.16;
 const box=(x0,x1,z0,z1)=>Object.freeze({x0,x1,z0,z1});
 const rooms=Object.freeze({[N]:box(-1.40,1.40,-5.62,-3.03),[R]:box(-1.67,1.67,-2.74,3.80),[F]:box(-1.40,1.40,4.09,6.68)});
 const holes=Object.freeze([box(-.69,.69,-3.03,-2.74),box(-.69,.69,3.8,4.09)]);
 const shelves=Object.freeze({[N]:box(-1.17,1.17,-5.53,-4.94),[F]:box(-1.17,1.17,6.04,6.59)});
 const stops=Object.freeze([-1.24,.43,2.09]);
 const clampZ=Object.freeze([-.41,1.26]);
 const feed=Object.freeze({x:1.26,z:3.41,y:1.18,kind:"keep",n:null,room:R,name:"Take the original meal tally"});
 const original=(x,z,yaw,room)=>({x,z,yaw,room,area:room,pitch:0,eyeY:1.60});
 const start=()=>original(-.32,-2.21,Math.PI,R);
 const inside=(b,x,z,ext=0)=>x>=b.x0-ext&&x<=b.x1+ext&&z>=b.z0-ext&&z<=b.z1+ext;
 const roomAt=(x,z)=>Object.keys(rooms).find(k=>inside(rooms[k],x,z))??null;
 const ground=(x,z)=>roomAt(x,z)!==null||holes.some(b=>inside(b,x,z));
 const wagon=s=>box(-.59,.59,stops[s.station]-.43,stops[s.station]+.43);
 const gateBlocks=Object.freeze(clampZ.flatMap(z=>[-1,1].map(d=>box(d<0?-.77:.55,d<0?-.55:.77,z-.09,z+.09))));
 function canStand(s,x,z,sweep=null){
   if(!Number.isFinite(x+z)||!ground(x,z))return false;
   if([sweep||wagon(s),...gateBlocks,...Object.values(shelves)].some(b=>inside(b,x,z,pad*.78)))return false;
   return [[pad,0],[-pad,0],[0,pad],[0,-pad]].every(([a,b])=>ground(x+a,z+b));
 }
 function move(s,v,{turn=0,pitch=0,forward=0,strafe=0},dt,sweep=null){
   v.yaw=(v.yaw+turn)%(2*Math.PI);v.pitch=Math.max(-1.41,Math.min(1,v.pitch+pitch));
   const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),step=Math.min(.10,Math.max(0,dt||0))*2.12/(6*Math.max(1,Math.hypot(forward,strafe)));
   const dx=step*(forward*sy+strafe*cy),dz=step*(forward*cy-strafe*sy);
   for(let n=0;n<6;n++){if(canStand(s,v.x+dx,v.z,sweep))v.x+=dx;if(canStand(s,v.x,v.z+dz,sweep))v.z+=dz;}
   v.room=roomAt(v.x,v.z)||v.room;v.area=v.room;
 }
 const point=(kind,n,x,y,z,name)=>({kind,n,x,y,z,room:R,name});
 function spots(s){
  const z=stops[s.station];
  if(s.filed)return [];
  const hands=M.trays.map((t,n)=>point("turn",n,t.cx,1.05,z+t.cz,"Turn the "+["left","middle","right"][n]+" tray"));
  if(s.station>0)hands.push(point("roll",-1,-.59,.88,z-.27,"Return the wagon on its rails"));
  if(s.station<2)hands.push(point("roll",1,.59,.88,z+.26,"Pull the wagon to the next guide"));
  if(s.station===2)hands.push(feed);
  return hands;
 }
 function pick(s,v){
   if(v.room!==R)return null;
   const r=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
   return spots(s).map(p=>{
     const w=[p.x-v.x,p.y-v.eyeY,p.z-v.z],a=w.reduce((v,x,i)=>v+x*r[i],0),d=Math.hypot(...w.map((x,i)=>x-a*r[i]));
     return {p,a,d};
   }).filter(o=>o.a>.1&&o.a<1.82&&o.d<.104+Math.min(.023,o.a*.025)).sort((a,b)=>a.d-b.d)[0]?.p??null;
 }
 function swept(from,to){
   return box(-.60,.60,Math.min(stops[from],stops[to])-.48,Math.max(stops[from],stops[to])+.48);
 }
 function canRoll(s,v,n){
   const next=s.station+n;if(next<0||next>2)return false;
   return !inside(swept(s.station,next),v.x,v.z,pad);
 }
 return Object.freeze({N,R,F,rooms,holes,shelves,stops,clampZ,gateBlocks,start,wagon,roomAt,canStand,move,spots,pick,canRoll,swept});
})(typeof module==="object"&&module.exports?require("./ReturnedServings"):ReturnedServings);
if(typeof module==="object"&&module.exports)module.exports=ReturnedServingsSpace;
