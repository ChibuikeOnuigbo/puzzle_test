/* One room either side of a real aperture, with a walk-around basin. */
"use strict";
const ColdGlassSpace=(M=>{
 const bay="coldglassbay",prep="coldglassprep",pad=.15;
 const box=(x0,x1,z0,z1)=>Object.freeze({x0,x1,z0,z1});
 const rooms=Object.freeze({[bay]:box(-1.89,1.89,-2.60,3.10),[prep]:box(-1.89,1.89,-5.24,-2.91)});
 const door=box(-.68,.68,-2.91,-2.60);
 const basin=box(-.76,.76,.28,1.18);
 const fitting=box(-1.75,-1.08,-.48,.37);
 const shelf=box(-1.7,1.69,-5.17,-4.63);
 const walls=Object.freeze([basin,fitting,shelf]);
 const contain=(b,x,z,p=0)=>x>=b.x0-p&&x<=b.x1+p&&z>=b.z0-p&&z<=b.z1+p;
 const roomAt=(x,z)=>Object.keys(rooms).find(id=>contain(rooms[id],x,z))??null;
 const ground=(x,z)=>!!roomAt(x,z)||contain(door,x,z);
 const start=()=>({x:.10,z:-1.32,yaw:0,pitch:0,eyeY:1.60,room:bay,area:bay,lamp:true});
 function stand(x,z){
  if(!Number.isFinite(x+z)||walls.some(b=>contain(b,x,z,.12)))return false;
  return [[pad,0],[-pad,0],[0,pad],[0,-pad]].every(([u,v])=>ground(x+u,z+v));
 }
 function move(v,inputs,dt){
  const {turn=0,pitch=0,forward=0,strafe=0}=inputs;
  v.yaw=(v.yaw+turn)%(2*Math.PI);v.pitch=Math.max(-1.37,Math.min(.93,v.pitch+pitch));
  const sin=Math.sin(v.yaw),cos=Math.cos(v.yaw),step=Math.min(.10,Math.max(0,dt||0))*2.13/(6*Math.max(1,Math.hypot(forward,strafe)));
  const dx=step*(forward*sin+strafe*cos),dz=step*(forward*cos-strafe*sin);
  for(let j=0;j<6;j++){if(stand(v.x+dx,v.z))v.x+=dx;if(stand(v.x,v.z+dz))v.z+=dz;}
  v.room=roomAt(v.x,v.z)||v.room;v.area=v.room;
 }
 function face(v){
  if(v.room!==bay||Math.abs(v.x)>1.31)return null;
  if(v.z>=1.31&&v.z<=2.16)return 1;
  if(v.z>=-.68&&v.z<=.16)return 0;
  return null;
 }
 const spot=(id,n,x,y,z,room,label)=>Object.freeze({id,n,x,y,z,room,label});
 const pieces=Object.freeze([-1.19,-.40,.40,1.19].map((x,i)=>spot("piece",i,x,1.08,-4.77,prep,"Take this copper spacer")));
 const offset=Object.freeze([-.492,-.19,.19,.492].map((x,i)=>spot("offset",i,x,1.03,.25,bay,"Slide to this rail stop")));
 const flipper=spot("flip",null,-.54,.89,.24,bay,"Turn the loose spacer over");
 const seat=spot("seat",null,.51,.89,.24,bay,"Seat both edges");
 const remove=spot("remove",null,.51,.89,.24,bay,"Lift the copper spacer");
 const cloth=spot("cloth",null,.86,1.04,.28,bay,"Take the folding cloth");
 const feeds=Object.freeze([spot("feed",0,-1.43,1.12,-.48,bay,"Open the near feed"),spot("feed",1,-1.12,1.08,-.29,bay,"Open the far feed")]);
 const keep=spot("keep",null,.86,1.04,.28,bay,"Lift the protected fingerprint");
 const stripX=i=>-.588+i*.168;
 function wipe(view,i){return spot("wipe",i,stripX(view===0?i:7-i),1.50,view===0?.517:.73,bay,"Wipe this band");}
 function spots(s,v){
  if(s.filed)return [];
  if(v.room===prep)return !s.seated?pieces:[];
  if(v.room!==bay)return [];
  const opts=[];
  if(v.z<.35){
   if(!s.cloth)opts.push(cloth);
   if(!s.seated&&s.piece!==null)opts.push(...offset,flipper,seat);
   if(s.seated)opts.push(...feeds,remove);
   if(s.clear===3&&s.cloth)opts.push(keep);
  }
  const side=face(v);
  if(side!==null&&s.wet!==null&&s.cloth)for(let i=0;i<8;i++)opts.push(wipe(side,i));
  return opts;
 }
 function pick(s,v){
  const ray=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
  return spots(s,v).map(p=>{
   const delta=[p.x-v.x,p.y-v.eyeY,p.z-v.z],dot=delta.reduce((a,d,i)=>a+d*ray[i],0);
   return {p,dot,dist:Math.hypot(...delta.map((d,i)=>d-dot*ray[i]))};
  }).filter(o=>o.dot>.11&&o.dot<1.53&&o.dist<.088+Math.min(.028,o.dot*.019)).sort((a,b)=>a.dist-b.dist)[0]?.p??null;
 }
 return Object.freeze({bay,prep,rooms,door,basin,fitting,shelf,start,roomAt,stand,move,face,spot,pieces,offset,flipper,seat,remove,cloth,feeds,keep,stripX,wipe,spots,pick});
})(typeof module==="object"&&module.exports?require("./ColdGlass"):ColdGlass);
if(typeof module==="object"&&module.exports)module.exports=ColdGlassSpace;
