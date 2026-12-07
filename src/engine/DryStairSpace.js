/* World and collision coordinates for the same two routes. The four
 * threshold cheeks end at the same edges as the walkable apertures. */
"use strict";
const DryStairSpace=(()=>{
 const pad=.155;
 const rooms=Object.freeze(["drystairjunction","drystairrail","drystairshutter"]);
 const H=rooms[0],L=rooms[1],R=rooms[2];
 const box=(x0,x1,z0,z1)=>Object.freeze({x0,x1,z0,z1});
 const floor=Object.freeze({
  [H]:box(-1.27,1.27,-1.45,1.50),[L]:box(-4.17,-1.58,-1.45,1.50),[R]:box(1.58,4.17,-1.45,1.50)
 });
 const passages=Object.freeze([box(-1.58,-1.27,-.61,.59),box(1.27,1.58,-.61,.59)]);
 const block=Object.freeze({
   rail:box(-3.90,-1.86,-1.34,-.71), cards:box(1.82,3.92,-1.34,-.83),
   coat:box(-3.95,-3.67,.92,1.42), post:box(3.82,4.12,.74,1.42)
 });
 const place=(x,z,yaw,room)=>Object.freeze({x,z,yaw,pitch:0,eyeY:1.6,room,area:room});
 const start=Object.freeze({[H]:place(.0,1.06,Math.PI,H),[L]:place(-2.79,.42,Math.PI,L),[R]:place(2.18,.41,Math.PI,R)});
 const within=(r,x,z,extra=0)=>x>=r.x0-extra&&x<=r.x1+extra&&z>=r.z0-extra&&z<=r.z1+extra;
 function roomAt(x,z){return rooms.find(id=>within(floor[id],x,z))??null;}
 function site(x,z){return rooms.some(id=>within(floor[id],x,z))||passages.some(b=>within(b,x,z));}
 function canStand(x,z){
   if(!Number.isFinite(x+z)||!site(x,z)||Object.values(block).some(r=>within(r,x,z,pad*.8)))return false;
   return [[pad,0],[-pad,0],[0,pad],[0,-pad]].every(([a,b])=>site(x+a,z+b));
 }
 function floorY(x,z){return z>=.93&&x>3.36?.18:x>3.36&&z>=.64?.09:0;}
 function move(v,controls,delta){
   const {turn=0,pitch=0,forward=0,strafe=0}=controls;
   v.yaw=(v.yaw+turn)%(Math.PI*2);v.pitch=Math.max(-1.41,Math.min(.9,v.pitch+pitch));
   const d=Math.min(.10,Math.max(0,delta||0))*2.04/6,sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),scale=Math.max(1,Math.hypot(forward,strafe));
   const dx=(forward*sy+strafe*cy)*d/scale,dz=(forward*cy-strafe*sy)*d/scale;
   for(let n=0;n<6;n++){
    if(canStand(v.x+dx,v.z))v.x+=dx;
    if(canStand(v.x,v.z+dz))v.z+=dz;
   }
   const old=v.room;v.room=roomAt(v.x,v.z)||old;v.area=v.room;
   const eye=1.60+floorY(v.x,v.z);v.eyeY+=Math.min(1,Math.max(0,delta||0)*11)*(eye-v.eyeY);
 }
 const gaugeX=x=>-3.81+(x-395)*.00398;
 const gaugeZ=y=>-1.132+y*.0075;
 const spot=(kind,name,x,y,z,room,n=null)=>Object.freeze({kind,name,x,y,z,room,n});
 const stops=Object.freeze([445,517,589,661,733].map((p,i)=>spot("stop","Slide to the "+["first","second","middle","fourth","fifth"][i]+" rail notch",gaugeX(p),1.00,-.755,L,i)));
 const flip=spot("flip","Turn the bent gauge pin",-3.54,1.038,-.729,L);
 const seat=spot("seat","Lower both pins onto the old wear",-2.12,1.04,-.749,L);
 const railProof=spot("read-rail","Keep the porter’s impression",-2.04,1.006,-.852,L);
 const witness=spot("observe","Inspect the raised edge from here",2.84,1.43,-1.326,R);
 const cards=Object.freeze([2.02,2.46,2.92,3.36].map((x,i)=>spot("card","Overlay rubbing "+(i+1),x,.91,-.852,R,i)));
 const lift=spot("lift","Lift the selected rubbing",3.63,.985,-.886,R);
 const shutterProof=spot("read-shutter","Keep the shutter witness rubbing",3.80,1,-.955,R);
 function nearSide(v){return v.x>=2.89?1:0;}
 function options(s,v){
   if(v.room===L)return s.rail?[]:s.seat?[railProof]:[...stops,flip,seat];
   if(v.room===R)return s.fit&&!s.shutter?[shutterProof]:[witness,...(s.shutter?[]:[...cards,lift])];
   return [];
 }
 function pick(s,v){
   const rx=Math.sin(v.yaw)*Math.cos(v.pitch),rz=Math.cos(v.yaw)*Math.cos(v.pitch),ry=Math.sin(v.pitch);
   return options(s,v).map(p=>{
    const x=p.x-v.x,y=p.y-v.eyeY,z=p.z-v.z,f=x*rx+y*ry+z*rz;
    return {p,f,error:Math.hypot(x-f*rx,y-f*ry,z-f*rz)};
   }).filter(o=>o.f>.12&&o.f<1.67&&o.error<Math.min(.127,.07+o.f*.04)).sort((a,b)=>a.error-b.error)[0]?.p??null;
 }
 return Object.freeze({H,L,R,rooms,floor,passages,block,start,stops,flip,seat,railProof,witness,cards,lift,shutterProof,roomAt,canStand,floorY,move,nearSide,pick,gaugeX,gaugeZ});
})();
if(typeof module==="object"&&module.exports)module.exports=DryStairSpace;
