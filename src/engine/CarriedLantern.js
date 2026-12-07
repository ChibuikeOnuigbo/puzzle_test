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
       if(probes.every(p=>{const [x,y,z]=add(mul(position.map((v,i)=>v+p[i]),k));return fits(x,z,y);})){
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
 const torchSides=Object.freeze({low:8,medium:14,high:20});
 function torchShell(p,quality,on,put){
   if(!p||!put)return 0;
   const steps=torchSides[quality]||torchSides.medium;
   const steel=[.404,.412,.383],dark=[.196,.216,.196],paint=[.288,.326,.301],
    bron=[.59,.437,.281],rim=[.33,.268,.197],glass=on?[.913,.751,.473]:[.416,.495,.462];
   // One continuous lathe from rear centre to front centre. Both caps,
   // the grip shoulders and the recessed lens use shared rim vertices.
   const rimProfile=[
    [0,-.132,steel],[.026,-.132,steel],[.034,-.119,steel],[.036,-.104,dark],
    [.036,-.072,dark],[.037,.020,dark],[.038,.042,paint],[.055,.080,paint],
    [.061,.108,steel],[.062,.132,steel],[.058,.149,bron],
    [.051,.149,rim],[.049,.146,glass],[0,.146,glass]
   ];
   const ring=rimProfile.map(([r,z])=>Array.from({length:steps},(_,i)=>
     p.apply([r*Math.cos(tau*i/steps),.017+r*Math.sin(tau*i/steps),z])));
   let count=0;
   for(let j=0;j<rimProfile.length-1;j++){
    const back=j===0,front=j===rimProfile.length-2;
    for(let i=0;i<steps;i++){
     const k=(i+1)%steps,alpha=tau*(i+.5)/steps;
     const band=j===11?rim:j>=12?glass:rimProfile[j+(back?0:1)][2];
     const light=j>=12?.86+.14*Math.cos(alpha-.78):.84+.15*Math.cos(alpha-.89);
     const [a,b,c,d]=[ring[j][i],ring[j][k],ring[j+1][k],ring[j+1][i]];
     // The two nondegenerate cap triangles share the same ring as the
     // neighbouring beveled barrel. Degenerate quad half is a no-op.
     if(back)put(clr(band,light),a,c,d,d);
     else if(front)put(clr(band,light),a,b,c,c);
     else put(clr(band,light),a,b,c,d);
     count++;
    }
   }
   return count;
 }
 function torch(p,quality,on,put){
   if(!p||!put)return 0;
   let count=torchShell(p,quality,on,put);
   const box=(base,low,high)=>{
    const [x,y,z]=low,[X,Y,Z]=high;
    const v=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]].map(p.apply);
    for(const [i,side] of [[0,[0,1,2,3]],[1,[5,4,7,6]],[2,[4,0,3,7]],[3,[1,5,6,2]],[4,[3,2,6,7]],[5,[4,5,1,0]]]){
     put(clr(base,[.76,.86,.83,.94,1.13,.62][i]),...side.map(k=>v[k]));count++;
    }
   };
   box([.49,.388,.273],[-.018,.047,.014],[.016,.054,.039]);
   // A closed cuff with a slightly tapered glove block instead of
   // exposed paper panels beside the rear of the torch.
   const ends=[
     [[-.185,-.164,-.31],[-.117,-.214,-.31],[-.058,-.172,-.31],[-.119,-.120,-.31]],
     [[-.090,-.039,-.113],[-.037,-.072,-.113],[.021,-.041,-.113],[-.019,.017,-.113]],
     [[-.074,-.029,-.100],[-.027,-.070,-.099],[.023,-.047,-.097],[-.015,.019,-.097]],
     [[-.042,-.020,-.045],[-.010,-.054,-.042],[.028,-.032,-.040],[.012,.009,-.039]]
   ].map(face=>face.map(v=>p.apply(v)));
   for(let j=0;j<ends.length-1;j++)for(let i=0;i<4;i++){
    const k=(i+1)%4,base=j? [ .325,.284,.244 ]:[ .195,.202,.213 ];
    put(clr(base,[.84,.78,1.08,1.04][i]),ends[j][i],ends[j][k],ends[j+1][k],ends[j+1][i]);count++;
   }
   put([.126,.133,.147],...ends[0]);put([.323,.279,.231],...ends.at(-1));count+=2;
   return count;
 }
 return {pose,mesh,torch,torchShell,torchSides};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CarriedLantern;
