/* A camera-relative prop with a world-space wick position. The pose uses
 * the same room footprint as the player; no target ray is moved. */
"use strict";
const CarriedLantern=(()=>{
 const n=Object.freeze({low:8,medium:12,high:16}),tau=Math.PI*2;
 const trim=[.63,.476,.276],body=[.326,.287,.225],brass=[.472,.370,.233],flame=[.945,.612,.301],dark=[.21,.202,.18];
 const clr=(c,k)=>c.map(v=>Math.min(1,Math.max(0,v*k)));
 const clean=(v,f=0)=>Number.isFinite(v)?v:f;
 function pose(v,fits,reduced){
   const x=clean(v.x),y=clean(v.eyeY,1.57),z=clean(v.z),yaw=clean(v.yaw),pitch=clean(v.pitch);
   const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),aspect=clean(v.aspect,16/9);
   const t=reduced?0:clean(v.walkSeconds);
   const sway=reduced?0:Math.sin(t*3.17)*.012,drift=reduced?0:Math.cos(t*2.82)*.011;
   const aimDown=Math.min(.08,Math.max(0,-pitch-.18)*.06);
   const position=[Math.min(.36,Math.max(.20,aspect*.20))*(-1)+sway,-.335-aimDown+drift,.78];
   const a=[cy,0,-sy],b=[-sy*sp,cp,-cy*sp],c=[sy*cp,sp,cy*cp];
   const add=([u,w,k])=>[x+a[0]*u+b[0]*w+c[0]*k,y+b[1]*w+c[1]*k,z+a[2]*u+b[2]*w+c[2]*k];
   const mul=(pt,s)=>pt.map(c=>c*s);
   let scale=1;
   if(typeof fits==="function"){
     let found=false;
     for(const k of [1,.86,.72,.58,.46,.35]){
       // Checking the body rather than the center alone prevents the
       // brass rim meeting a nearby wall during horizontal camera turns.
       const probes=[[0,0,0],[-.088,0,.037],[.088,0,.037],[0,0,.10]];
       if(probes.every(p=>{const [x,_,z]=add(mul(position.map((v,i)=>v+p[i]),k));return fits(x,z);})){
         scale=k;found=true;break;
       }
     }
     if(!found)return null;
   }
   const apply=p=>add(mul(position.map((v,i)=>v+p[i]),scale));
   return {origin:apply([0,.017,0]),scale,apply,sway};
 }
 function mesh(pose,quality,on,put){
   if(!pose||!put)return 0;
   const m=n[quality]||n.medium,shape=(r,y,a)=>pose.apply([r*Math.cos(a),y,r*Math.sin(a)]);
   let count=0;
   const face=(c,a,b,d,e)=>{put(c,a,b,d,e);count++;};
   const ring=(c,y,r,Y,R,shine=0)=>{
     for(let i=0;i<m;i++){
       const a=tau*i/m,b=tau*(i+1)/m;
       const lit=.79+Math.cos(a+.42)*.16+(i%2?.018:-.018)+shine;
       face(clr(c,lit),shape(r,y,a),shape(r,y,b),shape(R,Y,b),shape(R,Y,a));
     }
   };
   ring(body,-.124,.036,-.111,.097);
   ring(trim,-.111,.097,-.086,.102);
   ring(brass,-.086,.102,-.066,.087);
   ring(dark,-.066,.087,-.051,.077);
   // Its seeded material is frosted; the flame remains warm without
   // requiring depth-sorting translucent camera geometry.
   const lens=on?[.557,.343,.192]:[.243,.286,.269];
   ring(lens,-.049,.071,.069,.060,on?.13:0);
   ring(trim,.069,.073,.087,.052);
   ring(body,.087,.053,.126,.039);
   ring(brass,.126,.039,.135,.023);
   ring(dark,.135,.024,.142,.006);
   for(let i=0;i<4;i++){
      const a=(i+.45)*tau/4,L=a-.065,R=a+.058;
      face(clr(trim,.85+.09*Math.cos(a)),shape(.084,-.077,L),shape(.084,-.077,R),shape(.071,.089,R),shape(.071,.089,L));
   }
   if(on){
     for(let i=0;i<2;i++){
       const a=-tau*.25+(i-.5)*.27,b=a+.23;
       face(clr(flame,i?.83:1),shape(.074,-.028,a),shape(.074,-.028,b),shape(.073,.037,b),shape(.073,.024,a));
     }
   }
   let old=null;
   for(let i=0;i<=(quality==="low"?8:12);i++){
     const T=Math.PI*i/(quality==="low"?8:12),at=[.091*Math.cos(T),.076+.150*Math.sin(T),.005+Math.sin(T)*.027];
     if(old){const quad=(p,pad)=>pose.apply([p[0],p[1],p[2]+pad]);face(brass,quad(old,-.009),quad(at,-.009),quad(at,.009),quad(old,.009));}
     old=at;
   }
   return count;
 }
 return {pose,mesh};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CarriedLantern;
