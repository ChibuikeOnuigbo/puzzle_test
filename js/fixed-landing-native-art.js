/* World-space iron, sight glasses, and the physical threshold drawn from the walk layout. */
"use strict";
const FixedLandingNativeArt=((F,S)=>{
 const steel=[.37,.387,.354],bronze=[.628,.505,.32],iron=[.269,.266,.225],wood=[.445,.351,.25],
  dark=[.176,.214,.214],hint=[.85,.698,.428],wet=[.260,.482,.381],witness=[.71,.62,.41];
 const lamps=Object.freeze([
   DreamPracticalLight.config({x:-1.34,y:2.58,z:.08,tint:[1,.79,.51],zone:[-3.33,.65,-2.3,2.42],level:.72,phase:.4,steady:true}),
   DreamPracticalLight.config({x:-.42,y:2.57,z:4.56,tint:[.77,1,.9],zone:[-2.33,3.1,3.15,6.7],level:.67,phase:.9,steady:true})
 ]);
 const cylinders=[-2.20,-.84],face=.50,bottom=1.26,span=.90;
 const tint=(c,a)=>c.map(v=>v*a);
 function paint(t,quad){
   const q=Settings.get("quality");
   const front=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const surface=(c,x,z,X,Z,y=.009)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   function box(c,x,y,z,X,Y,Z){
     const p=(i,j,k)=>[i?X:x,j?Y:y,k?Z:z];
     for(const [i,idx]of [
       [[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],
       [[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]],
       [[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]
     ].entries())quad(tint(c,[.92,.70,.8,.78,1.07,.64][i]),...idx.map(a=>p(...a)));
   }
   const pipe=(x,y,z,X,Y,Z)=>box(bronze,x,y,z,X,Y,Z);
   const [cab,latch,table]=S.blocks;
   surface(tint(dark,.71),cab.x0-.11,cab.z0-.10,cab.x1+.11,cab.z1+.08);
   box(steel,cab.x0,.16,cab.z0,cab.x1,cab.h,cab.z1);
   for(const x of [cab.x0+.10,cab.x1-.19])box(iron,x,0,cab.z0+.08,x+.11,.25,cab.z1-.08);
   front(tint(steel,.81),cab.x0+.10,.36,cab.x1-.10,2.17,.528);
   for(const [i,x]of cylinders.entries()){
     const n=bottom+t.e.witness[i]*span;
     box(bronze,x-.227,bottom-.087,face-.054,x+.227,2.229,face+.034);
     front(dark,x-.163,bottom,x+.163,2.185,face-.060);
     // Graduations are mounted to the glass bezel, not a camera-space overlay.
     for(let j=0;j<7;j++){
       const y=1.36+j*.121;
       front(tint(bronze,.90),x-.211,y,x-.168,y+.011,face-.066);
       front(tint(bronze,.90),x+.168,y,x+.211,y+.011,face-.066);
     }
     for(const d of [-1,1]){
       const X=x+d*.182; front(hint,X-.028,n-.011,X+.028,n+.013,face-.078);
     }
     pipe(x-.036,2.201,.609,x+.036,2.60,.683);
     pipe(x-.05,1.114,.611,x+.05,1.274,.677);
   }
   pipe(-2.243,1.101,.60,-.798,1.149,.675);
   if(t.s.bridge)front([.455,.592,.421],-1.96,1.115,-.96,1.138,.591);
   box(tint(iron,.82),latch.x0,0,latch.z0,latch.x1,latch.h,latch.z1);
   for(const f of S.usable.filter(o=>F.settings.includes(o.id)||o.id==="release")){
     const {x,y,z}=f;
     if(t.s.open)continue;
     box(bronze,x-.116,y-.081,z+.010,x+.116,y+.081,z+.136);
     if(f.id==="release")box(iron,x-.053,y-.069,z+.122,x+.053,y-.020,z+.214);
     else box(iron,x-.072,y-.054,z+.132,x+.072,y+.056,cab.z0+.009);
     front(tint(iron,.75),x-.092,y-.054,x+.092,y+.054,z+.005);
     const detent=f.id==="bridge"?(t.s.bridge?1:0):(t.s[f.id]??0),theta=detent*Math.PI/3;
     const dx=Math.cos(theta)*.085,dy=Math.sin(theta)*.085;
     quad(hint,[x-dx+.012,y-dy-.009,z],[x+dx+.012,y+dy-.009,z],
       [x+dx-.012,y+dy+.009,z],[x-dx-.012,y-dy+.009,z]);
   }
   if(q!=="low"){
     for(let i=0;i<24;i++){
       const x=-2.72+(i*39%233)*.01,z=.28+(i*47%60)*.01;
       surface(i%3? [.265,.223,.203]:[.35,.278,.24],x,z,x+.021+(i%4)*.01,z+.015,.012);
     }
     for(let i=0;i<(q==="high"?55:24);i++){
       const x=-2.68+(i*67%230)*.01,y=.48+(i*29%156)*.01;
       if(cylinders.some(w=>Math.abs(x-w)<.24&&y>1.19))continue;
       front(tint(steel,i%4*.12+.61),x,y,x+.032+(i%5)*.009,y+.012,.516);
     }
   }
   const z=2.55;
   for(const [x,X]of [[.66,.755],[2.123,2.216]])box(iron,x,0,z-.02,X,2.56,z+.07);
   box(steel,.66,2.50,z-.018,2.216,2.60,z+.065);
   if(!t.s.open){
     box(tint(steel,.68),.758,.02,z-.047,2.119,2.5,z-.01);
     for(let k=0;k<9;k++)front(tint(bronze,.85),.77,.25+k*.245,2.11,.277+k*.245,z-.054);
   }else{
     surface(tint(bronze,.73),.774,2.55,2.111,3.112,.015);
     for(let i=0;i<6;i++)surface(tint(iron,.74),.777,2.59+i*.085,2.109,2.62+i*.085,.018);
     surface(tint(dark,.69),table.x0-.14,table.z0-.12,table.x1+.13,table.z1+.13);
     box(wood,table.x0,.95,table.z0,table.x1,table.h,table.z1);
     box(tint(wood,.76),table.x0+.07,0,table.z0+.083,table.x0+.22,.958,table.z1-.11);
     box(tint(wood,.76),table.x1-.23,0,table.z0+.083,table.x1-.08,.958,table.z1-.11);
     if(!t.s.filed){
       surface(witness,-1.036,4.98,-.458,5.354,table.h+.016);
       for(let i=0;i<4;i++)surface(tint(witness,.61),-.963,5.025+i*.064,-.547+i*.013,5.041+i*.064,table.h+.020);
     }
     front([.295,.448,.411],.46,1.14,1.84,2.36,6.689);
     const b=[.38,.492,.452];
     front(b,.48,1.17,1.80,1.196,6.673);front(b,.47,1.17,.50,2.37,6.674);
     front(b,1.80,1.17,1.833,2.37,6.674);front(b,.47,2.342,1.83,2.37,6.674);
   }
   // Use the photometric origin as the bulb center; no duplicate offset
   // light or floating support is introduced by the richer shell.
   for(const [i,{x,y,z}]of lamps.entries())CagedPendant.build({x,y,z,q,cool:i===1},quad);
 }
 function moving(t,quad){
   for(const [i,x]of cylinders.entries()){
     const y=bottom+F.drawn(t)[i]*span,z=face-.071;
     quad(wet,[x-.155,bottom,z],[x+.155,bottom,z],[x+.155,y,z],[x-.155,y,z]);
     quad([.383,.617,.456],[x-.155,y,z],[x+.155,y,z],[x+.155,y,z+.035],[x-.155,y,z+.035]);
     quad([.68,.781,.541],[x-.155,y-.009,z-.005],[x+.155,y-.009,z-.005],
       [x+.155,y+.011,z-.005],[x-.155,y+.011,z-.005]);
     quad([.49,.638,.524],[x-.118,bottom,z-.003],[x-.106,bottom,z-.003],[x-.106,y,z-.003],[x-.118,y,z-.003]);
   }
 }
 const mesh=Object.freeze({layout:S.layout,floor:S.floor,palette:{wall:[.435,.44,.388],ground:[.33,.298,.263],ash:[.256,.276,.26],trim:dark,copper:bronze},
   noBellFixtures:true,panels:{},sky:[.039,.046,.041],practicals:lamps,
   decorate:paint,dynamic:moving,signature:t=>[t.s.bridge,t.s.left,t.s.right,t.s.open,t.s.filed,...t.e.witness,Settings.get("quality")].join("/")});
 return {mesh};
})(FixedLanding,FixedLandingWalk);
