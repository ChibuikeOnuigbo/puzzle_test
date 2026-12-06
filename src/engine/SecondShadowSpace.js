/* One authored topology is used by movement, raycast, and wall faces. */
"use strict";
const SecondShadowSpace=(M=>{
 const {front,side,bench,home}=M,eye=1.56,radius=.168,height=2.79,tau=Math.PI*2;
 const frozen=items=>Object.freeze(items.map(Object.freeze));
 const floor=frozen([
  {room:home,x0:-.81,x1:.81,z0:-3.30,z1:-2.19},
  {room:front,x0:-2.92,x1:2.92,z0:-2.19,z1:2.39},
  {room:side,x0:-3.68,x1:-2.92,z0:-.72,z1:.72},
  {room:side,x0:-7.15,x1:-3.68,z0:-1.52,z1:2.24},
  {room:bench,x0:2.92,x1:3.68,z0:-.72,z1:.72},
  {room:bench,x0:3.68,x1:7.71,z0:-1.52,z1:2.36}
 ]);
 const boxes=frozen([
  {id:"square-table",room:front,x0:-.98,x1:1.55,z0:1.49,z1:2.14,h:.79},
  {id:"raked-cupboard",room:side,x0:-6.96,x1:-6.37,z0:.96,z1:2.06,h:1.15},
  {id:"lens-table",room:side,x0:-5.68,x1:-4.55,z0:.93,z1:1.85,h:.85},
  {id:"machine",room:bench,x0:6.71,x1:7.59,z0:-1.22,z1:1.30,h:1.83},
  {id:"pulley",room:bench,x0:5.31,x1:5.88,z0:-1.47,z1:-.91,h:1.03},
  {id:"control-stand",room:bench,x0:6.73,x1:7.27,z0:1.36,z1:2.19,h:1.48},
 ]);
 const at=(x,z)=>floor.find(o=>x>=o.x0&&x<=o.x1&&z>=o.z0&&z<=o.z1)?.room||null;
 const point=(room,name,x,y,z,label)=>({room,name,x,y,z,label});
 const plateX=6.678,frameZ=1.02,step=.42;
 const slot=(i,n)=>({x:plateX,y:1.415-i*.245,z:frameZ-n*step});
 const fixed=frozen([
  point(front,"read-square",.22,1.65,2.307,"Read the square projection"),
  point(side,"read-raked",-7.052,1.65,.10,"Read the raked projection"),
  point(side,"take",-5.17,1.03,.948,"Take the loose projection lens"),
  point(bench,"fit",6.684,1.30,1.60,"Fit the projection lens"),
  point(bench,"axis",6.689,1.07,1.60,"Swing the lamp to the other sightline"),
  point(bench,"expose",6.688,.81,1.60,"Expose the plate"),
  point(bench,"dark",6.693,.59,1.60,"Lower the cooling shade"),
  point(bench,"lift",6.65,.681,-1.09,"Keep the two original shadows")
 ]);
 function contour(){
   const x=[...new Set(floor.flatMap(o=>[o.x0,o.x1]))].sort((a,b)=>a-b);
   const z=[...new Set(floor.flatMap(o=>[o.z0,o.z1]))].sort((a,b)=>a-b),walls=[];
   for(let i=0;i<x.length-1;i++)for(let j=0;j<z.length-1;j++){
     const u=x[i],U=x[i+1],v=z[j],V=z[j+1],m=(u+U)/2,n=(v+V)/2;
     if(!at(m,n))continue;
     if(!at(u-.009,n))walls.push({x0:u,x1:u,z0:v,z1:V,h:height});
     if(!at(U+.009,n))walls.push({x0:U,x1:U,z0:v,z1:V,h:height});
     if(!at(m,v-.009))walls.push({x0:u,x1:U,z0:v,z1:v,h:height});
     if(!at(m,V+.009))walls.push({x0:u,x1:U,z0:V,z1:V,h:height});
   }
   return frozen(walls);
 }
 const walls=contour(),solids=Object.freeze([...walls,...boxes]);
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const spanXZ=(x,z,X=x,Z=z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
 const dist=(a,b)=>Math.hypot(Math.max(0,b.x0-a.x1,a.x0-b.x1),Math.max(0,b.z0-a.z1,a.z0-b.z1));
 const fits=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&!!at(x,z)&&solids.every(w=>dist(spanXZ(x,z),w)>=radius);
 const area=(x,z)=>{const from=at(x,z);return from===home?front:from;};
 function fresh(id){
   const [x,z,yaw,pitch]=id===side?[-4.06,.08,1.5*Math.PI,-.02]:id===bench?[4.18,.09,.5*Math.PI,-.06]:[.06,-1.65,0,.014];
   return {x,z,yaw,pitch,eyeY:eye,room:id||front,lamp:true};
 }
 function restore(v,physical){
   if(![v?.x,v?.z,v?.yaw,v?.pitch].every(Number.isFinite)||v.z< -2.98||!fits(v.x,v.z)||area(v.x,v.z)!==physical)
     return fresh(physical);
   return {...v,pitch:clamp(v.pitch,-1,1),yaw:((v.yaw%tau)+tau)%tau,eyeY:eye,room:physical};
 }
 function move(_s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return;
   const k=n=>Number.isFinite(n)?n:0;
   v.yaw=((v.yaw+k(input.turn))%tau+tau)%tau;
   v.pitch=clamp(v.pitch+k(input.pitch),-1,1);
   const a=k(input.forward),b=k(input.strafe),speed=input.sprint&&a>0?2.87:1.99;
   const scale=Math.min(dt,.085)*speed/Math.max(1,Math.hypot(a,b));
   const x=scale*(Math.sin(v.yaw)*a+Math.cos(v.yaw)*b),z=scale*(Math.cos(v.yaw)*a-Math.sin(v.yaw)*b);
   const steps=Math.max(1,Math.ceil(Math.hypot(x,z)/.035));
   for(let i=0;i<steps;i++){
     const X=v.x+x/steps,Z=v.z+z/steps;
     if(at(X,v.z)&&solids.every(o=>dist(spanXZ(v.x,v.z,X,v.z),o)>=radius))v.x=X;
     if(at(v.x,Z)&&solids.every(o=>dist(spanXZ(v.x,v.z,v.x,Z),o)>=radius))v.z=Z;
   }
   v.room=area(v.x,v.z)||v.room;
 }
 function ray(a,b,w){
   let lo=.002,hi=.997;
   for(const [i,[u,v]] of [[w.x0,w.x1],[0,w.h],[w.z0,w.z1]].entries()){
     const d=b[i]-a[i];
     if(Math.abs(d)<1e-7){if(a[i]<u||a[i]>v)return false;}
     else{
       const x=(u-a[i])/d,y=(v-a[i])/d;
       lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
       if(lo>hi)return false;
     }
   }
   return true;
 }
 function targets(s,room){
   if(room!==bench)return fixed.filter(o=>o.room===room&&!(o.name==="take"&&s.lens));
   if(s.done)return [];
   return [...fixed.filter(o=>o.room===bench&&(o.name!=="lift"||s.read===3)),...M.lengths.flatMap((_,i)=>M.stops(i).map(n=>{
     const p=slot(i,n);return {...p,room:bench,name:"slide-"+i+"-"+n,label:`Blade ${i+1} · stop ${n+1}`,tight:true};
   }))];
 }
 function pick(t,v){
   const origin=[v.x,v.eyeY??eye,v.z],c=Math.cos(v.pitch),dir=[Math.sin(v.yaw)*c,Math.sin(v.pitch),Math.cos(v.yaw)*c];
   let best=null,priority=Infinity;
   for(const p of targets(t.s,v.room)){
     const end=[p.x,p.y,p.z],delta=end.map((x,i)=>x-origin[i]);
     const d=Math.hypot(...delta),forward=dir.reduce((sum,x,i)=>sum+x*delta[i],0);
     const off=Math.hypot(...delta.map((p,i)=>p-dir[i]*forward));
     const reach=p.tight?1.93:p.name.startsWith("read-")?2.45:1.78;
     if(forward<.1||d>reach||off>(p.tight?.139:.205)||off/d>=priority||solids.some(w=>ray(origin,end,w)))continue;
     priority=off/d;best={name:p.name,label:p.label};
   }
   return best;
 }
 return Object.freeze({front,side,bench,home,eye,radius,height,floor,boxes,walls,at,area,fits,fresh,restore,move,ray,pick,slot,targets,plateX,frameZ,step});
})(typeof SecondShadow!=="undefined"?SecondShadow:require("./SecondShadow"));
if(typeof module!=="undefined"&&module.exports)module.exports=SecondShadowSpace;
