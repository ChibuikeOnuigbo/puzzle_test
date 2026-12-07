/* Mounted 3D rig, fabric with physical cover, and a live hanging sprite. */
"use strict";
const TensionNativeArt=((T,S,P)=>{
 const wood=[.408,.338,.251],iron=[.416,.408,.353],trim=[.303,.26,.225],brass=[.69,.554,.398],
   ink=[.224,.196,.185],cloth=[.467,.455,.367],paper=[.696,.608,.455];
 const tone=(c,v)=>c.map(n=>n*v);
 const beamY=2.67,frontZ=-1.24,railZ=.62;
 const strandCoords=[-.92,0,.92],X=x=>(x-644)/145;
 function primitives(quad){
   function block(c,x,y,z,X,Y,Z){
     const v=(i,j,k)=>[i?X:x,j?Y:y,k?Z:z];
     for(const [shade,indices] of [
       [.82,[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]],[.86,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],
       [.81,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],[.73,[[1,0,0],[1,0,1],[1,1,1],[1,1,0]]],
       [1.1,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],[.64,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]]
     ])quad(tone(c,shade),...indices.map(bits=>v(...bits)));
   }
   const rectangle=(c,x,y,z,X,Y)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const ground=(c,x,z,X,Z,y=.008)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   function cable(c,a,b,w){
     quad(c,[a[0]-w,a[1],a[2]],[a[0]+w,a[1],a[2]],[b[0]+w,b[1],b[2]],[b[0]-w,b[1],b[2]]);
     quad(c,[a[0],a[1],a[2]-w],[a[0],a[1],a[2]+w],[b[0],b[1],b[2]+w],[b[0],b[1],b[2]-w]);
   }
   return {block,rectangle,ground,cable};
 }
 function staticArt(t,quad){
   const {block,rectangle,ground,cable}=primitives(quad),state=t.state,q=Settings.get("quality"),wall=S.main;
   for(let i=0;i<9;i++)for(let j=0;j<12;j++){
     const x=wall.x0+i*.779,z=wall.z0+j*.521,n=.83+((i*37+j*13)%19)*.019;
     ground(tone([.334,.325,.295],n),x,z,Math.min(x+.761,wall.x1),Math.min(z+.501,wall.z1));
   }
   for(const x of [-.69,.69]){
     const a=x<0?x-.081:x,b=x<0?x:x+.081;
     block(iron,a,0,-3.37,b,2.49,-3.21);
     block(brass,a,1.86,-3.265,b,1.91,-3.205);
   }
   block(iron,-.762,2.46,-3.37,.762,2.57,-3.22);
   block(trim,-.68,2.55,-3.38,.68,2.9,-3.24);
   ground(brass,-.655,-3.28,.655,-3.224,.012);
   // The cloth is opaque, mounted to a rod and kept inside its collider.
   const c=S.cover,span=c.x1-c.x0,n=q==="low"?9:17;
   for(let i=0;i<n;i++){
     const x=c.x0+span*i/n,X=c.x0+span*(i+1)/n,phase=i%4,
       f=i%2===0?.018:.009,F=i%2?.018:.009,
       drop=.04+.035*Math.sin(i*.81)**2,Drop=.04+.035*Math.sin((i+1)*.81)**2;
     quad(tone(cloth,[.89,.72,1.08,.97][phase]),[x,drop,c.z0+f],[X,Drop,c.z0+F],
       [X,c.h-.089,c.z0+F],[x,c.h-.089,c.z0+f]);
     quad(tone(cloth,[.76,.71,.96,.84][phase]),[x,drop,c.z1-f],[X,Drop,c.z1-F],
       [X,c.h-.092,c.z1-F],[x,c.h-.092,c.z1-f]);
     if(q!=="low"&&i%2===0)rectangle(tone(cloth,.62),x+.01,.08,X-.009,.10,c.z0+f-.003);
   }
   for(const x of [c.x0,c.x1-.044])block(trim,x,0,c.z0,x+.044,c.h,c.z1);
   block(iron,c.x0,c.h-.102,c.z0,c.x1,c.h-.031,c.z1);
   ground(tone(ink,.80),c.x0-.156,c.z0-.21,c.x1+.145,c.z1+.14,.010);
   for(const b of S.rails){
     block(iron,b.x0,.515,b.z0,b.x1,b.h,b.z1);
     for(let x=b.x0+.075;x<b.x1-.032;x+=.52)block(trim,x,0,b.z0,x+.043,.56,b.z1);
     if(q!=="low")block(tone(iron,1.31),b.x0+.011,.684,b.z0-.001,b.x1-.011,.696,b.z0+.003);
   }
   ground(trim,-.71,-.10,.71,.38,.012);
   for(let z=-.075;z<.37;z+=.073)ground(iron,-.687,z,.687,z+.032,.015);
   block(wood,S.shelf.x0,S.shelf.h-.15,S.shelf.z0,S.shelf.x1,S.shelf.h,S.shelf.z1);
   for(const x of [S.shelf.x0,S.shelf.x1-.09])for(const z of [S.shelf.z0,S.shelf.z1-.09])
     block(trim,x,0,z,x+.09,S.shelf.h-.08,z+.09);
   TensionNativeTraces.build(q,quad);
   const witness=S.fixtures.find(f=>f.id==="take");
   block(iron,witness.x-.22,S.shelf.h,witness.z+.012,witness.x+.21,S.shelf.h+.039,witness.z+.30);
   if(!state.filed){
     block(paper,witness.x-.148,S.shelf.h+.045,witness.z+.012,witness.x+.154,S.shelf.h+.06,witness.z+.24);
     if(q!=="low")for(let i=0;i<4;i++)block(ink,witness.x-.097,S.shelf.h+.061,witness.z+.043+i*.04,
       witness.x+.10-i*.012,S.shelf.h+.065,witness.z+.054+i*.04);
   }
   for(const b of S.fixtureBoxes){
     const x=(b.x0+b.x1)*.5,z=(b.z0+b.z1)*.5,y=b.h;
     block(b.id==="rod"?wood:iron,b.x0,0,b.z0,b.x1,y,b.z1);
     block(ink,x-.123,y-.028,z-.12,x+.123,y+.032,z+.12);
     if(b.id==="rod"){
       if(!state.rod)block(brass,x-.078,y+.035,z-.015,x+.078,y+.074,z+.04);
     }else if(b.id==="release")block(brass,x-.078,y+.035,z-.065,x+.066,y+.077,z+.053);
     else{
       block(brass,x-.077,y+.037,z-.043,x+.077,y+.074,z+.004);
       block(brass,x-.077,y+.034,z+.035,x+.077,y+.071,z+.062);
     }
   }
   for(const z of [frontZ,railZ]){
     block(iron,-2.26,beamY,z-.065,2.65,beamY+.087,z+.065);
     for(const x of [-2.22,2.54])block(iron,x,beamY+.065,z-.021,x+.036,2.9,z+.025);
   }
   for(const x of [-.95,1.66]){
     const z=x<0?-.48:1.91;
     block(iron,x-.025,2.47,z-.02,x+.033,2.897,z+.025);
     block(trim,x-.166,2.39,z-.158,x+.170,2.49,z+.158);
     block([.94,.751,.478],x-.11,2.374,z-.10,x+.111,2.408,z+.104);
   }
   strandCoords.forEach((x,i)=>{
     const end=X(T.decoys[i][0]),a=[x,beamY,frontZ],b=[end,beamY-.035,railZ],hook=[x,1.17,frontZ];
     cable(trim,a,b,.016);
     if(i!==t.e.sound){
       cable([.519,.461,.353],a,[x,1.89,frontZ],.014);
       cable(tone(brass,.58),[x-.023,1.84,frontZ+.027],[x-.052,1.74,frontZ+.014],.008);
       cable(tone(brass,.74),[x+.021,1.52,frontZ-.004],hook,.012);
     }
     if(state.attached===i)block(brass,x-.05,1.13,frontZ-.029,x+.061,1.24,frontZ+.038);
   });
   if(q!=="low"){
     for(let i=0;i<(q==="high"?29:13);i++){
       const x=-2.8+(i*71%163)*.025,y=.10+(i*13%51)*.019,sz=.02+(i%4)*.012;
       rectangle(tone([.284,.211,.189],i%7*.14+.57),x,y,wall.z1-.008,x+sz,y+sz*1.5);
     }
   }
 }
 function dynamic(t,quad){
   const {cable}=primitives(quad),a=S.actor(t),x=a.position.x,z=a.position.z,feet=a.feet,slot=t.e.sound;
   cable([.68,.548,.38],[x,beamY+.008,railZ],[x,feet+.51,z],.014);
   const o=strandCoords[slot],front=[o,beamY,frontZ],v=t.motion?.kind==="lure"?t.motion.time:0;
   const wobble=Settings.get("reducedMotion")?0:Math.sin(v*21)*Math.exp(-v*2.8)*.08;
   const mid=[o+wobble,(beamY+1.17)*.5,frontZ+wobble*.47],end=[o,1.17,frontZ];
   cable(brass,front,mid,.012);cable(brass,mid,end,.012);
 }
 const lights=Object.freeze([
   DreamPracticalLight.config({x:-.95,y:2.39,z:-.48,zone:[-3.5,3.5,-3.22,.65],level:.69,phase:.21}),
   DreamPracticalLight.config({x:1.66,y:2.39,z:1.91,zone:[-1.02,3.5,.29,3.02],level:.51,phase:2.1})
 ]);
 const mesh=Object.freeze({layout:S.layout,floor:S.floor,palette:{ground:[.312,.298,.275],wall:[.417,.406,.377],ash:[.276,.272,.254],
   trim:[.277,.25,.218],copper:[.446,.374,.281]},sky:[.037,.035,.032],noBellFixtures:true,panels:{},practicals:lights,
   signature:t=>[t.state.rod,t.state.attached,t.state.latched,t.state.filed,t.e.sound,Settings.get("quality")].join("/"),
   decorate:staticArt,dynamic,contactShadow:true,shadowSize:[.76,.36],spriteSize:[1.01,.96],
   angle:(v,a)=>P.index(v,a,Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches),
   sprite:index=>P.render(index,Settings.get("quality"))});
 return {mesh};
})(TensionShelf,TensionShelfSpatial,TensionSprite);
