/* Footprint used to lay out permanent masonry and movable receiving deck.
 * During rotation the open throat is unreachable; there is no invisible floor. */
"use strict";
const ReceivingTurntableSpace=(T=>{
 const gallery=Object.freeze({x0:-1.68,x1:1.68,z0:-4.60,z1:-2.31});
 const throat=Object.freeze({x0:-.46,x1:.46,z0:-2.369,z1:-.62});
 const hub=.82,halfDeck=.48,overlap=.022,lim=2.02,outer=3.32;
 const spot=(id,n,x,y,z,label,ap=.076)=>Object.freeze({id,n,x,y,z,label,ap});
 const left=spot("turn",-1,-1.05,1.05,-2.86,"Turn the left capstan");
 const right=spot("turn",1,1.05,1.05,-2.86,"Turn the right capstan");
 const back=spot("back",null,-1.10,1.19,-4.565,"Return through the stock room door",.099);
 const catchAt=spot("catch",null,1.07,.99,-3.64,"Use the catch");
 const shoes=Object.freeze([-.42,0,.42].map((x,i)=>spot("shoe",i,x,.96,-4.27,"Take the "+T.rims[i]+"-shaped shoe",.09)));
 const fixtures=Object.freeze([
   {x0:-1.22,x1:-.89,z0:-3.04,z1:-2.70,h:.97},
   {x0:.89,x1:1.22,z0:-3.04,z1:-2.70,h:.97},
   {x0:.90,x1:1.25,z0:-3.80,z1:-3.50,h:.92},
   {x0:-.68,x1:.67,z0:-4.54,z1:-4.30,h:.92},
   {x0:1.149,x1:1.382,z0:-2.725,z1:-2.660,h:2.60}
 ].map(Object.freeze));
 const circle=Array.from({length:12},(_,i)=>[.153*Math.cos(i*Math.PI/6),.153*Math.sin(i*Math.PI/6)]);
 const inBox=(b,x,z)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1;
 function rotate(angle,x,z){
   const sin=Math.sin(angle),cos=Math.cos(angle);
   return [cos*x+sin*z,-sin*x+cos*z];
 }
 const coords=(angle,x,z)=>rotate(-angle,x,z);
 function sector(e,x,z){
   const [u,d]=coords(T.stops[e.trueStop],x,z);
   return Math.abs(u)<.75&&d>=lim-.014&&d<=outer;
 }
 const open=s=>s.docked&&s.chock&&!s.resume;
 function floor(e,s,x,z){
   if(!Number.isFinite(x+z))return false;
   // The alcove floor does not vanish; only a walkable path can reach it.
   if(inBox(gallery,x,z)||sector(e,x,z))return true;
   if(!open(s))return false;
   if(inBox(throat,x,z)||Math.hypot(x,z)<=hub)return true;
   const [u,d]=coords(T.stops[s.stop],x,z);
   return Math.abs(u)<halfDeck&&d>=hub-.18&&d<=lim+overlap;
 }
 const benchBlock=(e,x,z)=>{const [u,d]=coords(T.stops[e.trueStop],x,z);return Math.abs(u)<=.57&&d>=outer-.249&&d<=outer;};
 const solid=(e,s,x,z)=>floor(e,s,x,z)&&!fixtures.some(b=>inBox(b,x,z))&&!benchBlock(e,x,z);
 const stand=(e,s,x,z)=>circle.every(([u,v])=>solid(e,s,x+u,z+v));
 function zone(e,x,z){
   return inBox(gallery,x,z)?T.service:sector(e,x,z)?T.alcove:T.cradle;
 }
 function sweep(v){
   // Stationary operators stay south of the pivot at an actual crank.
   return v&&inBox(gallery,v.x,v.z)&&Math.hypot(v.x,v.z)>T.radius+T.margin;
 }
 function advance(e,s,v,dx,dz){
   if(!Number.isFinite(dx+dz))return;
   const scale=Math.min(1,.32/(Math.hypot(dx,dz)||1))/10;
   for(let i=0;i<10;i++){
     for(const axis of ["x","z"]){
       const x=v.x+(axis==="x"?dx*scale:0),z=v.z+(axis==="z"?dz*scale:0);
       if(!stand(e,s,x,z))continue;
       const r=zone(e,x,z);
       if(r!==s.room&&!T.linked(e,s,s.room,r))continue;
       v.x=x;v.z=z;s.room=r;
     }
   }
 }
 function start(e,s){
   const a=T.stops[e.trueStop];
   const [x,z]=s.room===T.alcove?rotate(a,0,2.73):[0,-3.86];
   const v={x,z,room:s.room===T.alcove?T.alcove:T.service,eyeY:1.58,yaw:s.room===T.alcove?a:0,pitch:0,lamp:true};
   s.room=v.room;return v;
 }
 const note=e=>{const [x,z]=rotate(T.stops[e.trueStop],0,3.13);return spot("note",null,x,.95,z,"Take the Receiving record",.095);};
 function nearEnough(v,p){
   const dx=p.x-v.x,dy=p.y-v.eyeY,dz=p.z-v.z,steps=Math.ceil(Math.hypot(dx,dy,dz)/.032);
   for(let i=1;i<steps;i++){const t=i/steps,x=v.x+t*dx,z=v.z+t*dz;
    if(fixtures.some(b=>v.eyeY+t*dy<=b.h&&inBox(b,x,z)))return false;
   }
   return true;
 }
 function pick(e,s,v){
   if(s.resume)return null;
   const list=s.room===T.service?[left,right,catchAt,back,...(s.docked?[]:shoes)]:s.room===T.alcove&&!s.proof?[note(e)]:[];
   const f=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
   return list.flatMap(o=>{
    const r=[o.x-v.x,o.y-v.eyeY,o.z-v.z],d=r.reduce((n,u,i)=>n+u*f[i],0);
    const dist=Math.hypot(...r.map((n,i)=>n-d*f[i]));
    return d>=.12&&d<=1.49&&dist<=o.ap+.014*d&&nearEnough(v,o)?[{o,score:dist/d+.005*d}]:[];
   }).sort((a,b)=>a.score-b.score)[0]?.o??null;
 }
 return Object.freeze({gallery,throat,hub,halfDeck,lim,outer,rotate,coords,sector,floor,stand,zone,sweep,advance,
   fixtures,left,right,catchAt,back,shoes,note,start,pick});
})(typeof module==="object"&&module.exports?require("./ReceivingTurntable"):ReceivingTurntable);
if(typeof module==="object"&&module.exports)module.exports=ReceivingTurntableSpace;
