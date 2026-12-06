/* The two tide rooms share actual walls, the fitted opening and ground. */
"use strict";
const TideCabinetSpatial=(M=>{
 const eye=1.57,r=.16,h=1.71,TAU=Math.PI*2;
 const floorBox=(room,x0,x1,z0,z1)=>Object.freeze({room,x0,x1,z0,z1});
 const passage=Object.freeze({x:8.14,end:9.46,commit:8.77,z:.62,Z:1.98,center:1.30});
 const layout=Object.freeze([
   floorBox("tidegallery",.05,3.80,-2.25,2.25),
   floorBox("tidecabinet",4.18,8.14,-2.25,2.25),
   floorBox("threshold",3.78,4.20,.42,1.78),
   floorBox("tidecabinet",8.115,passage.end,passage.z,passage.Z)
 ]);
 const floor=(s,x,z)=>layout.find(q=>(q!==layout.at(-1)||s.filed===true)&&x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)?.room??null;
 const box=(material,x0,y0,z0,x1,y1,z1)=>Object.freeze({material,x0,y0,z0,x1,y1,z1});
 const fixed=Object.freeze([
   box("iron",3.75,2.27,.42,4.23,2.90,1.78),
   ...[.42,1.78].map(z=>box("stone",3.76,0,z-.052,4.23,2.27,z+.052)),
   box("wood",.85,0,-2.21,2.77,.61,-1.87),
   box("iron",.96,.71,-2.241,2.68,2.25,-2.178),
   box("wood",2.98,0,-2.09,3.69,.86,-1.64),
   box("iron",4.37,.68,-2.24,5.03,2.23,-2.15),
   box("wood",5.12,0,-2.21,7.16,2.57,-1.94),
   box("brass",7.24,0,-2.22,7.88,1.32,-1.89),
   box("wood",4.47,0,-2.20,5.01,.73,-1.84),
   box("iron",.06,0,.57,.20,1.71,1.54)
 ]);
 const outgoing=Object.freeze([
   box("stone",8.07,2.25,passage.z,8.34,2.90,passage.Z),
   ...[passage.z,passage.Z].map(z=>box("iron",8.08,0,z-.043,8.36,2.28,z+.043))
 ]);
 const solids=s=>s.filed?[...fixed,...outgoing]:fixed;
 const crossing=(s,v)=>s.filed===true&&v.x>=passage.commit&&v.z>passage.z+r&&v.z<passage.Z-r;
 const overlaps=(x,z,q)=>Math.hypot(x-Math.max(q.x0,Math.min(x,q.x1)),z-Math.max(q.z0,Math.min(z,q.z1)))<r;
 function fits(s,x,z){
   if(!floor(s,x,z))return false;
   for(let i=0;i<12;i++)if(!floor(s,x+r*Math.cos(i*TAU/12),z+r*Math.sin(i*TAU/12)))return false;
   return !solids(s).some(q=>q.y0<h&&overlaps(x,z,q));
 }
 function visible(s,a,b){
   const n=Math.max(2,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.044));
   for(let i=1;i<n;i++)if(!floor(s,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
   return !solids(s).some(q=>{
     let near=.003,far=.996;
     for(const [k,lo,hi] of [["x",q.x0,q.x1],["y",q.y0,q.y1],["z",q.z0,q.z1]]){
       const d=b[k]-a[k];
       if(Math.abs(d)<1e-8){if(a[k]<=lo||a[k]>=hi)return false;continue;}
       const u=(lo-a[k])/d,v=(hi-a[k])/d;
       near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v));
       if(near>=far)return false;
     }
     return true;
   });
 }
 const spot=(name,x,y,z,label,r=.13)=>Object.freeze({name,x,y,z,label,r});
 const fittings=Object.freeze([
   spot("bead",3.33,.96,-1.74,"Lift the porcelain witness",.18),
   spot("cup",4.74,.83,-1.93,"Take the sprung cradle",.18),
   spot("seat",6.13,2.21,-1.91,"Seat the cradle and witness",.17),
   ...Array.from({length:6},(_,i)=>spot("flip-"+i,6.91,2.02-i*.25,-1.885,"Turn deflector "+(i+1),.107)),
   spot("release",7.55,1.29,-1.864,"Release the witness",.21),
   spot("clear",7.55,1.29,-1.864,"Empty the catch bowl",.21),
   spot("grip-mark",.57,1.09,-2.192,"Examine the drag marks",.28),
   spot("runoff",6.32,1.28,2.192,"Examine the wall stain",.29),
   spot("exit",.23,1.39,1.05,"Return to the room view",.32)
 ]);
 const usable=(s,q)=>["exit","grip-mark","runoff"].includes(q.name)||
   (q.name==="bead"?!s.bead:q.name==="cup"?!s.cup:q.name==="seat"?s.bead&&s.cup&&!s.seated:
    s.seated&&!s.filed&&(q.name==="clear"?s.misses>=M.limit:q.name==="release"?s.misses<M.limit:true));
 function move(s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   const turn=input.turn||0;
   if(turn)v.yaw=(v.yaw+turn+TAU)%TAU;
   v.pitch=Math.max(-.94,Math.min(.94,v.pitch+(input.pitch||0)));
   const f=input.forward||0,l=input.strafe||0,t=Math.min(dt,.085)*2.28/Math.max(1,Math.hypot(f,l));
   const dx=t*(Math.sin(v.yaw)*f+Math.cos(v.yaw)*l),dz=t*(Math.cos(v.yaw)*f-Math.sin(v.yaw)*l);
   const n=Math.ceil(Math.hypot(dx,dz)/.038);
   for(let i=0;i<n;i++){if(fits(s,v.x+dx/n,v.z))v.x+=dx/n;if(fits(s,v.x,v.z+dz/n))v.z+=dz/n;}
   v.room=floor(s,v.x,v.z)||v.room;
   return v;
 }
 function pick(s,v){
   const c=Math.cos(v.pitch),front={x:Math.sin(v.yaw)*c,y:Math.sin(v.pitch),z:Math.cos(v.yaw)*c};
   const from={x:v.x,y:eye,z:v.z},out=[];
   for(const q of fittings){
     if(!usable(s,q)||Math.hypot(q.x-v.x,q.z-v.z)>1.47||!visible(s,from,q))continue;
     const p={x:q.x-from.x,y:q.y-eye,z:q.z-from.z},d=p.x*front.x+p.y*front.y+p.z*front.z;
     const offset=p.x*p.x+p.y*p.y+p.z*p.z-d*d;
     if(d>.04&&offset<q.r*q.r)out.push({name:q.name,label:q.label,distance:d});
   }
   return out.sort((a,b)=>a.distance-b.distance)[0]||null;
 }
 const spawns=Object.freeze({tidegallery:Object.freeze({x:1.05,z:1.06,yaw:2.78,pitch:0}),
   tidecabinet:Object.freeze({x:5.22,z:.88,yaw:2.70,pitch:0})});
 const fresh=()=>({...spawns.tidegallery,room:"tidegallery"});
 function resume(s,r,saved){
   if(saved&&(saved.room===r||(saved.open===true&&saved.origin===r&&Object.hasOwn(spawns,saved.room)))
     &&[saved.x,saved.z,saved.yaw,saved.pitch].every(Number.isFinite)&&fits(s,saved.x,saved.z)){
       const physical=floor(s,saved.x,saved.z);
       const district=physical==="threshold"?(saved.x<4?"tidegallery":"tidecabinet"):physical;
       if(district===saved.room)return {x:saved.x,z:saved.z,yaw:saved.yaw,
         pitch:Math.max(-.94,Math.min(.94,saved.pitch)),lamp:saved.lamp!==false,room:physical};
   }
   return {...(spawns[r]||spawns.tidegallery),room:r};
 }
 const peg=(i,j)=>[6.63-j*.25,2.21-i*.25,-1.867];
 return {layout,floor,box,fixed,solids,passage,crossing,fits,visible,fittings,move,pick,fresh,resume,peg};
})(typeof module!=="undefined"&&module.exports?require("./TideCabinet.js"):TideCabinet);
if(typeof module!=="undefined"&&module.exports)module.exports=TideCabinetSpatial;
