/* Walk and reach cannot disagree about the channel, solid fixtures or connected jambs. */
"use strict";
const NameSidingWalk=(()=>{
 const eye=1.57,radius=.168,tau=2*Math.PI;
 const make=a=>Object.freeze(a.map(Object.freeze));
 const layout=make([
   {room:"steps",x0:-.91,x1:.91,z0:-4.5,z1:-3.5},
   {room:"hall",x0:-3.03,x1:3.03,z0:-3.5,z1:1.47},
   {room:"hall-jamb",x0:-.84,x1:.84,z0:1.47,z1:2.25},
   {room:"depot",x0:-3.31,x1:3.31,z0:2.25,z1:6.81},
   {room:"press-jamb",x0:-.84,x1:.84,z0:6.81,z1:7.55},
   {room:"office",x0:-3.03,x1:3.03,z0:7.55,z1:11.13}
 ]);
 const boxes=make([
   {id:"stool0",x0:-2.28,x1:-1.62,z0:.56,z1:1.12,h:.63},
   {id:"stool1",x0:-1.34,x1:-.67,z0:.68,z1:1.21,h:.64},
   {id:"stool2",x0:1.65,x1:2.37,z0:.51,z1:1.18,h:.63},
   {id:"hall-shelf",x0:2.54,x1:2.89,z0:-2.49,z1:-.66,h:1.26},
   {id:"depot-tray",x0:-1.38,x1:1.38,z0:4.73,z1:6.27,h:.93},
   {id:"rack",x0:-3.30,x1:-2.85,z0:3.09,z1:4.73,h:.98},
   {id:"toolbox",x0:2.52,x1:3.13,z0:3.22,z1:4.08,h:.71},
   {id:"press",x0:-1.71,x1:1.4,z0:9.57,z1:10.64,h:1.11},
   {id:"sack",x0:2.19,x1:2.85,z0:8.72,z1:9.52,h:.72}
 ]);
 const points=make([
   {id:"seat0",room:"hall",x:-1.95,y:.65,z:.55,label:"Read the Wall stool card"},
   {id:"seat1",room:"hall",x:-1.00,y:.65,z:.67,label:"Read the Window stool card"},
   {id:"seat2",room:"hall",x:2.00,y:.65,z:.50,label:"Read the Aisle stool card"},
   {id:"guide",room:"hall",x:2.51,y:1.08,z:-1.66,label:"Check the guide engraved on the ledge"},
   ...Array.from({length:6},(_,i)=>({id:"shoe"+i,room:"depot",x:-2.83,y:1.16+Math.floor(i/3)*.42,z:3.31+(i%3)*.53,label:"Read brass shoe "+(i+1)})),
   {id:"reset",room:"depot",x:-1.21,y:.96,z:4.81,label:"Return the shoes to the floor marks"},
   {id:"lift",room:"depot",x:1.20,y:.96,z:4.81,label:"Lift the carrier from the press rail"},
   {id:"send",room:"office",x:-.04,y:1.16,z:9.72,label:"File the original carrier"}
 ]);
 const row=i=>4.98+i*.394;
 const slot=(track,i)=>({x:-.80+i*.56,y:1.02,z:row(track)});
 const fan=track=>({x:.969,y:1.02,z:row(track)});
 const floor=(_t,x,z)=>layout.find(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room||null;
 function outline(){
   const xs=[...new Set(layout.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b),zs=[...new Set(layout.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b),walls=[];
   for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
     const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1],m=(x+X)*.5,n=(z+Z)*.5;
     if(!floor(null,m,n))continue;
     if(!floor(null,x-.01,n))walls.push({x0:x,x1:x,z0:z,z1:Z,h:2.90});
     if(!floor(null,X+.01,n))walls.push({x0:X,x1:X,z0:z,z1:Z,h:2.90});
     if(!floor(null,m,z-.01))walls.push({x0:x,x1:X,z0:z,z1:z,h:2.90});
     if(!floor(null,m,Z+.01))walls.push({x0:x,x1:X,z0:Z,z1:Z,h:2.90});
   }
   return walls;
 }
 const walls=make(outline()),solid=Object.freeze([...walls,...boxes]);
 const pair=(x,z,X=x,Z=z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
 const dist=(a,b)=>Math.hypot(Math.max(0,b.x0-a.x1,a.x0-b.x1),Math.max(0,b.z0-a.z1,a.z0-b.z1));
 const fits=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&!!floor(null,x,z)&&solid.every(w=>dist(pair(x,z),w)>=radius);
 function move(t,v,u,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   const n=x=>Number.isFinite(x)?x:0;
   v.yaw=((v.yaw+n(u.turn))%tau+tau)%tau;
   v.pitch=Math.max(-.87,Math.min(.87,v.pitch+n(u.pitch)));
   const f=n(u.forward),s=n(u.strafe),speed=u.sprint&&f>0?2.64:1.77;
   const walk=Math.min(dt,.085)*speed/Math.max(1,Math.hypot(f,s));
   const dx=walk*(f*Math.sin(v.yaw)+s*Math.cos(v.yaw)),dz=walk*(f*Math.cos(v.yaw)-s*Math.sin(v.yaw));
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.032));
   for(let i=0;i<steps;i++){
     const x=v.x+dx/steps,z=v.z+dz/steps;
     if(floor(t,x,v.z)&&solid.every(w=>dist(pair(v.x,v.z,x,v.z),w)>=radius))v.x=x;
     if(floor(t,v.x,z)&&solid.every(w=>dist(pair(v.x,v.z,v.x,z),w)>=radius))v.z=z;
   }
   v.room=floor(t,v.x,v.z)||v.room;return v;
 }
 const side=v=>v.z>7.2?"office":v.z>1.86?"depot":"hall";
 const fresh=type=>type==="office"?{x:.02,z:8.15,yaw:0,pitch:0,room:"office",lamp:false}:type==="depot"?
   {x:.06,z:2.98,yaw:0,pitch:0,room:"depot",lamp:false}:{x:.15,z:-2.78,yaw:0,pitch:0,room:"hall",lamp:false};
 function restore(_t,v,type){
   if(![v?.x,v?.z,v?.yaw,v?.pitch].every(Number.isFinite)||!fits(v.x,v.z)||side(v)!==type||v.z< -3.72)return fresh(type);
   return {x:v.x,z:v.z,yaw:((v.yaw%tau)+tau)%tau,pitch:Math.max(-.87,Math.min(.87,v.pitch)),room:floor(null,v.x,v.z),lamp:v.lamp===true};
 }
 function ray(a,b,w){
   let enter=.003,leave=.997;
   for(const [axis,[low,high]]of [[w.x0,w.x1],[0,w.h],[w.z0,w.z1]].entries()){
     const d=b[axis]-a[axis];
     if(Math.abs(d)<1e-8){if(a[axis]<low||a[axis]>high)return false;continue;}
     const u=(low-a[axis])/d,v=(high-a[axis])/d;
     enter=Math.max(enter,Math.min(u,v));leave=Math.min(leave,Math.max(u,v));
     if(enter>leave)return false;
   }
   return true;
 }
 function targets(t){
   if(!t?.s?.tracks||t.s.carried)return points;
   const p=[...points];
   for(let track=0;track<4;track++){
     const cells=t.s.tracks[track],take=Math.min(cells.length,track===1?1:2);
     for(let n=1;n<=take;n++){
       const a=slot(track,cells.length-n);
       p.push({...a,room:"depot",id:`pull-${track}-${n}`,label:n===1?"Take the front shoe":"Couple the last two shoes",small:true});
     }
     p.push({...fan(track),room:"depot",id:`place-${track}`,label:"Work the points on this rail",small:true});
   }
   return p;
 }
 function pick(t,v){
   const c=Math.cos(v.pitch),dir=[Math.sin(v.yaw)*c,Math.sin(v.pitch),Math.cos(v.yaw)*c],a=[v.x,eye,v.z];
   let best=null;
   for(const p of targets(t)){
     if(p.room!==v.room)continue;
     const b=[p.x,p.y,p.z],d=b.map((x,i)=>x-a[i]),n=d.reduce((v,x,i)=>v+x*dir[i],0);
     const spread=p.small?.115:.157;
     if(n<=0||n>(p.room==="depot"?2.23:1.78)||d.reduce((v,x)=>v+x*x,0)-n*n>spread*spread||best&&n>best.d||solid.some(w=>ray(a,b,w)))continue;
     best={name:p.id,label:p.label,d:n};
   }
   return best;
 }
 return Object.freeze({eye,radius,layout,boxes,walls,points,row,slot,fan,side,floor,fits,move,fresh,restore,pick,targets});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=NameSidingWalk;
