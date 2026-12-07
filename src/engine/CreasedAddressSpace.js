/* Real collision and footprint coordinates for the two rooms. */
"use strict";
const CreasedAddressSpace=(()=>{
 const press="creasedpress",stock="creasedstock",tau=2*Math.PI,r=.161;
 const box=(x0,x1,z0,z1)=>Object.freeze({x0,x1,z0,z1});
 const rooms=Object.freeze({[press]:box(-2.43,2.43,-2.91,2.93),[stock]:box(-2.43,2.43,3.25,6.83)});
 const door=box(.76,1.96,2.93,3.25),bench=box(-1.18,1.17,.44,1.65);
 const supply=box(-1.88,1.19,6.20,6.71),pallet=box(-2.28,-1.66,1.61,2.58),cabinet=box(-2.43,-1.94,-1.824,-.85);
 const palletTop=.135;
 const bundles=Object.freeze([
   {...box(-2.224,-1.817,1.676,1.937),top:.345},
   {...box(-2.238,-1.738,1.961,2.217),top:.287},
   {...box(-2.214,-1.784,2.239,2.507),top:.383}
 ].map(Object.freeze));
 const trays=Object.freeze({[press]:box(1.80,2.20,-1.53,-1.17),[stock]:box(1.81,2.18,5.58,5.91)});
 const bound=[bench,supply,pallet,cabinet,...Object.values(trays)];
 const contain=(o,x,z,p=0)=>x>=o.x0-p&&x<=o.x1+p&&z>=o.z0-p&&z<=o.z1+p;
 const roomAt=(x,z)=>contain(rooms[press],x,z)?press:contain(rooms[stock],x,z)?stock:null;
 const solid=(x,z)=>!!roomAt(x,z)||contain(door,x,z);
 const ring=Array.from({length:8},(_,i)=>[r*Math.cos(i*tau/8),r*Math.sin(i*tau/8)]);
 const stand=(x,z)=>Number.isFinite(x+z)&&!bound.some(o=>contain(o,x,z,r-.021))&&ring.every(([u,v])=>solid(x+u,z+v));
 const start=area=>area===stock?{x:1.27,z:4.16,yaw:-.391,pitch:0,eyeY:1.59,lamp:true,room:stock,area:stock}:
     {x:-.11,z:-1.23,yaw:.05,pitch:0,eyeY:1.59,lamp:true,room:press,area:press};
 const finite=v=>Number.isFinite(v)?v:0;
 function move(v,input={},delta){
  const u=Math.max(-1,Math.min(1,finite(input.forward))),f=Math.max(-1,Math.min(1,finite(input.strafe))),dt=Math.max(0,Math.min(.096,finite(delta)));
  v.yaw=(v.yaw+finite(input.turn))%tau;v.pitch=Math.max(-1.31,Math.min(.98,v.pitch+finite(input.pitch)));
  const a=Math.sin(v.yaw),b=Math.cos(v.yaw),k=dt*(input.sprint?3.10:2.23)/8/Math.max(1,Math.hypot(u,f));
  const dx=(a*u+b*f)*k,dz=(b*u-a*f)*k;
  for(let i=0;i<8;i++){if(stand(v.x+dx,v.z))v.x+=dx;if(stand(v.x,v.z+dz))v.z+=dz;}
  v.room=roomAt(v.x,v.z)||v.room;v.area=v.room;
 }
 const spot=(id,n,x,y,z,label,ap=.076)=>Object.freeze({id,n,x,y,z,label,ap});
 const paperOrigin=Object.freeze({x:-.683,y:1.086,z:.594,step:.067});
 const project=([u,v,h=0],lift=0)=>[paperOrigin.x+u*paperOrigin.step,paperOrigin.y+h*paperOrigin.step+lift,paperOrigin.z+v*paperOrigin.step];
 const pieces=Object.freeze([-1.39,-.45,.53].map((x,i)=>spot("stock",i,x,1.051,6.266,["Take paper with one bite","Take paper with two bites","Take paper with a sheared edge"][i],.088)));
 const xRail=spot("x",null,-.444,1.154,.435,"Slide the long crease to the next groove");
 const yRail=spot("y",null,.234,1.162,.460,"Slide the side crease to the next groove");
 const turn=spot("turn",null,-.794,1.125,.489,"Turn the backing over");
 const foldX=spot("foldX",null,-.165,1.153,.415,"Fold the long edge");
 const foldY=spot("foldY",null,.421,1.139,.488,"Fold the side edge");
 const clamp=spot("press",null,.866,1.297,.603,"Lower the press over the pins",.097);
 const lift=spot("lift",null,.866,1.297,.603,"Lift the press",.097);
 const take=spot("take",null,.673,1.183,.458,"Take the creased address",.086);
 const reject=spot("reject",null,-1.817,.345,1.786,"Examine the spoiled bundles",.113);
 const slit=spot("look",0,-.406,1.546,6.508,"Look at the raised stock witness",.11);
 const bin=Object.freeze({[press]:spot("scatter",null,2.01,.465,-1.34,"Tip the paper offcuts tray",.104),[stock]:spot("scatter",null,1.99,.465,5.76,"Tip the paper offcuts tray",.104)});
 const guard=Object.freeze([
   [bench,1.071],[supply,1.027],[pallet,palletTop],...bundles.map(b=>[b,b.top+.012]),[cabinet,2.03],...Object.values(trays).map(o=>[o,.433]),
 ]);
 function clear(v,p){
  const x=p.x-v.x,y=p.y-v.eyeY,z=p.z-v.z,steps=Math.ceil(Math.hypot(x,y,z)/.026);
  for(let i=1;i<steps;i++){
   const t=i/steps,u=v.x+t*x,d=v.z+t*z,h=v.eyeY+t*y;
   if(!solid(u,d)||guard.some(([b,max])=>h<=max&&contain(b,u,d)))return false;
  }
  return true;
 }
 function spots(s,v){
  if(v.room===stock)return s.filed||s.pressed?[slit,bin[stock]]:[slit,...pieces,bin[stock]];
  if(v.room!==press)return [];
  if(s.filed||v.z>=bench.z0+.18)return [reject,bin[press]];
  if(s.pressed)return [lift,take,reject,bin[press]];
  return s.stock===null?[clamp,reject,bin[press]]:[xRail,yRail,turn,foldX,foldY,clamp,reject,bin[press]];
 }
 function pick(v,s){
  const f=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
  return spots(s,v).flatMap(o=>{
   const a=[o.x-v.x,o.y-v.eyeY,o.z-v.z],d=a.reduce((n,q,i)=>n+q*f[i],0);
   const distance=Math.hypot(...a.map((q,i)=>q-d*f[i]));
   return d>=.14&&d<=1.60&&distance<=o.ap+d*.013&&clear(v,o)?[{o,score:distance/d+d*.003}]:[];
  }).sort((a,b)=>a.score-b.score)[0]?.o??null;
 }
 return Object.freeze({press,stock,rooms,door,bench,supply,pallet,palletTop,bundles,reject,cabinet,trays,bin,project,start,roomAt,stand,move,clear,spots,pick,pieces,xRail,yRail,turn,foldX,foldY,clamp,lift,take,slit});
})();
if(typeof module==="object"&&module.exports)module.exports=CreasedAddressSpace;
