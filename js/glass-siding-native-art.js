/* Native room geometry and finite mirror mask: both pass through scene depth. */
"use strict";
const GlassNativeArt=((O,G,T)=>{
 const palette={ground:[.33,.30,.31],wall:[.47,.41,.40],ash:[.24,.23,.28],trim:[.29,.27,.28],copper:[.53,.39,.32]};
 const frame=[.65,.49,.36],dark=[.23,.18,.19],steel=[.36,.43,.43],wax=[.78,.65,.42];
 const layout=Object.freeze([{room:"siding",x0:-3.56,x1:3.56,z0:-2.95,z1:2.12}]);
 const floor=(_s,x,z)=>x>=layout[0].x0&&x<=layout[0].x1&&z>=layout[0].z0&&z<=layout[0].z1?"siding":null;
 const angle=HemKeeperFrames.index;
 const pts=(m,u,v,depth)=>[m.mid.x+m.along.x*u+m.normal.x*depth,m.mid.y+v,m.mid.z+m.along.z*u+m.normal.z*depth];
 const corners=(m,w,h,d)=>[pts(m,-w,-h,d),pts(m,w,-h,d),pts(m,w,h,d),pts(m,-w,h,d)];
 const fittings=E=>{
   const u=E.side;
   return [
     {name:"clean",x:-2.53*u,y:1.22,z:-1.82,label:"Pull the cloth wiper"},
     {name:"left",x:-1.82*u,y:1.23,z:-1.67,label:"Turn the glass one notch left"},
     {name:"right",x:-1.85*u,y:1.23,z:-2.02,label:"Turn the glass one notch right"},
     {name:"exit",x:-3.43*u,y:1.27,z:-2.48,label:"Return to the Sorting Niche"},
   ];
 };
 function decorate(s,quad){
   function slab(c,x,y,z,X,Y,Z){
     const v=(i,j,k)=>[i?X:x,j?Y:y,k?Z:z];
     for(const [tone,indices]of[
       [1.12,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],[.84,[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]],
       [.78,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[.85,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],
       [.63,[[1,0,0],[1,0,1],[1,1,1],[1,1,0]]],[.63,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]]
     ])quad(c.map(n=>n*tone),...indices.map(p=>v(...p)));
   }
   const ground=(c,x,z,X,Z)=>quad(c,[x,.012,z],[X,.012,z],[X,.012,Z],[x,.012,Z]);
   const screen=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const m=O.pane(s.state.tilt),E=s.e,side=E.side,k=Settings.get("quality");
   slab([.43,.39,.38],-.14,0,-2.84,.14,2.77,.68);
   GlassSidingMasonry.build(O.blocker,side,k,quad);
   for(let z=-2.8,i=0;z<2.07;z+=.42,i++)for(let x=-3.53,j=0;x<3.45;x+=.62,j++){
     const v=.28+((i*21+j*17)%17)*.006;
     ground([v,v*.91,v*.88],x,z,Math.min(3.53,x+.59),Math.min(2.10,z+.39));
   }
   T.build(E,k,s.state.trace,quad);
   // Frame and glass are part of the back wall. The sill Light lives
   // just inside it, and its bounds never cross the solid partition.
   const center=-2.54*side;
   const window=(c,x,y,X,Y,z)=>screen(c,center+x,y,center+X,Y,z);
   window([.226,.223,.22],-.60,1.95,.60,2.69,2.112);
   window([.348,.359,.36],-.54,2.002,.54,2.631,2.107);
   window([.25,.318,.431],-.499,2.036,.499,2.585,2.102);
   window([.386,.466,.604],-.489,2.304,.489,2.577,2.100);
   window([.276,.352,.467],-.486,2.181,.486,2.304,2.098);
   window([.162,.201,.265],-.485,2.043,.485,2.181,2.096);
   if(k!=="low")for(let j=0;j<12;j++){
     const x=-.475+j*.081,y=2.066+(j*29%97)*.004,w=.013+(j*13%31)*.001;
     window(j%4===0?[.477,.519,.60]:[.231,.313,.413],x,y,x+w,y+.014+(j%5)*.009,2.093);
   }
   slab([.337,.31,.288],center-.578,1.963,2.086,center+.578,2.010,2.119);
   window([.192,.18,.171],-.506,2.253,.506,2.278,2.086);
   window([.195,.206,.223],-.018,2.033,.018,2.587,2.084);
   const w=m.width/2,h=m.height/2;
   quad([.28,.40,.45],...corners(m,w,h,0));
   quad([.35,.46,.48],...corners(m,w*.977,h*.974,.002));
   for(const [u,v,U,V]of[[-w-.065,-h-.06,-w+.016,h+.058],[w-.016,-h-.06,w+.06,h+.058],[-w,-h-.067,w,-h+.018],[-w,h-.017,w,h+.06]]){
     quad(frame,pts(m,u,v,.008),pts(m,U,v,.008),pts(m,U,V,.008),pts(m,u,V,.008));
     if(k!=="low")quad([.75,.59,.42],pts(m,u,v+.009,.011),pts(m,U,v+.009,.011),pts(m,U,v+.022,.011),pts(m,u,v+.022,.011));
   }
   if(!s.state.clean)for(let j=0;j<14;j++){
     const x=-w+j*w*.144,y=-h*.94+((j*97)%113)/113*h*.84;
     quad([.48,.43,.41],pts(m,x,y,.006),pts(m,x+w*.20,y+.03,.006),pts(m,x+w*.20,y+.21,.006),pts(m,x,y+.38,.006));
   }
   slab(dark,-.046,0,m.mid.z+.02,.046,2.76,m.mid.z+.115);
   for(const x of [-1.12,1.19]){
     slab([.46,.40,.37],x-.016,2.52,1.79,x+.016,2.90,1.824);
     slab([.60,.50,.42],x-.16,2.45,1.67,x+.16,2.57,1.91);
     slab([.98,.76,.43],x-.095,2.425,1.71,x+.095,2.455,1.87);
   }
   const x=E.pin.x,y=E.pin.y-.022,z=E.pin.z;
   slab([.47,.34,.29],x-.20,y-.08,z-.088,x+.20,y,z+.17);
   slab([.35,.27,.25],x-.03,.01,z+.09,x+.06,y-.08,z+.14);
   if(!s.state.filed){
     slab(wax,x-.083,y+.006,z-.019,x+.087,y+.025,z+.031);
     slab([.64,.35,.23],x+.027,y+.027,z-.005,x+.049,y+.033,z+.019);
   }
   fittings(E).forEach(f=>{
     if(f.name==="exit"){
       const ox=f.x;
       slab(frame,Math.min(ox,-3.55*side),0,f.z-.45,Math.max(ox,-3.55*side),2.38,f.z+.42);
       slab(dark,Math.min(ox+.018*side,ox+.028*side),.08,f.z-.35,Math.max(ox+.018*side,ox+.028*side),2.26,f.z+.34);
       slab(wax,Math.min(ox+.037*side,ox+.058*side),1.20,f.z-.065,Math.max(ox+.037*side,ox+.058*side),1.27,f.z+.07);
       return;
     }
     slab(dark,f.x-.073,0,f.z-.075,f.x+.073,f.y-.07,f.z+.075);
     slab(frame,f.x-.11,f.y-.081,f.z-.107,f.x+.11,f.y+.043,f.z+.108);
     slab(f.name==="clean"?(s.state.clean?steel:[.68,.59,.50]):wax,f.x-.073,f.y+.036,f.z-.07,f.x+.071,f.y+.074,f.z+.071);
   });
 }
 function reflection(s,v,actor){
   if(!s.state.clean)return null;
   const m=O.pane(s.state.tilt),from=O.V(v.x,v.eyeY||1.57,v.z);
   const c=O.camera(from,v.yaw,v.pitch,1.48*360),r=O.projectedSight(c,m,actor.position,{flashlight:v.lamp,
      width:720*v.aspect,clear:G.ray});
   if(!r.visible)return null;
   const w=m.width/2,h=m.height/2,quad=corners(m,w*.974,h*.971,.006),eye=O.reflect(from,m);
   return {mask:new Float32Array([0,1,2,0,2,3].flatMap(i=>quad[i])),x:r.info.virtual.x,z:r.info.virtual.z,
     feet:actor.feet||0,angle:angle(eye,actor)};
 }
 const mesh=Object.freeze({layout,floor,palette,sky:[.033,.031,.038],noBellFixtures:true,panels:{},
   signature:s=>[s.state.tilt,s.state.clean,s.state.filed,!!s.state.trace,s.e.side,Settings.get("quality")].join("/"),decorate,reflection,angle,
   contactShadow:true,sprite:HemExchangeArt.mesh.sprite,spriteSize:[.51,2.06],
   practicals:[-1.12,1.19].map(x=>DreamPracticalLight.config({x,y:2.46,z:1.79,zone:[-3.56,3.56,-2.95,2.12],level:.55,phase:x}))
 });
 function forEdition(e){
   const wall=e.side===1?[-3.56,-.15]:[.15,3.56];
   const moon=DreamPracticalLight.config({x:-2.54*e.side,y:2.42,z:2.081,axis:[.15*e.side,-.66,-.87],
     tint:[.37,.63,1],level:.46,phase:0,steady:true,zone:[...wall,-.24,2.12]});
   return {...mesh,practicals:[...mesh.practicals,moon]};
 }
 return {layout,floor,mesh,fittings,forEdition};
})(GlassOptics,GlassSiding,GlassSidingTraces);
