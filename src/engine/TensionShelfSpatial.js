/* Geometry and transitions for the same Tension Shelf reducer in first person. */
"use strict";
const TensionShelfSpatial=(T=>{
 const eye=1.57,radius=.166,TAU=2*Math.PI;
 const main=Object.freeze({x0:-3.5,x1:3.5,z0:-3.24,z1:3.02,room:"shelf"});
 const portal=Object.freeze({x0:-.69,x1:.69,z0:-4.32,z1:main.z0,room:"return"});
 const layout=Object.freeze([main,portal]);
 const box=(id,x0,z0,x1,z1,h)=>Object.freeze({id,x0,z0,x1,z1,h});
 const cover=box("cloth",-2.72,-.86,-1.02,-.66,2.05);
 const rails=Object.freeze([
   box("rail-left",main.x0,.17,-.72,.28,.72),
   box("rail-right",.72,.17,main.x1,.28,.72)
 ]);
 const fixtures=Object.freeze([
   {id:"rod",x:-2.48,y:1.05,z:-2.00,label:"Pick up the weighted hook"},
   {id:"line-0",x:-.92,y:1.13,z:-1.24,label:"Hang the hook on the left strand"},
   {id:"line-1",x:0,y:1.13,z:-1.24,label:"Hang the hook on the middle strand"},
   {id:"line-2",x:.92,y:1.13,z:-1.24,label:"Hang the hook on the right strand"},
   {id:"release",x:2.03,y:1.10,z:-1.23,label:"Release the tension weight"},
   {id:"take",x:2.43,y:1.16,z:1.97,label:"Take Nell’s read-through"}
 ].map(f=>Object.freeze(f)));
 const trace=Object.freeze({id:"trace",x:2.49,y:.05,z:2.72,label:"Look at the bandage under the shelf"});
 const shelf=box("take",1.83,1.97,3.03,2.56,1.10);
 const fixtureBoxes=Object.freeze(fixtures.filter(f=>f.id!=="take")
   .map(f=>box(f.id,f.x-.13,f.z-.126,f.x+.13,f.z+.125,f.y-.076)));
 const obstacles=Object.freeze([cover,...rails,...fixtureBoxes,shelf]);
 const rim=Object.freeze([
   box("west",main.x0,main.z0,main.x0,main.z1,2.9),box("east",main.x1,main.z0,main.x1,main.z1,2.9),
   box("north",main.x0,main.z1,main.x1,main.z1,2.9),
   box("south-west",main.x0,main.z0,portal.x0,main.z0,2.9),box("south-east",portal.x1,main.z0,main.x1,main.z0,2.9),
   box("west-jamb",portal.x0,portal.z0,portal.x0,portal.z1,2.9),box("east-jamb",portal.x1,portal.z0,portal.x1,portal.z1,2.9),
   box("end",portal.x0,portal.z0,portal.x1,portal.z0,2.9)
 ]);
 const walls=[...rim,...obstacles];
 const floor=(_t,x,z)=>layout.find(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room||null;
 const span=(x,z,X,Z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
 const gap=(a,b)=>Math.hypot(Math.max(a.x0-b.x1,b.x0-a.x1,0),Math.max(a.z0-b.z1,b.z0-a.z1,0));
 const fits=(x,z)=>!!floor(null,x,z)&&walls.every(w=>gap(span(x,z,x,z),w)>=radius);
 const slide=(v,x,z)=>!!floor(null,x,z)&&walls.every(w=>gap(span(v.x,v.z,x,z),w)>=radius);
 const safe=n=>Number.isFinite(n)?n:0;
 function move(_t,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   v.yaw=((v.yaw+safe(input.turn))%TAU+TAU)%TAU;v.pitch=Math.max(-.89,Math.min(.89,v.pitch+safe(input.pitch)));
   const f=safe(input.forward),s=safe(input.strafe),k=Math.min(dt,.085)*(input.sprint&&f>0?2.48:1.82)/Math.max(1,Math.hypot(f,s));
   const dx=k*(Math.sin(v.yaw)*f+Math.cos(v.yaw)*s),dz=k*(Math.cos(v.yaw)*f-Math.sin(v.yaw)*s);
   if(dx||dz){
     const n=Math.ceil(Math.hypot(dx,dz)/.037);
     for(let i=0;i<n;i++){
       if(slide(v,v.x+dx/n,v.z))v.x+=dx/n;
       if(slide(v,v.x,v.z+dz/n))v.z+=dz/n;
     }
     v.room=floor(null,v.x,v.z);
   }
   return v;
 }
 function blocked(a,b,k){
   let lo=.001,hi=.999;
   for(const [i,L,H]of [[0,k.x0,k.x1],[1,0,k.h],[2,k.z0,k.z1]]){
     const d=b[i]-a[i];
     if(Math.abs(d)<1e-6){if(a[i]<L||a[i]>H)return false;continue;}
     const x=(L-a[i])/d,y=(H-a[i])/d;
     lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
     if(lo>hi)return false;
   }
   return true;
 }
 function actor(t){
   const [x,y]=t.actor,fall=Math.max(0,Math.min(1,(y-268)/123)),
     feet=Math.max(.56,Math.min(2.02,(437-y)/86+.30)),z=.82-fall*.30;
   return {position:{x:(x-644)/145,z},feet,room:"shelf",heading:t.nativeHeading??Math.PI,step:t.steps,moving:t.motion?.kind==="catch"||t.motion?.kind==="lure"};
 }
 const covers=(t,v)=>{
   const a=actor(t);return blocked([v.x,eye,v.z],[a.position.x,a.feet+.34,a.position.z],cover);
 };
 function pick(t,v){
   if(t.motion)return null;
   const from=[v.x,eye,v.z],yaw=v.yaw,pitch=v.pitch,cp=Math.cos(pitch),vx=Math.sin(yaw)*cp,vy=Math.sin(pitch),vz=Math.cos(yaw)*cp;
   let best=null;
   for(const f of [...fixtures,trace]){
     const id=f.id,st=t.state;
     if(id==="trace"?(!st.latched||v.z<1.35):st.filed)continue;
     if(id==="trace"?false:id==="rod"?st.rod||t.place!==0:id.startsWith("line-")?!st.rod||st.latched||t.place!==0:
       id==="release"?st.attached===null||st.latched||t.place!==0:t.place!==2||!st.latched)continue;
     const x=f.x-v.x,y=f.y-eye,z=f.z-v.z,d=x*vx+y*vy+z*vz;
     const traceTarget=id==="trace";
     if(d<.055||d>(traceTarget?2.35:1.52)||x*x+y*y+z*z-d*d>(traceTarget?.21:.156)**2||(best&&best.d<d)||
       walls.some(k=>k.id!==id&&blocked(from,[f.x,f.y,f.z],k)))continue;
     best={name:id,label:f.label,d};
   }
   return best;
 }
 const fresh=()=>({x:-1.86,z:-1.64,yaw:0,pitch:0,lamp:true,room:"shelf"});
 function restore(t,raw){
   if(![raw?.x,raw?.z,raw?.yaw,raw?.pitch].every(Number.isFinite)||!fits(raw.x,raw.z)||
       raw.z<main.z0||(!t.state.latched&&raw.z>-.19))return fresh();
   if(t.state.latched)t.place=raw.z>=1.35&&raw.x>1.05?2:raw.z>=.12?1:0;
   return {x:raw.x,z:raw.z,yaw:((raw.yaw%TAU)+TAU)%TAU,pitch:Math.max(-.89,Math.min(.89,raw.pitch)),
     lamp:raw.lamp!==false,room:"shelf"};
 }
 function step(t,v,dt){
   if(v.room==="return"&&v.z<-3.84)return {passage:"studio"};
   const start=t.actor.slice(),out=T.tick(t,dt),dx=t.actor[0]-start[0],dy=t.actor[1]-start[1];
   if(Math.abs(dx)>.07||Math.abs(dy)>.07)t.nativeHeading=Math.atan2(dx,-dy*.61);
   if(out==="caught"){
     const yaw=v.yaw;Object.assign(v,fresh());v.yaw=yaw;return {event:out};
   }
   if(!t.motion&&!t.state.filed){
     if(t.place===0&&(v.z>=.10&&Math.abs(v.x)<.65||v.z>=.39)){
       if(T.action(t,"cross")&&t.motion?.kind==="catch")return {event:"exposed"};
     }
     else if(t.place===1&&v.z>=1.35&&v.x>1.05)T.action(t,"reach");
     else if(t.place!==0&&v.z<-.33)T.action(t,"back");
   }
   return out?{event:out}:{};
 }
 return {eye,radius,layout,main,portal,cover,rails,obstacles,fixtures,fixtureBoxes,trace,shelf,floor,fits,move,covers,pick,actor,fresh,restore,step};
})(typeof module!=="undefined"&&module.exports?require("./TensionShelf"):TensionShelf);
if(typeof module!=="undefined"&&module.exports)module.exports=TensionShelfSpatial;
