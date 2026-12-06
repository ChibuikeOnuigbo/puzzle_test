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
 // These recess faces are mounted beside the passage, not laid across
 // the route. The bounds serve the mesh, contact and the exact pick ray.
 const dock=(room,axis,location,min,max,lo,hi,front)=>Object.freeze({room,axis,location,min,max,lo,hi,front});
 const fittings=Object.freeze({
   bench:dock("workshop","x",1.14,-3.88,-3.10,.85,1.93,-1),
   canopy:dock("workshop","z",-3.97,-1.20,-.44,.88,2.05,1),
   crest:dock("gutter","z",2.77,-.43,.43,.86,1.96,-1),
   westTread:dock("west","x",-3.67,-.58,-.08,1.00,1.75,1),
   eastTread:dock("east","x",3.67,-.58,-.08,1.00,1.75,-1),
   westValve:dock("gallery","z",1.145,-1.13,-.61,.95,1.91,-1),
   eastValve:dock("gallery","z",1.145,.61,1.13,.95,1.61,-1),
 });
 const mount=(part,lo,hi,id,label,ready=()=>true,value)=>Object.freeze({part,lo,hi,id,label,ready,value});
 const actions=Object.freeze([
   mount("bench",1.00,1.42,"scoop","Take the copper scoop",s=>!s.scoop),
   mount("bench",1.49,1.86,"fit","Seat the cracked float in the scoop",s=>s.scoop&&s.float&&!s.fitted),
   mount("canopy",1.50,1.90,"cover","Take cover beneath the apron",s=>s.rebound&&!s.covered),
   mount("canopy",.96,1.43,"drain","Open the fixed drain",s=>s.gate!=="stilled"),
   mount("crest",.94,1.36,"float","Take the cracked float",s=>!s.float),
   mount("crest",1.44,1.91,"crest","Check the spray at the sheltered crest",s=>!s.crest),
   mount("westTread",1.12,1.65,"drop","Check the west tread",s=>!s.drop),
   mount("eastTread",1.12,1.65,"drop","Check the east tread",s=>!s.drop),
   mount("westValve",1.58,1.86,"height","Set the next float notch",s=>s.fitted&&s.gate==="stilled",s=>s.height%3+1),
   mount("westValve",1.00,1.48,"route","Pour toward the western tread",s=>s.fitted&&s.gate==="stilled",s=>({side:"west",height:s.height})),
   mount("eastValve",1.00,1.48,"route","Pour toward the eastern tread",s=>s.fitted&&s.gate==="stilled",s=>({side:"east",height:s.height}))
 ]);
 const thickness=.078;
 function fixtureBounds(p){
   const back=p.location-p.front*thickness,min=Math.min(back,p.location),max=Math.max(back,p.location);
   return p.axis==="x"?{x0:min,x1:max,z0:p.min,z1:p.max}:{x0:p.min,x1:p.max,z0:min,z1:max};
 }
 const fixtureVolumes=Object.entries(fittings).map(([id,p])=>({id,...fixtureBounds(p),lo:p.lo,hi:p.hi}));
 function obscured(v,eye,dx,dy,dz,hit){
   return fixtureVolumes.some(q=>{
     if(q.id===hit.fixture)return false;
     let near=.012,far=hit.distance-.005;
     for(const [origin,delta,lo,hi] of [[v.x,dx,q.x0,q.x1],[eye,dy,q.lo,q.hi],[v.z,dz,q.z0,q.z1]]){
       if(Math.abs(delta)<1e-8){if(origin<lo||origin>hi)return false;continue;}
       const a=(lo-origin)/delta,b=(hi-origin)/delta;
       near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
       if(near>=far)return false;
     }
     return true;
   });
 }
 function fixtureContact(x,z){
   return fixtureVolumes.some(p=>{
     const a=Math.max(p.x0,Math.min(p.x1,x)),b=Math.max(p.z0,Math.min(p.z1,z));
     return Math.hypot(x-a,z-b)<R;
   });
 }
 const spawn=Object.freeze({gallery:{x:0,z:0,yaw:Math.PI/2},west:{x:-2.41,z:0,yaw:1.5*Math.PI},
   east:{x:2.41,z:0,yaw:Math.PI/2},basin:{x:0,z:4.15,yaw:0},gutter:{x:0,z:2.34,yaw:Math.PI},
   workshop:{x:0,z:-3.25,yaw:0}});
 const fresh=()=>({x:0,z:0,yaw:0,pitch:0,room:"gallery"});
 const branch=s=>s.gate==="held"?s.branch:s.gate==="drained"&&s.crossed?"dry":null;
 const present=(s,b)=>!b.when||(b.when==="used"?s.crossed===true:b.when===branch(s));
 function floor(s,x,z){return layout.find(b=>present(s,b)&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room??null;}
 function safe(s,x,z){
   if(!floor(s,x,z)||fixtureContact(x,z))return false;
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
   if(k<.65)return null;
   const eye=Number.isFinite(v.eyeY)?v.eyeY:1.57,dx=Math.sin(v.yaw)*k,dz=Math.cos(v.yaw)*k,dy=Math.sin(v.pitch);
   const all=[...actions.map(a=>({a,p:fittings[a.part]})),...Object.entries(panels).map(([name,p])=>({name,p}))];
   const approaches=[];
   for(const {a,name,p} of all){
     if(!present(s,p))continue;
     const dir=p.axis==="x"?dx:dz,start=p.axis==="x"?v.x:v.z;
     if(!dir||(a&&p.front*dir>=0))continue;
     const d=(p.location-start)/dir;
     if(d<.07||d>(a?1.52:2.43))continue;
     const off=p.axis==="x"?v.z+dz*d:v.x+dx*d,y=eye+dy*d;
     if(off<p.min||off>p.max||y<(a?a.lo:.71)||y>(a?a.hi:1.67))continue;
     if(a&&(!a.ready(s)||floor(s,v.x,v.z)!==p.room))continue;
     if(a)approaches.push({name:a.id,fixture:a.part,room:p.room,distance:d,label:a.label,value:a.value?.(s)});
     else approaches.push({name,room:p.room,distance:d,label:name==="rain-record"?"Enter the washed record shed":"Return to the bell rooms"});
   }
   approaches.sort((a,b)=>a.distance-b.distance);
   for(const hit of approaches){
     if(obscured(v,eye,dx,dy,dz,hit))continue;
     const n=Math.ceil(hit.distance/.021);
     let clear=true;
     for(let i=1;i<n;i++){
       const t=hit.distance*i/n,x=v.x+t*dx,z=v.z+t*dz;
       if(!floor(s,x,z)){clear=false;break;}
     }
     if(clear)return hit;
   }
   return null;
 }
 // Visible evidence logs itself after a short steady look. Holding a
 // movement key, looking away or opening Help cannot supply evidence.
 function observe(s,v,focus,seconds){
   const open=v.room==="gutter"&&!s.crest||
      (v.room==="west"||v.room==="east")&&!s.drop;
   const hit=open&&v.room===s.room&&Number.isFinite(seconds)&&seconds>0?pick(s,v):null;
   const name=hit?.name;
   if(name!=="crest"&&name!=="drop"){focus.name=null;focus.seconds=0;return null;}
   if(focus.name!==name){focus.name=name;focus.seconds=0;}
   focus.seconds+=Math.min(seconds,.085);
   if(focus.seconds<.23)return null;
   focus.name=null;focus.seconds=0;return name;
 }
 function signature(s){return [branch(s),Number(s.crossed===true),Number(s.gate==="surged"),s.height,
    ...["scoop","float","fitted","covered"].map(k=>Number(s[k]===true)),s.edition?.mound,s.edition?.cross,s.edition?.high].join(":");}
 return {layout,panels,fittings,actions,fixtureBounds,spawn,fresh,present,floor,safe,move,pick,observe,signature,branch};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MileOfRainSpatial;
