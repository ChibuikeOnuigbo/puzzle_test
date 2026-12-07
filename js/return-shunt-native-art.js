/* Solid low-poly rooms. Fine tier detail changes texture, never solids. */
"use strict";
const ReturnShuntNativeArt=(S=>{
 const timber=[.356,.291,.235],iron=[.298,.322,.283],trim=[.456,.401,.300],brick=[.389,.415,.341],plank=[.383,.356,.300],
   black=[.122,.138,.126],reed=[.623,.503,.318],red=[.368,.167,.172],cloth=[.288,.313,.258],paper=[.639,.562,.403],
   ledges=(q,n)=>q==="low"?0:q==="medium"?Math.ceil(n*.42):n,shade=(col,p)=>col.map(c=>c*p);
 const lights=[
  DreamPracticalLight.config({x:.12,z:-.68,y:2.49,zone:[-2.61,2.61,-2.34,2.15],tint:[1,.78,.54],level:.76,phase:1.1,steady:true}),
  DreamPracticalLight.config({x:0,z:4.19,y:2.47,zone:[-2.05,2.05,3.03,5.84],tint:[.85,.93,.65],level:.73,phase:.5,steady:true}),
  DreamPracticalLight.config({x:0,z:-.35,y:2.48,zone:[-6.20,6.20,-1.45,1.57],tint:[.77,.86,.72],level:.43,phase:2.2,steady:true})
 ];
 function shell(t,q=Settings.get("quality")){
   const s=t.s,e=t.e,pos=[],color=[],layout=S.geom(s.gone),cap=S.height;
   function quad(c,a,b,d,f){for(const pt of [a,b,d,a,d,f]){pos.push(...pt);color.push(...c);}}
   function box(c,x,y,z,X,Y,Z){
     for(const [a,b,k,l,amt] of [[x,z,X,z,.77],[X,z,X,Z,.82],[X,Z,x,Z,.73],[x,Z,x,z,.86]]){
       quad(shade(c,amt),[a,y,b],[k,y,l],[k,Y,l],[a,Y,b]);
     }
     quad(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
     quad(shade(c,.61),[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   }
   function slab(room,x,z,X,Z){
     quad(room===S.cover?shade(plank,1.08):plank,[x,0,z],[X,0,z],[X,0,Z],[x,0,Z]);
     quad(shade(brick,.67),[x,cap,z],[X,cap,z],[X,cap,Z],[x,cap,Z]);
     for(let i=Math.ceil((z+.025)/.38)*.38;i<Z-.023;i+=.38)quad(shade(plank,.67),[x,.005,i],[X,.005,i],[X,.005,i+.017],[x,.005,i+.017]);
     for(let j=0;j<ledges(q,29);j++){
       const a=x+.02+((j*73)%107)/107*Math.max(0,X-x-.13),b=z+.02+((j*53)%99)/99*Math.max(0,Z-z-.16);
       const p=Math.min(X-.01,a+.047+j%4*.014);
       quad(shade(plank,j%2?.63:1.18),[a,.007,b],[p,.007,b+.010],[p,.007,b+.026],[a,.007,b+.017]);
     }
     if(room===S.east||room===S.west){
       const side=room===S.east?1:-1,c=side*4.18;
       if(X-x>2)for(let k=0;k<ledges(q,37)+6;k++){
        const a=c+((k*73)%147-73)*.007,b=-.11+((k*53)%79-39)*.012;
        box(shade(red,k%2===0?.68:1.03),a,.002,b,a+.027+k%5*.012,.011,b+.03+k%3*.016);
       }
     }
   }
   for(const r of layout.parts)slab(r.room,r.x0,r.z0,r.x1,r.z1);
   if(s.gone!==S.east)SurfaceTraceMesh.floor(quad,q,4.77,-1.02,1);
   if(s.gone!==S.west)SurfaceTraceMesh.floor(quad,q,-4.77,-1.02,-1);
   for(const r of layout.walls){
     const xWall=r.x0===r.x1,dx=r.x1-r.x0,dz=r.z1-r.z0,L=Math.abs(dx+dz),near=.009;
     if(L<=.001)continue;
     const wx=(r.x0+r.x1)*.5,wz=(r.z0+r.z1)*.5;
     const direction=xWall?(S.geom(s.gone).parts.some(p=>wx+near>=p.x0&&wx+near<=p.x1&&wz>p.z0&&wz<p.z1)?1:-1):
      (S.geom(s.gone).parts.some(p=>wz+near>=p.z0&&wz+near<=p.z1&&wx>p.x0&&wx<p.x1)?1:-1);
     const cast=(a,y,b,Y,d=0)=>{let X=r.x0+(xWall?direction*d:0),Z=r.z0+(xWall?0:direction*d);
       return xWall?[[X,y,Z+a],[X,y,Z+b],[X,Y,Z+b],[X,Y,Z+a]]:[[X+a,y,Z],[X+b,y,Z],[X+b,Y,Z],[X+a,Y,Z]];
     };
     quad(shade(brick,xWall?.82:1.03),...cast(0,0,L,r.h));
     quad(shade(iron,.74),...cast(0,.0,L,.145,.018));
     quad(trim,...cast(0,.139,L,.169,.019));
     for(let k=.46;k<r.h;k+=.40)quad(shade(brick,xWall?.62:.72),...cast(0,k,L,k+.013,.011));
     for(let j=0;j<ledges(q,Math.ceil(L*18));j++){
       const a=.014+(j*41%71)/71*Math.max(0,L-.06),y=.24+(j*27%73)/73*2.46;
       quad(shade(brick,j%3?1.10:.63),...cast(a,y,Math.min(L,a+.028+j%6*.014),y+.013+j%4*.013,.0105));
     }
   }
   for(const t of layout.boxes){
     const m=t.id==="baffle"?cloth:t.id==="lever-bench"||t.id.endsWith("scale")?iron:timber;
     box(m,t.x0,0,t.z0,t.x1,t.h,t.z1);
     box(shade(m,1.16),t.x0+.002,t.h-.10,t.z0+.002,t.x1-.002,t.h+.006,t.z1-.002);
     if(t.id==="baffle"){
       for(let j=t.x0+.04;j<t.x1-.02;j+=.14){const y=.06+(Math.round(j*100)%5)*.016;
        box(shade(cloth,Math.round(j*100)%2?.77:1.22),j,y,t.z0-.014,j+.022,t.h-.067,t.z1+.014);
       }
       box(trim,t.x0,t.h-.044,t.z0-.03,t.x1,t.h+.034,t.z1+.03);
       if(q!=="low"){
         const map=ReturnShuntFeltMap,hop=q==="high"?1:2,height=t.h-.12;
         for(let row=0;row<map.length;row+=hop)for(let col=0;col<map[row].length;col+=hop){
           const b=.83+parseInt(map[row][col],16)*.023,
             w=(t.x1-t.x0)/map[row].length, h=height/map.length;
           const x=t.x0+w*col,X=x+w*hop,y=.065+h*(map.length-row-hop),Y=y+h*hop,
             back=t.z0-.002,front=t.z1+.002;
           const tone=shade(cloth,b);
           quad(tone,[x,y,back],[X,y,back],[X,Y,back],[x,Y,back]);
           quad(tone,[x,y,front],[X,y,front],[X,Y,front],[x,Y,front]);
         }
       }
     }
     if(t.id.endsWith("scale")){
       box(shade(iron,.75),t.x0+.09,t.h,t.z0+.08,t.x1-.09,t.h+.035,t.z1-.08);
       box(trim,t.x0+.13,t.h+.036,t.z0+.11,t.x1-.13,t.h+.056,t.z1-.11);
     }
   }
   function discOnZ(c,x,y,z,R,d=.036){
     for(let j=0;j<12;j++){const v=j*Math.PI/6,w=v+Math.PI/6;
       quad(c,[x,y,z],[x+R*Math.cos(v),y+R*Math.sin(v),z],[x+R*Math.cos(w),y+R*Math.sin(w),z],[x,y,z+d]);
     }
   }
   const loaded=!s.done&&s.runner.room===e.live&&(s.phase==="missing"||s.phase==="traded"||s.phase==="echo-returned");
   // Center dial fitted to the bench; the same needle changes when the
   // runner actually occupies the scale, even with game audio muted.
   const dialX=-.08,dialY=.776,dialZ=-.204;
   discOnZ(black,dialX,dialY,dialZ,.10);
   for(let i=0;i<=12;i++){
     const t=.46+i*.18,fx=dialX-Math.cos(t)*.078,fy=dialY+Math.sin(t)*.074;
     box(shade(reed,.82),fx-.004,fy-.005,dialZ-.014,fx+.005,fy+.005,dialZ-.005);
   }
   const arrow=loaded?2.61:.39,dy=Math.sin(arrow),dx=-Math.cos(arrow);
   quad(loaded?[.77,.45,.29]:reed,[dialX-.008,dialY-.008,dialZ-.016],
     [dialX+.008,dialY+.008,dialZ-.016],[dialX+dx*.071+.004,dialY+dy*.07+.003,dialZ-.016],[dialX+dx*.071-.004,dialY+dy*.07-.003,dialZ-.016]);
   for(const spot of S.points){
     const {id,x,y,z}=spot;
     if(spot.room===s.gone||id==="mark")continue;
     if(id==="lift"){
       if(s.phase==="traded"&&!s.sheet&&spot.room===e.lost){
         box(paper,x-.19,y-.02,z-.06,x+.20,y+.023,z+.16);
         for(let i=0;i<3;i++)box(timber,x-.13,y+.024,z-.026+i*.045,x+.12,y+.025,z-.013+i*.045);
       }
       continue;
     }
     if(id.startsWith("verify-")&&!(s.phase==="echo-returned"&&s.runner.room===e.live&&spot.id.endsWith(e.live===S.east?"east":"west")))continue;
     const b=id==="swap"?.13:id==="cup"||id==="reed"?.16:.12;
     box(shade(trim,.8),x-b,y-.081,z+.01,x+b,y+.087,z+.036);
     discOnZ(shade(reed,.76),x,y,z-.033,b*.48);
     const color=id==="swap"?red:id==="wind"||id==="verify-east"||id==="verify-west"?reed:shade(iron,1.43);
     box(color,x-.050,y-.025,z-.072,x+.049,y+.026,z-.002);
     if(id==="cup"){
       // Cup's lip, bowl, and retaining feet; a reed has slender bundled rods.
       for(let j=0;j<10;j++){
         const a=j*Math.PI*.2,b=a+Math.PI*.2;
         const X=x+Math.cos(a)*.072,Z=z+Math.sin(a)*.041,Y=x+Math.cos(b)*.072,V=z+Math.sin(b)*.041;
         quad(shade(reed,j%2?.64:.92),[X,y+.092,Z],[Y,y+.092,V],[x+(Y-x)*.56,y+.04,z+(V-z)*.7],[x+(X-x)*.56,y+.04,z+(Z-z)*.7]);
       }
     }else if(id==="reed"){
       for(const [u,v] of [[-.07,.087],[0,.145],[.07,.114]])box(shade(reed,1.06),x+u-.008,y+.035,z-.012,x+u+.008,y+v,z+.011);
     }else if(detailsMark(id)){
       box(shade(trim,1.17),x-.042,y+.017,z-.076,x+.034,y+.027,z-.066);
     }
   }
   for(const side of [-1,1]){
     const x=2.62*side,closed=s.gone===(side>0?S.east:S.west),frame=closed?shade(trim,.68):trim;
     for(const z of [-.71,.68])box(frame,x-.071,0,z,x+.071,2.40,z+.036);
     box(frame,x-.071,2.37,-.71,x+.071,2.42,.716);
     const k=x-side*.095;box(reed,k-.009,1.65,.345,k+.012,2.05,.363);
     if(!closed)box(shade(reed,1.22),k-.022,1.67,.35,k+.007,1.93,.373);
     if(closed)box(shade(iron,.6),k-.02,1.17,-.31,k+.029,1.48,.32);
   }
   if(s.gone!==e.live){
     // Real raised metal profile at the active bay's rear, facing the entry.
     const side=e.live===S.east?1:-1,x=side*5.74;
     box(shade(iron,.6),x-.025,1.42,-.47,x+.025,1.88,.31);
     const lines=e.tone==="cup"?[[-.69,.14],[.64,.14],[.58,-.18],[.39,-.53],[-.38,-.53],[-.64,-.18],[-.69,.14]]:
      [[-.50,-.51],[.51,.47],[.30,.59],[.52,.38],[.24,.24],[.01,.42],[.23,.24],[-.09,-.09],[-.31,.05]];
     for(let i=0;i<lines.length-1;i++){
       const [a,b]=lines[i].map(v=>v*.26),[c,d]=lines[i+1].map(v=>v*.26),u=x-side*.034,dy=1.64,dz=-.08;
       quad(reed,[u,dy+b-.015,dz+a],[u,dy+d-.015,dz+c],[u,dy+d+.015,dz+c],[u,dy+b+.015,dz+a]);
     }
   }
   for(const fx of [-.48,.30]){
     const z=-.865;
     box(shade(iron,.82),fx-.146,.003,z,fx+.146,.011,z+.30);
     for(const foot of [-.062,.06]){
       box(shade(reed,.82),fx+foot-.015,.012,z+.078,fx+foot+.016,.013,z+.175);
       box(shade(reed,.88),fx+foot-.019,.012,z+.064,fx+foot+.025,.013,z+.107);
     }
   }
   for(const p of lights.slice(0,2)){
     box(shade(trim,.65),p.x-.025,2.46,p.z-.02,p.x+.025,cap,p.z+.02);
     box(shade(iron,.82),p.x-.18,2.39,p.z-.17,p.x+.18,2.52,p.z+.17);
     box([.83,.65,.36],p.x-.143,2.37,p.z-.128,p.x+.143,2.405,p.z+.128);
   }
   return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 const detailsMark=id=>id==="cup"||id==="reed"||id==="file";
 const cache=new Map(),ink="#222323";
 function sprite(n,q=Settings.get("quality")){
   const key=q+":"+n;
   if(cache.has(key))return cache.get(key);
   const w=q==="low"?45:90,h=q==="low"?61:122,scale=w/90,
     c=document.createElement("canvas");c.width=w;c.height=h;
   const cx=c.getContext("2d"),a=(n%8)/8*Math.PI*2,front=Math.cos(a),side=Math.sin(a);
   const proj=(x,y,z)=>[(42+x*front+z*side)*scale,(121-y)*scale];
   const draw=(paint,coords)=>{cx.fillStyle=paint;cx.strokeStyle=ink;cx.lineWidth=Math.max(.65,1.5*scale);cx.beginPath();
    for(let i=0;i<coords.length;i++){const [x,y]=proj(...coords[i]);i?cx.lineTo(x,y):cx.moveTo(x,y);}
    cx.closePath();cx.fill();cx.stroke();
   };
   const dark="#4d3b3a",light="#887065",back="#51494b",vars=front>.01?light:back;
   for(const sign of [-1,1]){
     const x=10*sign;
     draw("#554641",[[x-5,34,-2],[x+6,36,-2],[x+7,0,-6],[x-7,0,5],[x-4,11,3]]);
   }
   draw(vars,[[-16,44,-6],[-18,83,-8],[-6,96,-4],[16,88,3],[19,62,6],[16,40,2],[-12,38,0]]);
   for(const sign of [-1,1]){
     const x=sign*12,z=sign===1?8:-7;
     draw(sign===1?"#68544e":"#584941",[[x,86,z],[x+sign*6,80,z],[x+sign*11,62,z],[x+sign*8,54,z],[x+sign*4,55,z],[x+sign,71,z]]);
     if(sign===1)draw("#ce9c56",[[x+5,61,z+.1],[x+11,62,z+.1],[x+10,58,z+.1],[x+4,57,z+.1]]);
   }
   draw(front>0?"#856c5c":"#63504c",[[-12,90,2],[-12,107,4],[-4,117,4],[11,116,5],[17,104,7],[15,91,8],[4,83,6]]);
   if(front>-.15){
     draw(dark,[[-10,101,8],[12,109,11],[17,103,10],[13,96,11],[-12,94,8]]);
     draw("#c6a173",[[-5,101,10],[4,103,11],[4,100,11],[-3,98,10]]);
     draw("#642c2d",[[11,96,12],[16,99,11],[17,88,9],[13,82,10],[10,85,12]]);
   }else draw("#42383a",[[-5,112,-4],[11,111,-4],[10,86,-6],[3,87,-4]]);
   if(q!=="low"){
     const data=cx.getImageData(0,0,w,h);
     for(let j=0;j<data.data.length;j+=4)if(data.data[j+3]){
       const dust=(j*97%27-13)*(q==="high"?.66:.38);
       for(let k=0;k<3;k++)data.data[j+k]+=dust;
     }
     cx.putImageData(data,0,0);
   }
   cache.set(key,c);return c;
 }
 const idx=(v,a)=>{const p=Math.atan2(v.x-a.position.x,v.z-a.position.z)-a.facing;return ((Math.round(p/Math.PI*4)%8)+8)%8;};
 const body={buildMesh:shell,signature:t=>[t.s.gone,t.s.phase,t.s.sheet,t.s.runner.room,t.s.winding,t.s.done,t.s.checkedReturn].join("/"),
   sprite,angle:idx,spriteSize:[.67,1.88],contactShadow:true,practicals:lights,wallHeight:()=>S.height,
   moteVolume:{contains:()=>true,boxes:[{x0:-2.3,x1:2.3,z0:-2.30,z1:2.14},{x0:-2.05,x1:2.05,z0:3.04,z1:5.81}]}};
 return {mesh:body};
})(ReturnShuntSpace);
