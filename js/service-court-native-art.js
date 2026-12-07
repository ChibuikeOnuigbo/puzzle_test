"use strict";
const ServiceCourtNativeArt=(()=>{
 const S=ServiceCourtSpatial,C=ServiceCourt;
 const stone=[.38,.41,.44],oak=[.53,.38,.27],iron=[.33,.36,.36],reed=[.54,.43,.32],
   warm=[.66,.49,.30],chalk=[.63,.52,.42],black=[.12,.17,.23],rust=[.49,.29,.26];
 const adjust=(c,k)=>c.map(v=>v*k);
 function decorate(s,quad){
   const slab=(b,c)=>{
     const p=(x,y,z)=>[x?b.x1:b.x0,y?b.y1:b.y0,z?b.z1:b.z0];
     quad(c,p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1));
     quad(adjust(c,.56),p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0));
     quad(adjust(c,.82),p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1));
     quad(adjust(c,.70),p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0));
     quad(adjust(c,.68),p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0));
   };
   const floor=(c,x,z,X,Z,y=.01)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const front=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const box=(x,y,z,X,Y,Z)=>S.box("art",x,y,z,X,Y,Z);
   for(let z=.04,i=0;z<6.76;z+=.44,i++)for(let j=0;j<14;j++){
     const x=-4.68+j*.668+(i%2?.15:0);
     if(x<4.64)floor(adjust(stone,.72+(i*13+j*77)%39/100),x,z,Math.min(x+.642,4.70),z+.421);
   }
   for(const b of S.solids(s))slab(b,b.name==="oak"?oak:b.name==="screen"?reed:b.name==="iron"?iron:stone);
   const panel=S.screen(s);
   for(let j=0;j<17;j++){
     const x=panel.x0+.022+j*(panel.x1-panel.x0-.04)/17;
     front(j%3?adjust(reed,.69):adjust(reed,1.15),x,0.07,x+.017,2.25,panel.z1+.004);
   }
   front(oak,panel.x0,2.25,panel.x1,2.35,panel.z1+.006);
   front(oak,panel.x0,.01,panel.x1,.11,panel.z1+.006);
   for(let j=0;j<22;j++){
     const x=-4.69+j*.426,y=2.85+(j%2)*.025;
     front(adjust(iron,.92+j%3*.12),x,y,x+.402,y+.149,-.246);
   }
   if(Settings.get("quality")!=="low"){
     const x=2.58,y=3.94,z=-.58;
     for(let i=0;i<16;i++){
       const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
       quad([.84,.9,.99],[x,y,z],[x+.235*Math.cos(a),y+.235*Math.sin(a),z],[x+.235*Math.cos(b),y+.235*Math.sin(b),z],[x,y,z]);
     }
   }
   const lamp=s.edition.lamp;
   if(s.screen>=0){
     const a=z=>lamp+(panel.x0-lamp)*z/C.screenZ,b=z=>lamp+(panel.x1-lamp)*z/C.screenZ;
     for(let z=C.screenZ;z<6.65;z+=.17){
       const Z=Math.min(6.68,z+.171), clip=x=>Math.max(-4.71,Math.min(4.71,x));
       quad(black,[clip(a(z)),.016,z],[clip(b(z)),.016,z],[clip(b(Z)),.016,Z],[clip(a(Z)),.016,Z]);
     }
   }
   for(let row=0;row<9;row++)for(let j=0;j<15;j++){
     const x=-4.68+j*.642+(row%2?.22:0),y=.18+row*.284;
     if(x>4.61)continue;
     // Material geometry is flush with the existing collision wall.
     const c=adjust(row%3===0?[.42,.36,.34]:[.39,.35,.34],.82+((j*31+row*19)%27)/100);
     front(c,x,y,Math.min(x+.628,4.71),y+.267,-.271);
     if(j%3===0&&x<4.2)front(adjust(c,1.17),x+.024,y+.247,x+.531,y+.253,-.269);
   }
   for(let j=0;j<7;j++){
     const x=3.12+j*.17;
     front(adjust(iron,.8),x,.16,x+.032,2.28,-.245);
   }
   front(adjust(iron,1.11),3.03,.87,4.25,.913,-.238);
   front(adjust(iron,1.11),3.03,1.77,4.25,1.813,-.238);
   slab(box(lamp-.015,1.79,-.23,lamp+.015,2.49,-.186),iron);
   slab(box(lamp-.145,1.82,-.22,lamp+.145,2.13,.075),warm);
   front([.94,.72,.45],lamp-.104,1.875,lamp+.104,2.063,.084);
   front(iron,lamp-.010,1.84,lamp+.010,2.108,.089);
   for(let i=0;i<C.lanes.length;i++){
     const x=C.lanes[i],real=i===s.edition.trail;
     for(let j=0;j<(real?8:4);j++){
       const z=5.42-j*.34,off=j%2?.08:-.08;
       if(real){
         floor(chalk,x+off-.041,z,x+off+.038,z+.078,.022);
         floor(adjust(chalk,.78),x+off-.029,z+.102,x+off+.026,z+.144,.023);
       }else floor(adjust(stone,1.29),x+.03,z,x+.13,z+.018,.019);
     }
   }
   for(const f of S.controls){
     front(iron,f.x-.102,1.39,f.x+.102,1.64,f.z-.009);
     front(warm,f.x-.082,1.49,f.x+.081,1.56,f.z-.004);
   }
   const h=S.target(s);
   slab(box(h.x-.16,.86,h.z-.098,h.x+.16,1.56,h.z-.046),oak);
   slab(box(h.x-.19,1.53,h.z-.114,h.x+.19,1.59,h.z+.012),iron);
   if(!s.filed){
     front(rust,h.x-.15,1.32,h.x+.15,1.51,h.z-.022);
     front(adjust(rust,1.36),h.x-.11,1.45,h.x+.115,1.467,h.z-.019);
   }
 }
 const mesh=Object.freeze({layout:S.layout,floor:S.floor,noBellFixtures:true,panels:{},ceiling:()=>false,decorate,
   palette:{ground:[.28,.30,.33],wall:[.36,.33,.32],trim:[.29,.29,.28],copper:[.32,.29,.25]},
   sky:[.061,.086,.143],signature:s=>[s.edition.trail,s.edition.lamp,s.screen,s.filed].join("/")});
 function lit(e){
   return {...mesh,practicals:[
     DreamPracticalLight.config({x:e.lamp,y:2.02,z:.10,zone:[-4.70,4.70,-.26,2.81],level:.89,phase:0}),
     DreamPracticalLight.config({x:-3.68,y:2.51,z:6.39,zone:[-4.70,4.70,3.13,6.86],level:.36,phase:.3})
   ]};
 }
 return {lit};
})();
