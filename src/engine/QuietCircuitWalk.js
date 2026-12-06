/* Both the player capsule and sight rays use the stone, cloth and props below. */
"use strict";
const QuietCircuitWalk=(Q=>{
 const eye=1.57,radius=.166,turn=Math.PI*2;
 const layout=Object.freeze([
  {room:"throat",x0:-3.35,x1:3.2,z0:-3.25,z1:.38},
  {room:"stairs",x0:-2.42,x1:-1.03,z0:-4.10,z1:-3.25},
  {room:"bend",x0:-3.35,x1:3.2,z0:.38,z1:4.03},
  {room:"sill",x0:.90,x1:2.62,z0:4.03,z1:5.13},
  {room:"press",x0:-2.94,x1:3.2,z0:5.13,z1:8.97},
 ].map(Object.freeze));
 const blocks=Object.freeze([
  {id:"shield",x0:-2.93,x1:-1.38,z0:-.90,z1:-.47,h:2.27},
  {id:"turn",x0:-3.35,x1:-.66,z0:.33,z1:.47,h:2.75},
  {id:"crate",x0:-1.04,x1:-.16,z0:1.12,z1:2.255,h:1.72},
  {id:"cloth",x0:-2.89,x1:-1.33,z0:1.55,z1:1.65,h:2.39},
  {id:"rack",x0:-1.23,x1:.73,z0:2.89,z1:3.28,h:1.18},
  {id:"bell",x0:1.05,x1:1.39,z0:1.00,z1:1.29,h:1.10},
  {id:"desk",x0:-1.75,x1:.37,z0:6.89,z1:7.48,h:1.10},
  {id:"baycrate",x0:2.43,x1:3.19,z0:7.5,z1:8.30,h:1.33},
 ].map(Object.freeze));
 const usable=Object.freeze([
  {id:"plan",at:"near",x:-2.15,y:1.49,z:-.936,label:"Examine the bent rail diagram"},
  {id:"wheel",at:"blind",x:-2.13,y:1.36,z:-.420,label:"Inspect the axle’s stamped end"},
  {id:"distract",at:"bend",x:1.22,y:1.17,z:1.16,label:"Ring the empty bay"},
  {id:"pin0",at:"relay",x:-.91,y:.89,z:2.852,label:"Seat the counterweight on the left"},
  {id:"pin1",at:"relay",x:-.26,y:.89,z:2.852,label:"Seat the counterweight in the middle"},
  {id:"pin2",at:"relay",x:.37,y:.89,z:2.852,label:"Seat the counterweight on the right"},
  {id:"balance",at:"relay",x:.67,y:1.25,z:2.738,label:"Pull the weighted rail lever"},
  {id:"file",at:"relay",x:.45,y:1.245,z:2.83,label:"Seat the original tag in the filing plate"},
  {id:"tag",at:"table",x:-.69,y:1.13,z:7.04,label:"Lift the original witness tag"},
 ].map(Object.freeze));
 const floor=(t,x,z)=>layout.find((b,i)=>(i<3||t.s.balanced)&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room||null;
 function rim(open){
  const xs=[...new Set(layout.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b),zs=[...new Set(layout.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b);
  const f=(x,z)=>floor({s:{balanced:open}},x,z),out=[];
  for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){
   const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1],m=(x+X)/2,n=(z+Z)/2;
   if(!f(m,n))continue;
   if(!f(x-.01,n))out.push({x0:x,x1:x,z0:z,z1:Z,h:2.9});
   if(!f(X+.01,n))out.push({x0:X,x1:X,z0:z,z1:Z,h:2.9});
   if(!f(m,z-.01))out.push({x0:x,x1:X,z0:z,z1:z,h:2.9});
   if(!f(m,Z+.01))out.push({x0:x,x1:X,z0:Z,z1:Z,h:2.9});
  }
  return Object.freeze(out.map(Object.freeze));
 }
 const rims=[rim(false),rim(true)],walls=t=>rims[t.s.balanced?1:0].concat(blocks);
 const span=(x,z,X=x,Z=z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
 const apart=(a,b)=>Math.hypot(Math.max(0,a.x0-b.x1,b.x0-a.x1),Math.max(0,a.z0-b.z1,b.z0-a.z1));
 const fits=(t,x,z,r=radius)=>Number.isFinite(x)&&Number.isFinite(z)&&!!floor(t,x,z)&&walls(t).every(b=>apart(span(x,z),b)>=r);
 function region(t,v){
  const n=floor(t,v.x,v.z);
  if(n==="stairs")return "hall";
  if(n==="throat")return v.x< -1.44&&v.z>-.42&&v.z<.16?"blind":"near";
  if(n==="bend"){
    if(v.x< -1.6&&v.z>1.77&&v.z<2.75)return "cover";
    return v.z>=2.10?"relay":"bend";
  }
  if(n==="press")return v.z>7.72&&v.x>.96?"bay":"table";
  return n==="sill"&&v.z>4.58?"table":"relay";
 }
 function move(t,v,input,dt){
  if(!(dt>0)||!Number.isFinite(dt))return v;
  const n=x=>Number.isFinite(x)?x:0;
  v.yaw=((v.yaw+n(input.turn))%turn+turn)%turn;
  v.pitch=Math.min(.82,Math.max(-.82,v.pitch+n(input.pitch)));
  const forward=n(input.forward),side=n(input.strafe);
  const size=Math.min(.085,dt)*(input.sprint&&forward>0?2.85:1.84)/Math.max(1,Math.hypot(forward,side));
  const dx=(forward*Math.sin(v.yaw)+side*Math.cos(v.yaw))*size,dz=(forward*Math.cos(v.yaw)-side*Math.sin(v.yaw))*size;
  const m=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.034)),solid=walls(t);
  for(let i=0;i<m;i++){
   const x=v.x+dx/m,z=v.z+dz/m;
   if(floor(t,x,v.z)&&solid.every(b=>apart(span(v.x,v.z,x,v.z),b)>=radius))v.x=x;
   if(floor(t,v.x,z)&&solid.every(b=>apart(span(v.x,v.z,v.x,z),b)>=radius))v.z=z;
  }
  v.room=floor(t,v.x,v.z)||v.room;v.at=region(t,v);
  return v;
 }
 function ray(a,b,k){
  let lo=.003,hi=.997;
  for(const [i,[u,v]]of [[k.x0,k.x1],[0,k.h],[k.z0,k.z1]].entries()){
   const d=b[i]-a[i];
   if(Math.abs(d)<.000001){if(a[i]<u||a[i]>v)return false;continue;}
   const l=(u-a[i])/d,h=(v-a[i])/d;
   lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));if(lo>hi)return false;
  }
  return true;
 }
 const freeSight=(t,a,b)=>walls(t).every(w=>!ray(a,b,w));
 const angle=(x)=>Math.atan2(Math.sin(x),Math.cos(x));
 function seeing(t,v,actor){
  if(!v.lamp||!actor||v.at==="cover")return false;
  const x=actor.x-v.x,z=actor.z-v.z,dist=Math.hypot(x,z),alpha=Math.abs(angle(Math.atan2(x,z)-v.yaw)),py=Math.atan2(1.13-eye,dist);
  const vf=Math.atan(1/1.48),range=Math.atan((v.aspect||1.6)/1.48);
  return dist<4.5&&alpha<Math.min(.57,range*.83)&&Math.abs(py-v.pitch)<vf*.89&&freeSight(t,[v.x,eye,v.z],[actor.x,1.13,actor.z]);
 }
 function pick(t,v){
  const c=Math.cos(v.pitch),A=[v.x,eye,v.z],dir=[Math.sin(v.yaw)*c,Math.sin(v.pitch),Math.cos(v.yaw)*c];
  let best=null;
  for(const f of usable){
   if(f.at!==region(t,v)||f.id==="tag"&&t.s.tag||f.id==="file"&&(!t.s.tag||t.s.recorded)||
       (f.id.startsWith("pin")||f.id==="balance")&&t.s.balanced)continue;
   const B=[f.x,f.y,f.z],dif=B.map((x,i)=>x-A[i]),d=dif.reduce((s,x,i)=>s+x*dir[i],0);
   if(d<.035||d>1.54||dif.reduce((s,x)=>s+x*x,0)-d*d>.165**2||
      best&&best.d<=d||!freeSight(t,A,B))continue;
   best={name:f.id,label:f.label,d};
  }
  return best;
 }
 const way=Object.freeze([
  [.11,-1.7],[.20,1.05],[1.71,1.62],[1.78,2.47],[1.77,3.52],
  [1.77,4.59],[1.77,5.63],[1.57,6.4],[1.43,7.95],[2.04,8.42],
  [-.73,2.66],[.77,6.0],[-1.2,6.48],
 ].map(Object.freeze));
 function path(t,a,b){
   const nodes=[a,...way.map(([x,z])=>({x,z})),b],end=nodes.length-1,remain=new Set(nodes.map((_,i)=>i));
   const cost=Array(nodes.length).fill(Infinity),prior=Array(nodes.length).fill(-1),solid=walls(t);cost[0]=0;
   const safe=(x,z)=>region(t,{x,z})==="cover"||region(t,{x,z})==="hall";
   const clear=(u,v)=>{
     if(safe(v.x,v.z)||!fits(t,v.x,v.z,.17)||solid.some(k=>apart(span(u.x,u.z,v.x,v.z),k)<.16))return false;
     const dx=v.x-u.x,dz=v.z-u.z,m=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.22));
     for(let i=1;i<m;i++)if(safe(u.x+dx*i/m,u.z+dz*i/m)||!floor(t,u.x+dx*i/m,u.z+dz*i/m))return false;
     return true;
   };
   while(remain.size){
     let i=-1,d=Infinity;
     for(const j of remain)if(cost[j]<d){i=j;d=cost[j];}
     if(i<0)break;
     if(i===end){let u=end;while(prior[u]>0)u=prior[u];return nodes[u];}
     remain.delete(i);
     for(const j of remain){
       const u=nodes[i],v=nodes[j],newCost=d+Math.hypot(v.x-u.x,v.z-u.z);
       if(newCost<cost[j]&&clear(u,v)){cost[j]=newCost;prior[j]=i;}
     }
   }
   return null;
 }
 const bay={x:2.04,z:8.42};
 const resetActor=t=>({x:t.e.entry==="bay"?bay.x:1.7,z:t.e.entry==="bay"?bay.z:6.05,yaw:Math.PI,phase:0,unseen:0,contact:0,turnAt:0,path:null,held:false});
 function track(t,v,a,dt){
   if(!a||!(dt>0)||!Number.isFinite(dt)||t.s.recorded)return "";
   dt=Math.min(.085,dt);
   t.lure=Math.max(0,t.lure-dt);
   if(!t.s.balanced)return "";
   if(seeing(t,v,a)){a.unseen=0;a.held=true;return "held";}
   a.held=false;a.unseen+=dt;
   const safe=v.at==="cover"||v.at==="hall"||v.at==="blind";
   const target=t.lure||safe?bay:v;
   a.turnAt-=dt;
   if(a.turnAt<=0||!a.path){
     a.path=path(t,a,target);a.turnAt=.29;
   }
   if(a.path){
     const dx=a.path.x-a.x,dz=a.path.z-a.z,d=Math.hypot(dx,dz);
     if(d>.012){
       const s=Math.min(d,(a.unseen<2?.58:1.47)*dt),x=a.x+dx*s/d,z=a.z+dz*s/d;
       if(fits(t,x,z,.16)&&walls(t).every(k=>apart(span(a.x,a.z,x,z),k)>=.16)){
         a.x=x;a.z=z;a.yaw=Math.atan2(dx,dz);a.phase+=s*2.4;
       }else a.path=null;
     }else a.path=null;
   }
   const contact=Math.hypot(v.x-a.x,v.z-a.z)<.54&&!t.lure&&!safe&&freeSight(t,[v.x,1.12,v.z],[a.x,1.12,a.z]);
   a.contact=contact?a.contact+dt:0;
   return a.contact>.52?"retreat":"";
 }
 const fresh=room=>room==="press"?{x:1.06,z:5.81,yaw:0,pitch:0,room:"press",at:"table",lamp:false}:
  room==="bend"?{x:1.74,z:1.78,yaw:0,pitch:0,room:"bend",at:"bend",lamp:false}:
  {x:-.40,z:-2.38,yaw:0,pitch:0,room:"throat",at:"near",lamp:false};
 const refuge=Object.freeze({x:-2.18,z:2.33,yaw:0,pitch:0,room:"bend",at:"cover",lamp:false});
 const side=v=>v.at==="table"||v.at==="bay"?"press":v.at==="bend"||v.at==="cover"||v.at==="relay"?"bend":"throat";
 function restore(t,v,type){
   if(![v?.x,v?.z,v?.yaw,v?.pitch].every(Number.isFinite)||!fits(t,v.x,v.z))return fresh(type);
   const room=floor(t,v.x,v.z),at=region(t,v);
   if(room==="stairs"||side({at})!==type)return fresh(type);
   return {room,at,x:v.x,z:v.z,yaw:((v.yaw%turn)+turn)%turn,pitch:Math.min(.82,Math.max(-.82,v.pitch)),lamp:v.lamp===true};
 }
 return {eye,radius,layout,blocks,usable,floor,region,move,pick,fits,fresh,restore,refuge,side,seeing,track,resetActor,path,walls};
})(typeof module!=="undefined"&&module.exports?require("./QuietCircuit"):QuietCircuit);
if(typeof module!=="undefined"&&module.exports)module.exports=QuietCircuitWalk;
