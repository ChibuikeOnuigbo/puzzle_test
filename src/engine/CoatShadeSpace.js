/* Solid walkable footprint and the real plane of the cloth on the rail. */
"use strict";
const CoatShadeSpace=(M=>{
 const height=2.92,eye=1.57,radius=.165,scale=.327,railY=2.41,railZ=2.075,tau=2*Math.PI;
 const freeze=v=>Object.freeze(v.map(Object.freeze));
 const floors=freeze([{x0:-3,x1:3,z0:-2.65,z1:2.92},{x0:-.77,x1:.77,z0:-3.68,z1:-2.65}]);
 const wall=(x0,x1,z0,z1)=>({x0,x1,z0,z1,h:height});
 const walls=freeze([wall(-3,-3,-2.65,2.92),wall(3,3,-2.65,2.92),wall(-3,3,2.92,2.92),
  wall(-3,-.77,-2.65,-2.65),wall(.77,3,-2.65,-2.65),wall(-.77,-.77,-3.68,-2.65),
  wall(.77,.77,-3.68,-2.65),wall(-.77,.77,-3.68,-3.68)]);
 const boxes=freeze([
   {id:"housing",x0:-1.66,x1:1.66,z0:2.25,z1:2.89,h:2.49},
   {id:"witness drawer",x0:1.83,x1:2.85,z0:1.75,z1:2.72,h:1.07},
   {id:"wooden baffle",x0:-2.87,x1:-2.15,z0:.63,z1:1.85,h:1.84}
 ]);
 const solids=Object.freeze([...walls,...boxes]),clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const fits=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&floors.some(v=>x>=v.x0&&x<=v.x1&&z>=v.z0&&z<=v.z1)&&
  solids.every(v=>Math.hypot(Math.max(0,v.x0-x,x-v.x1),Math.max(0,v.z0-z,z-v.z1))>=radius);
 const leaving=v=>Math.abs(v.x)<.54&&v.z< -3.41;
 const fresh=()=>({x:0,z:-1.81,yaw:0,pitch:.047,eyeY:eye,lamp:true,room:M.rail});
 function restore(a){
   if(![a?.x,a?.z,a?.pitch,a?.yaw].every(Number.isFinite)||!fits(a.x,a.z)||leaving(a))return fresh();
   return {...fresh(),x:a.x,z:a.z,pitch:clamp(a.pitch,-1,1),yaw:((a.yaw%tau)+tau)%tau,lamp:a.lamp!==false};
 }
 const geometry=(p,z=railZ)=>[scale*p[0],railY-scale*p[1],z];
 const shape=s=>s.coat<0||s.stop<0?[]:M.polygon(s.coat,s.stop,s.reverse);
 function move(_,view,u,dt){
   if(!Number.isFinite(dt)||dt<=0)return;
   const v=n=>Number.isFinite(n)?n:0;
   view.yaw=((view.yaw+v(u.turn))%tau+tau)%tau;
   view.pitch=clamp(view.pitch+v(u.pitch),-1,1);
   const f=v(u.forward),s=v(u.strafe),p=Math.min(dt,.08)*(u.sprint&&f>0?2.95:2.0)/Math.max(1,Math.hypot(f,s));
   const x=p*(Math.sin(view.yaw)*f+Math.cos(view.yaw)*s),z=p*(Math.cos(view.yaw)*f-Math.sin(view.yaw)*s);
   const n=Math.max(1,Math.ceil(Math.hypot(x,z)/.03));
   for(let i=0;i<n;i++){
     const X=view.x+x/n,Z=view.z+z/n;
     if(fits(X,view.z))view.x=X;
     if(fits(view.x,Z))view.z=Z;
   }
 }
 const thing=(id,p,label,rad=.143)=>({id,x:p[0],y:p[1],z:p[2],rad,label});
 const hooks=freeze(M.stops.map((v,i)=>thing("hang-"+i,geometry([v,-.17],railZ-.12),
  "Hang on the "+["left","centre","right"][i]+" hook",.15)));
 const turn=Object.freeze(thing("flip",[1.52,1.36,1.767],"Turn the mounted coat over",.16));
 const affidavit=Object.freeze(thing("collect",[2.245,1.14,1.592],"Take the sealed ward affidavit",.25));
 function cable(e){const [x,y,z]=geometry(e.catch,railZ-.043);return thing("release",[x,y,z],"Pull the round cable eye",.158);}
 function targets(e,s){
   if(s.filed)return [];
   const c=[...hooks];
   if(s.stop<0)return c;
   c.push(turn);
   if(s.latch)c.push(affidavit);
   else if(M.condition(e,s).free)c.push(cable(e));
   return c;
 }
 function ray(a,b,w){
   let lo=.002,hi=.994;
   for(const [i,[l,h]] of [[w.x0,w.x1],[0,w.h],[w.z0,w.z1]].entries()){
     const d=b[i]-a[i];
     if(Math.abs(d)<1e-8){if(a[i]<l||a[i]>h)return false;}
     else{const z=(l-a[i])/d,y=(h-a[i])/d;lo=Math.max(lo,Math.min(z,y));hi=Math.min(hi,Math.max(z,y));if(lo>hi)return false;}
   }
   return true;
 }
 function pick(t,v){
   const a=[v.x,v.eyeY??eye,v.z],p=Math.cos(v.pitch),walk=[Math.sin(v.yaw)*p,Math.sin(v.pitch),Math.cos(v.yaw)*p];
   let res=null,best=Infinity;
   for(const item of targets(t.e,t.s)){
     const b=[item.x,item.y,item.z],d=b.map((k,i)=>k-a[i]),range=Math.hypot(...d);
     const f=d.reduce((s,x,i)=>s+x*walk[i],0),r=Math.hypot(...d.map((k,i)=>k-f*walk[i]));
     if(f<=0||range>1.72||r>item.rad||r/range>=best||solids.some(w=>ray(a,b,w)))continue;
     best=r/range;res={name:item.id,label:item.label};
   }
   return res;
 }
 return Object.freeze({floors,walls,boxes,solids,height,radius,eye,railZ,railY,geometry,shape,leaving,fits,fresh,
   restore,move,pick,cable,targets,hooks,turn,affidavit});
})(typeof CoatShade!=="undefined"?CoatShade:require("./CoatShade"));
if(typeof module!=="undefined"&&module.exports)module.exports=CoatShadeSpace;
