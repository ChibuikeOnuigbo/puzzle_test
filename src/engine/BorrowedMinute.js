/* The relay hears a real, continuous overlap. UI, frame rate and saves can't fake a hold. */
"use strict";
const BorrowedMinute=(()=>{
 const room="borrowedminute",home="undershelf",limit=12,hold=.60,speed=2.65,eps=1e-7;
 const links={desk:["leftbend","rightbend"],leftbend:["desk","left","foil"],rightbend:["desk","right"],
   foil:["leftbend","left"],left:["foil","leftbend","head"],right:["rightbend","head"],
   head:["left","right","pocket"],pocket:["head"]};
 const marks={desk:[0,0],leftbend:[-2.25,0],rightbend:[2.25,0],foil:[-2.85,1.22],
   left:[-2.25,2.50],right:[2.25,2.50],head:[0,3.25],pocket:[0,3.97]};
 const node=id=>{const [x,z]=marks[id];return {x,z};};
 const range=(id,r=.23)=>({...node(id),r});
 const edition=seed=>(Number(seed)>>>0)%2===0?{echo:"left",live:"right"}:{echo:"right",live:"left"};
 const restore=raw=>{const filed=raw?.filed===true;return {foil:filed||raw?.foil===true,filed};};
 const linked=(a,b,enabled)=>a===room&&b===home||a===home&&b===room&&enabled;
 const session=(seed,raw)=>({e:edition(seed),saved:restore(raw),at:"desk",p:node("desk"),legs:[],phase:"idle",
   time:0,trace:[],ghost:null,echoDown:false,liveDown:false,streak:0,open:restore(raw).filed,cursor:0});
 function route(a,b,open){
   if(!Object.hasOwn(links,a)||!Object.hasOwn(links,b)||b==="pocket"&&!open)return null;
   const todo=[[a,[]]],seen=new Set([a]);
   for(let k=0;k<todo.length;k++){
     const [from,path]=todo[k];if(from===b)return path;
     for(const id of links[from])if((id!=="pocket"||open)&&!seen.has(id)){seen.add(id);todo.push([id,[...path,id]]);}
   }
   return null;
 }
 function go(s,dest){
   const first=s.legs.length?s.legs[0]:null;
   const next=route(first||s.at,dest,s.open);
   if(!next)return false;
   s.legs=first?[first,...next]:next;return true;
 }
 const lerp=(a,b,f)=>({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const pressed=(p,plate)=>!!p&&dist(p,plate)<=plate.r+eps;
 function part(a,b,p){
   const x=a.x-p.x,z=a.z-p.z,dx=b.x-a.x,dz=b.z-a.z;
   const d=dx*dx+dz*dz,k=x*x+z*z-p.r*p.r;
   if(d<1e-12)return k<=eps?[0,1]:null;
   const h=x*dx+z*dz,m=h*h-d*k;
   if(m<=0)return null;
   const enter=Math.max(0,(-h-Math.sqrt(m))/d),leave=Math.min(1,(-h+Math.sqrt(m))/d);
   return enter<leave?[enter,leave]:null;
 }
 function add(s){
   const t=s.time,p={...s.p,t},points=s.trace,a=points.at(-2),b=points.at(-1);
   if(b&&t-b.t<=eps)return;
   if(a&&b){
     const q=lerp(a,p,(b.t-a.t)/(p.t-a.t));
     if(dist(q,b)<1e-6){points[points.length-1]=p;return;}
   }
   points.push(p);
 }
 function fullSample(trace,t,cursor){
   while(cursor<trace.length-2&&t>=trace[cursor+1].t-eps)cursor++;
   const a=trace[cursor],b=trace[cursor+1];
   return {cursor,p:lerp(a,b,Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))))};
 }
 function validTrace(s){
   let carried=0;
   for(let i=1;i<s.trace.length;i++){
     const a=s.trace[i-1],b=s.trace[i],f=part(a,b,range(s.e.echo));
     if(!f){carried=0;continue;}
     if(f[0]>eps)carried=0;
     carried+=(f[1]-f[0])*(b.t-a.t);
     if(carried>=hold+.30-eps)return true;
     if(f[1]<1-eps)carried=0;
   }
   return false;
 }
 function calm(s,phase="ready"){
   s.phase=phase;s.time=0;s.ghost=null;s.cursor=0;s.streak=0;s.echoDown=false;
 }
 function action(s,id){
   const still=s.legs.length===0;
   if(id==="takefoil"&&still&&s.at==="foil"&&!s.saved.foil){s.saved.foil=true;return "foil";}
   if(id==="record"&&still&&s.at==="desk"&&s.saved.foil&&!s.open&&s.phase!=="recording"&&s.phase!=="playing"){
     calm(s,"recording");s.trace=[{...s.p,t:0}];return "recording";
   }
   if(id==="seal"&&s.phase==="recording"&&still&&(s.at===s.e.echo||s.at==="desk"))return seal(s);
   if(id==="play"&&s.phase==="ready"&&still&&s.at==="desk"&&!s.open){
     calm(s,"playing");s.ghost={...s.trace[0]};return "playing";
   }
   if(id==="reset"&&still&&s.at==="desk"&&s.phase==="recording"){calm(s,"idle");s.trace=[];return "cancel";}
   if(id==="reset"&&still&&s.at==="desk"&&s.phase==="playing"){
     calm(s);return "reset";
   }
   if(id==="witness"&&s.open&&still&&s.at==="pocket"&&!s.saved.filed){
     s.saved.filed=true;s.ghost=null;return "witness";
   }
   return "";
 }
 function seal(s){
   const ok=s.trace.length>1&&validTrace(s);
   calm(s,ok?"ready":"idle");
   if(!ok)s.trace=[];
   return ok?"sealed":"empty";
 }
 function tick(s,inSeconds,target=null){
   let dt=Number.isFinite(inSeconds)?Math.min(.10,Math.max(0,inSeconds)):0,result="";
   const direct=target&&Number.isFinite(target.x)&&Number.isFinite(target.z),total=dt,origin=s.p;
   while(dt>eps){
     const next=direct?null:s.legs[0],goal=next?node(next):s.p,d=dist(s.p,goal);
     if(next&&d<=eps){s.p=goal;s.at=s.legs.shift();continue;}
     let step=Math.min(dt,next?d/speed:dt);
     if(s.phase==="recording")step=Math.min(step,limit-s.time);
     if(s.phase==="playing"){
       const info=fullSample(s.trace,s.time,s.cursor);s.cursor=info.cursor;s.ghost=info.p;
       step=Math.min(step,s.trace[s.cursor+1].t-s.time);
     }
     if(step<=eps){
       if(s.phase==="recording"){result=seal(s);continue;}
       if(s.phase==="playing"){calm(s);result="again";continue;}
       break;
     }
     const before=s.p;
     s.p=direct?lerp(origin,target,Math.min(1,(total-dt+step)/total)):
       next?lerp(before,goal,Math.min(1,step*speed/d)):before;
     if(next&&dist(s.p,goal)<eps){s.p=goal;s.at=s.legs.shift();}
     if(s.phase==="recording"){
       s.time+=step;add(s);
       if(s.time>=limit-eps)result=seal(s);
     }else if(s.phase==="playing"){
       const g=s.ghost;s.time+=step;
       const info=fullSample(s.trace,s.time,s.cursor);s.cursor=info.cursor;s.ghost=info.p;
       const left=part(g,s.ghost,range(s.e.echo)),right=part(before,s.p,range(s.e.live));
       s.echoDown=pressed(s.ghost,range(s.e.echo));
       if(left&&right){
         const a=Math.max(left[0],right[0]),b=Math.min(left[1],right[1]);
         if(a>eps||b<a)s.streak=0;
         if(b>=a)s.streak+=(b-a)*step;
         if(s.streak>=hold-eps){const final=s.ghost;s.open=true;calm(s,"opened");s.ghost=final;result="open";}
         else if(b<1-eps)s.streak=0;
       }else s.streak=0;
       if(!s.open&&s.time>=s.trace.at(-1).t-eps){calm(s);result="again";}
     }
     dt-=step;
   }
   s.liveDown=pressed(s.p,range(s.e.live));
   return result;
 }
 return {room,home,limit,hold,speed,links,marks,node,range,edition,restore,linked,session,go,route,action,tick,part};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BorrowedMinute;
