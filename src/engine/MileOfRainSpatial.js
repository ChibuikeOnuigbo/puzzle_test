/* One courtyard: the same water state builds the floor, edges and ray contacts. */
"use strict";
const MileOfRainSpatial=(()=>{
 const R=.19, tau=Math.PI*2;
 const fit=(room,x0,x1,z0,z1,when="")=>Object.freeze({room,x0,x1,z0,z1,when});
 const layout=Object.freeze([
   fit("gallery",-1.25,1.25,-1.55,1.23),
   fit("west",-3.78,-1.19,-.72,.72),fit("east",1.19,3.78,-.72,.72),
   fit("gutter",-.57,.57,1.18,2.87),fit("workshop",-.69,.69,-4.05,-1.49),
   fit("workshop",-1.29,1.27,-4.05,-2.59),
   fit("basin",-1.37,1.37,3.48,6.24),
   fit("west",-3.75,-2.47,.64,4.84,"west"),fit("west",-2.59,-1.29,3.53,4.81,"west"),
   fit("east",2.47,3.75,.64,4.84,"east"),fit("east",1.29,2.59,3.53,4.81,"east"),
   fit("workshop",-5.28,-1.20,-4.04,-2.73,"dry"),
   fit("workshop",-5.28,-4.01,-2.85,5.97,"dry"),
   fit("workshop",-4.19,-1.29,4.90,6.05,"dry")
 ]);
 const panels=Object.freeze({
   "back-to-bells":{room:"gallery",axis:"z",location:-1.49,min:-.47,max:.47},
   "rain-record":{room:"basin",axis:"z",location:6.17,min:-.48,max:.48,when:"used"},
 });
 const spawn=Object.freeze({gallery:{x:0,z:0,yaw:Math.PI/2},west:{x:-2.41,z:0,yaw:1.5*Math.PI},
   east:{x:2.41,z:0,yaw:Math.PI/2},basin:{x:0,z:4.15,yaw:0},gutter:{x:0,z:2.34,yaw:Math.PI},
   workshop:{x:0,z:-3.25,yaw:0}});
 const fresh=()=>({x:0,z:0,yaw:0,pitch:0,room:"gallery"});
 const branch=s=>s.gate==="held"?s.branch:s.gate==="drained"&&s.crossed?"dry":null;
 const present=(s,b)=>!b.when||(b.when==="used"?s.crossed===true:b.when===branch(s));
 function floor(s,x,z){return layout.find(b=>present(s,b)&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room??null;}
 function safe(s,x,z){
   if(!floor(s,x,z))return false;
   for(let i=0;i<12;i++){const a=i*tau/12;if(!floor(s,x+Math.cos(a)*R,z+Math.sin(a)*R))return false;}
   return true;
 }
 function move(s,v,input,seconds){
   if(input.paused||!Number.isFinite(seconds)||seconds<=0)return v;
   const dt=Math.min(.1,seconds);v.yaw=((v.yaw+(Number(input.turn)||0))%tau+tau)%tau;
   v.pitch=Math.max(-.81,Math.min(.81,v.pitch+(Number(input.pitch)||0)));
   const f=Number(input.forward)||0,r=Number(input.strafe)||0;
   const speed=input.sprint&&f>0?3.15:2.15,d=dt*speed/Math.max(1,Math.hypot(f,r));
   const x=(Math.sin(v.yaw)*f+Math.cos(v.yaw)*r)*d,z=(Math.cos(v.yaw)*f-Math.sin(v.yaw)*r)*d;
   const steps=Math.max(1,Math.ceil(Math.hypot(x,z)/.052));
   for(let i=0;i<steps;i++){
     if(safe(s,v.x+x/steps,v.z))v.x+=x/steps;
     if(safe(s,v.x,v.z+z/steps))v.z+=z/steps;
   }
   v.room=floor(s,v.x,v.z)||v.room;return v;
 }
 function pick(s,v){
   const k=Math.cos(v.pitch);
   if(k<.72)return null;
   const a=Math.sin(v.yaw)*k,b=Math.cos(v.yaw)*k;
   for(let i=1;i<=106;i++){
     const d=.023*i,x=v.x+d*a,z=v.z+d*b,room=floor(s,x,z);
     if(!room)return null;
     for(const [name,p] of Object.entries(panels)){
       if(p.room===room&&present(s,p)&&Math.abs(p.location-z)<.017&&x>=p.min&&x<=p.max)return {
         name,room,distance:d,label:name==="rain-record"?"Enter the washed record shed":"Return to the bell rooms"
       };
     }
   }
   return null;
 }
 function signature(s){return [branch(s),Number(s.crossed===true),Number(s.gate==="surged")].join(":");}
 return {layout,panels,spawn,fresh,present,floor,safe,move,pick,signature,branch};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MileOfRainSpatial;
