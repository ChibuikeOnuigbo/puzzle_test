/* Optional scenery only: once detached, each drop belongs to the room. */
"use strict";
const UsherDrops=(()=>{
 const gravity=9.7,floor=.018,interval=.27,linger=2.65;
 const valid=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
 const fresh=()=>({cycle:0,serial:0,last:null,air:[],ground:[]});
 const finite=(v,limit)=>Math.max(-limit,Math.min(limit,v));
 const position=(d,t)=>({x:d.x+d.vx*t,y:Math.max(floor,d.y-gravity*t*t/2),z:d.z+d.vz*t});
 function one(state,d,dt,clear,closed){
   if(closed===d.room)return false;
   const till=Math.sqrt(2*(d.y-floor)/gravity),age=Math.min(till,d.age+dt),now=position(d,age);
   if(!clear(position(d,d.age),now))return false;
   if(age<till){d.age=age;return true;}
   state.ground.push({...now,y:floor,room:d.room,age:Math.max(0,d.age+dt-till),serial:d.serial});
   return false;
 }
 function step(s,dt,a,closed=null,clear=()=>true){
   if(!Number.isFinite(dt)||dt<=0)return;
   dt=Math.min(.10,dt);
   s.ground=s.ground.filter(g=>g.room!==closed&&(g.age+=dt)<linger);
   s.air=s.air.filter(d=>one(s,d,dt,clear,closed));
   if(!valid(a?.position)||!Number.isFinite(a.facing)||typeof a.room!=="string"||closed===a.room){
     s.cycle=0;s.last=null;return;
   }
   const x=a.position.x,z=a.position.z,dir=a.facing;
   s.cycle+=dt;
   if(s.cycle>=interval){
     s.cycle-=interval;
     const dx=s.last?finite((x-s.last.x)/dt,.78):0,dz=s.last?finite((z-s.last.z)/dt,.78):0;
     const serial=++s.serial,sw=serial%2?1:-1;
     const y=Number.isFinite(a.mouthY)?Math.max(.20,Math.min(3,a.mouthY)):1.205+.008*Math.sin(a.phase*6.28319||0);
     const offset=Number.isFinite(a.mouthOffset)?Math.max(0,Math.min(.60,a.mouthOffset)):.058;
     const d={x:x+Math.sin(dir)*offset-dx*s.cycle,z:z+Math.cos(dir)*offset-dz*s.cycle,y,room:a.room,
       vx:dx*.52+sw*.048,vz:dz*.52+Math.cos(dir)*.025,age:0,serial};
     if(one(s,d,s.cycle,clear,closed))s.air.push(d);
   }
   s.last={x,z};
   if(s.ground.length>6)s.ground.splice(0,s.ground.length-6);
 }
 function view(s,quality){
   const high=quality==="high",mid=quality==="medium",cap=high?4:mid?2:1;
   return {
     air:s.air.slice(-cap).map(d=>({...position(d,d.age),serial:d.serial,room:d.room,fall:d.age,radius:high?.0105:.0085,
       height:.023+(high?.096:.057)*d.age,color:[.36-d.age*.25,.075,.058]})),
     ground:s.ground.slice(-cap).map(d=>{
       const k=Math.max(0,1-d.age/linger);
       return {...d,fade:k,radius:.018+d.age*.011,color:[.10+.09*k,.061,.058]};
     }),
   };
 }
 return {fresh,step,view};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UsherDrops;
