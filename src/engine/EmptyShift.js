/* A bell shoe is held by the porter’s actual weight, not by the console setting. */
"use strict";
const EmptyShift=((AI)=>{
 const room="emptyshift",home="borrowedminute",side=s=>s<0?-1:1;
 const V=(x,z)=>({x,y:0,z}),origin=V(0,0),perch=V(0,3.67);
 const path={l:[V(-2.25,.68),V(-2.25,2.97)],r:[V(2.25,.68),V(2.25,2.97)]};
 const post=i=>V(i*2.25,1.91),shelf=i=>V(i*2.25,2.97),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const mix=(a,b,k)=>V(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k);
 const speed=2.29,life=8.75;
 const edition=seed=>((Number(seed)>>>0)&1)?-1:1;
 const linked=(a,b,open)=>a===room&&b===home||a===home&&b===room&&open;
 const enter=()=>new AI({position:perch,room,speed:1.97,hearingRadius:6.5,memorySeconds:1.45,
   perception:"sound-only",unseenPace:{creep:.42,delay:.82,ramp:.75}});
 const session=(seed,raw)=>({e:edition(seed),filed:raw?.filed===true,where:"home",p:origin,legs:[],watch:enter(),stride:0,
   selected:0,activeSide:0,echo:null,age:life,time:0,bell:0,pulses:0,step:0,alert:false,counts:0});
 const rail=i=>i<0?"l":"r";
 function move(s,dest){
   if(!["home","l","r"].includes(dest))return false;
   if(s.where===dest&&!s.legs.length)return false;
   // Always retreat along the occupied side before changing rails.
   const back=s.p.z>.70?V(side(s.p.x)*2.25,.68):null;
   const originRoute=dest==="home"?(back?[back,origin]:[origin]):
     (back&&rail(s.p.x)!==dest?[back,origin,...path[dest]]:
       s.p.z>.70?[path[dest][1]]:back?[back,...path[dest]]:s.p.z<.03?path[dest]:
       [origin,...path[dest]]);
   s.legs=[...originRoute];s.where=dest;return true;
 }
 const cover=s=>s.p.z<=1.04;
 const shoe=s=>[-1,1].find(i=>dist(s.watch.position,post(i))<.35)||0;
 const released=s=>shoe(s)===-s.e;
 function act(s,id){
   if(id==="left"||id==="right"){
     if(s.legs.length||s.where!=="home")return "";
     s.selected=id==="left"?-1:1;return "set";
   }
   if(id==="sound"){
     if(!s.selected||s.legs.length||s.where!=="home"||s.filed)return "";
     s.age=0;s.echo=origin;s.activeSide=s.selected;s.bell=.1;return "sound";
   }
   if(id==="take"){
     if(!s.filed&&!s.legs.length&&dist(s.p,shelf(s.e))<.28&&released(s)){
       s.filed=true;s.echo=null;return "filed";
     }
     return "";
   }
   return "";
 }
 function motion(s,dt){
   let d=dt*speed;
   while(s.legs.length&&d>1e-7){
     const go=s.legs[0],gap=dist(s.p,go);
     if(gap<=d){s.p=s.legs.shift();d-=gap;}
     else{s.p=mix(s.p,go,d/gap);d=0;}
   }
 }
 function allowed(p){
   return Math.abs(p.x)<2.94&&p.z>1.27&&p.z<4.08&&
     !(p.z>1.27&&p.z<3.41&&Math.abs(p.x)<.62);
 }
 function waypoint(from,to){
   if(from.z<3.43&&side(from.x)!==side(to.x))return V(from.x,3.64);
   if(to.z<3.47&&Math.abs(from.x)<.64||from.z>=3.43&&side(from.x)!==side(to.x))
     return V(side(to.x)*.85,3.65);
   return to;
 }
 function tick(s,seconds){
   const dt=Number.isFinite(seconds)?Math.min(.09,Math.max(0,seconds)):0;
   if(!dt)return "";
   s.time+=dt;const before=s.p;
   motion(s,dt);
   if(s.filed)return "";
   if(s.echo){
     s.age+=dt;
     if(s.age>=life)s.echo=null;
     else{
       const sideStep=V(s.activeSide*2.25,.68);
       s.echo=s.age<.90?mix(origin,sideStep,s.age/.90):mix(sideStep,post(s.activeSide),Math.min(1,(s.age-.90)/.72));
       s.bell-=dt;
       if(s.echo.z>1.47&&s.bell<=0){
         s.watch.hear({kind:"recordedStep",position:post(s.activeSide),loudness:1.66,room});s.bell=.24;s.pulses++;
       }
     }
   }
   if(!cover(s)&&dist(before,s.p)>.003){
     s.step+=dt;
     if(s.step>.17){
       s.step=0;s.watch.hear({kind:"actualStep",position:s.p,loudness:side(s.p.x)===s.e?.37:.90,room});
     }
   }else s.step=0;
   const old=s.watch.position,w=s.watch.update(dt,{waypoint,nextPosition:p=>allowed(p)?p:false});
   if(!s.watch.target){
     const via=waypoint(w.position,perch),d=dist(w.position,via),p=d?mix(w.position,via,Math.min(1,dt*.97/d)):via;
     if(allowed(p))s.watch.position=p;
   }
   s.stride+=dist(old,s.watch.position);
   s.alert=!cover(s)&&s.watch.target?.kind==="actualStep";
   if(!cover(s)&&dist(s.p,s.watch.position)<.53){
     s.p=origin;s.where="home";s.legs=[];s.watch=enter();s.echo=null;s.age=life;s.alert=false;s.bell=0;s.counts++;
     return "caught";
   }
   return "";
 }
 return {room,home,origin,post,shelf,linked,session,move,act,tick,released,shoe,cover};
})(typeof module!=="undefined"&&module.exports?require("./EntityAI"):EntityAI);
if(typeof module!=="undefined"&&module.exports)module.exports=EmptyShift;
