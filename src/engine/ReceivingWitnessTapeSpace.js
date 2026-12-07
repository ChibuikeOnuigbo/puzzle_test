/* Native room registry for the Witness Tape. The same coordinates will draw
 * the masonry and props; furniture remains solid independently of rendering. */
"use strict";
const ReceivingWitnessTapeSpace=(()=>{
 const corridor="tapevestibule",booth="tapesurvey",box=(x0,x1,z0,z1)=>Object.freeze({x0,x1,z0,z1});
 const rooms=Object.freeze({[corridor]:box(-2.37,2.37,-3.22,-.34),[booth]:box(-2.37,2.37,-.092,4.35)});
 const jamb=box(-1.87,-.53,-.34,-.092),console=box(-1.65,1.85,2.66,3.62),mount=box(.41,1.66,-2.84,-2.43);
 const blocks=Object.freeze([{box:console,top:1.46},{box:mount,top:1.69}].map(Object.freeze));
 const circ=Array.from({length:10},(_,i)=>[.157*Math.cos(i*Math.PI*2/10),.157*Math.sin(i*Math.PI*2/10)]);
 const feet=(b,x,z)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1;
 const room=(x,z)=>feet(rooms[corridor],x,z)?corridor:feet(rooms[booth],x,z)?booth:null;
 const floor=(x,z)=>!!room(x,z)||feet(jamb,x,z);
 const walk=(x,z)=>Number.isFinite(x+z)&&circ.every(([a,b])=>floor(x+a,z+b)&&!blocks.some(d=>feet(d.box,x+a,z+b)));
 const point=(id,slot,x,y,z,label,aim=.064)=>Object.freeze({id,slot,x,y,z,label,aim});
 const deck=Object.freeze([-.80,.94].map((x,i)=>Object.freeze({
    tube:Object.freeze({x,y:1.76,z:2.98,w:1.207,h:.72}),
    rewind:point("rewind",i,x-.46,1.55,2.681,"Wind the reel back"),
    advance:point("advance",i,x-.20,1.55,2.674,"Wind the reel forward"),
    sync:point("sync",i,x+.10,1.54,2.689,"Align at the shared chime"),
    mark:point("mark",i,x+.36,1.55,2.682,"Clip this door frame"),
    select:point("select",i,x-.66,1.55,2.665,"Switch camera")
 })));
 const read=point("file",null,.071,1.317,2.642,"Compare the clipped frames",.075);
 const plate=point("plate",null,.731,1.43,-2.415,"Seat the jaw impression",.082),
   take=point("take",null,1.219,1.42,-2.410,"Take the original change order",.091),
   back=point("back",null,-1.20,1.16,-3.212,"Return to the Receiving alcove",.114);
 const debris=point("debris",null,1.30,.055,-1.12,"Nudge the discarded reel",.145);
 const debrisMoved=point("debris",null,debris.x-.27,debris.y,debris.z+.028,"Inspect the broken tape",debris.aim);
 const start=id=>id===booth?{x:-1.06,z:1.17,yaw:.18,pitch:0,eyeY:1.57,room:booth,lamp:true}:
       {x:-.96,z:-2.105,yaw:.14,pitch:0,eyeY:1.57,room:corridor,lamp:true};
 const finite=x=>Number.isFinite(x)?x:0;
 function move(v,input,seconds){
   const dt=Math.max(0,Math.min(.10,finite(seconds)));
   v.yaw=(v.yaw+finite(input.turn))%(Math.PI*2);
   v.pitch=Math.max(-1.30,Math.min(.98,v.pitch+finite(input.pitch)));
   const u=Math.max(-1,Math.min(1,finite(input.forward))),w=Math.max(-1,Math.min(1,finite(input.strafe))),
     speed=dt*(input.sprint?3.18:2.25)/9/Math.max(1,Math.hypot(u,w));
   const dx=(Math.sin(v.yaw)*u+Math.cos(v.yaw)*w)*speed,dz=(Math.cos(v.yaw)*u-Math.sin(v.yaw)*w)*speed;
   for(let i=0;i<9;i++){if(walk(v.x+dx,v.z))v.x+=dx;if(walk(v.x,v.z+dz))v.z+=dz;}
   v.room=room(v.x,v.z)||v.room;v.area=v.room;
 }
 function clear(v,p){
   const dx=p.x-v.x,dy=p.y-v.eyeY,dz=p.z-v.z,n=Math.ceil(Math.hypot(dx,dy,dz)/.032);
   for(let i=1;i<n;i++){const k=i/n,x=v.x+k*dx,z=v.z+k*dz;
    if(!floor(x,z)||blocks.some(b=>v.eyeY+k*dy<=b.top&&feet(b.box,x,z)))return false;}
   return true;
 }
 function picks(v,st,reelMoved){
   if(v.room===corridor)return [plate,back,reelMoved?debrisMoved:debris,...(st.filed&&!st.recovered?[take]:[])];
   if(v.room!==booth||st.filed)return [];
   return [read,...deck.flatMap(({tube,...control})=>Object.values(control))];
 }
 function pick(v,st,reelMoved=false){
   const p=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
   return picks(v,st,reelMoved).flatMap(o=>{
     const d=[o.x-v.x,o.y-v.eyeY,o.z-v.z],along=d.reduce((n,x,i)=>n+x*p[i],0),offset=Math.hypot(...d.map((x,i)=>x-p[i]*along));
     return along>=.12&&along<=(o.id==="debris"?1.89:1.58)&&offset<=o.aim+.011*along&&clear(v,o)?[{o,score:offset/along+.005*along}]:[];
   }).sort((a,b)=>a.score-b.score)[0]?.o||null;
 }
 return Object.freeze({corridor,booth,rooms,jamb,console,mount,deck,read,plate,take,back,debris,debrisMoved,start,floor,walk,move,pick});
})();
if(typeof module==="object"&&module.exports)module.exports=ReceivingWitnessTapeSpace;
