/* A camera-relative prop with a world-space wick position. The pose uses
 * the same room footprint as the player; no target ray is moved. */
"use strict";
const CarriedLantern=(()=>{
 const n=Object.freeze({low:8,medium:12,high:16}),tau=Math.PI*2;
 const trim=[.63,.476,.276],body=[.326,.287,.225],brass=[.472,.370,.233],flame=[.945,.612,.301],dark=[.21,.202,.18];
 const clr=(c,k)=>c.map(v=>Math.min(1,Math.max(0,v*k)));
 const clean=(v,f=0)=>Number.isFinite(v)?v:f;
 function pose(v,fits,reduced,kind="lantern"){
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
       const probes=kind==="torch"?[[0,0,-.13],[-.061,.05,.13],[.061,-.05,.13],[0,0,.16]]:[[0,0,0],[-.088,0,.037],[.088,0,.037],[0,0,.10]];
       if(probes.every(p=>{const [x,_,z]=add(mul(position.map((v,i)=>v+p[i]),k));return fits(x,z);})){
         scale=k;found=true;break;
       }
     }
     if(!found)return null;
   }
   const apply=p=>add(mul(position.map((v,i)=>v+p[i]),scale));
   return {origin:apply([0,.017,kind==="torch"?.147:0]),scale,apply,sway};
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
 function torch(p,quality,on,put){
   if(!p||!put)return 0;
   const steps=n[quality]||n.medium, point=(r,z,a)=>p.apply([r*Math.cos(a),.017+r*Math.sin(a),z]);
   const enamel=[.265,.288,.261],iron=[.373,.382,.351],bronze=[.51,.395,.262],rubber=[.178,.194,.178];
   let count=0;
   function band(c,r,z,R,Z){
    for(let i=0;i<steps;i++){
     const a=tau*i/steps,b=tau*(i+1)/steps,lit=.73+.24*Math.cos((a+b)*.5-.92);
     put(clr(c,lit),point(r,z,a),point(r,z,b),point(R,Z,b),point(R,Z,a));count++;
    }
   }
   band(iron,.027,-.126,.036,-.112);
   band(rubber,.036,-.112,.037,.040);
   for(const z of [-.083,-.046,-.009,.028])band(iron,.039,z,.039,z+.007);
   band(enamel,.037,.040,.060,.093);band(iron,.060,.093,.063,.129);band(bronze,.063,.129,.057,.147);
   band(on?[.90,.76,.52]:[.42,.49,.45],.052,.146,.001,.148);
   const a=-.32,b=.36,top=point(.042,.013,a),again=point(.042,.013,b);
   put(bronze,top,again,point(.042,.035,b),point(.042,.035,a));count++;
   const hand=(c,...v)=>{put(c,...v.map(p.apply));count++;};
   // The close, low-poly glove anchors the tool to the frame. Its dark
   // sleeve extends down and back, not through the torch or room geometry.
   hand([.181,.191,.205],[-.202,-.162,-.264],[-.125,-.218,-.266],[-.039,-.057,-.092],[-.093,-.036,-.102]);
   hand([.133,.144,.152],[-.176,-.182,-.265],[-.121,-.228,-.266],[-.026,-.090,-.079],[-.045,-.080,-.089]);
   hand([.278,.261,.237],[-.091,-.039,-.104],[-.037,-.066,-.096],[.022,-.049,-.053],[-.015,.018,-.050]);
   hand([.334,.313,.277],[-.042,.005,-.096],[-.014,.021,-.079],[.016,.023,-.040],[-.014,.003,-.048]);
   hand([.222,.206,.190],[-.055,-.047,-.085],[-.024,-.065,-.073],[.028,-.047,-.045],[.011,-.021,-.049]);
   hand([.410,.384,.336],[-.014,.020,-.080],[-.010,.023,-.079],[.009,.025,-.043],[.005,.022,-.044]);
   return count;
 }
 return {pose,mesh,torch};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CarriedLantern;
