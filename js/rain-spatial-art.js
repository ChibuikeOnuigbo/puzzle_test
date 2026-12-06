/* Weathered court margins: flat materials do not invent collision. */
"use strict";
const RainSpatialArt=(()=>{
 const S=MileOfRainSpatial;
 const palette={ground:[.28,.33,.34],wall:[.35,.43,.45],ash:[.20,.29,.33],trim:[.22,.28,.30],copper:[.36,.44,.44]};
 function decorate(s,quad){
   const band=[.47,.51,.43],wet=[.20,.35,.37],stone=[.34,.40,.38],mark=[.42,.59,.55];
   const floor=(c,x,z,X,Z,h=.009)=>quad(c,[x,h,z],[X,h,z],[X,h,Z],[x,h,Z]);
   // The visible canal is below the stone bank and never counted as floor.
   floor([.13,.26,.31],-5.72,.63,5.72,6.50,-.13);
   for(let i=0;i<17;i++){
     const z=.70+i*.32,x=-5.5+(i*37%9)*.3;
     floor(i%2?[.19,.29,.32]:[.14,.24,.27],x,z,5.51,z+.052,-.123);
   }
   // The shore and cutout-like fir silhouettes are genuinely beyond the
   // rails, never inside a passable room or part of its collision.
   const shore=[.18,.25,.27], trunk=[.18,.23,.23], evergreen=[.13,.23,.24], backFir=[.12,.20,.22];
   floor(shore,-9.20,6.48,9.20,10.6,-.15);
   floor(shore,5.70,2.05,9.20,6.49,-.15);
   floor(shore,-9.20,2.05,-5.70,6.49,-.15);
   function fir(x,z,h,side){
     quad(trunk,[x-.052,-.15,z],[x+.052,-.15,z],[x+.043,h*.72,z],[x-.042,h*.72,z]);
     for(let i=0;i<3;i++){
       const y=h*(.22+.22*i),u=h*(.30-i*.06);
       quad(i%2?backFir:evergreen,[x-u,y,z],[x+u,y,z],[x+(side*.11),y+h*.40,z],[x+(side*.11),y+h*.40,z]);
       quad(backFir,[x,y,z-u*.79],[x,y,z+u*.84],[x,y+h*.43,z+.06],[x,y+h*.43,z+.06]);
     }
   }
   for(let i=0;i<11;i++){
     const x=-7.8+i*1.56,z=7.02+(i*7%5)*.42;
     fir(x,z,2.0+(i*37%7)*.24,i%2?1:-1);
   }
   for(const side of [-1,1])for(let i=0;i<4;i++)fir(side*(6.18+(i*5%4)*.46),2.63+i*.89,2.03+(i*9%5)*.28,side);
   floor(wet,-1.14,-.17,1.14,.19);
   floor(stone,-.14,-1.35,.14,.98,.011);
   for(const side of [-1,1]){
     const branch=side<0?"west":"east",right=side>0,offset=(u,v)=> right?[u,v]:[-v,-u];
     const [a,b]=offset(2.68,3.55),[outside,inset]=offset(2.65,2.70);
     const active=S.branch(s)===branch;
     if(active){
       for(let i=0;i<10;i++){
         const z=.72+i*.37;floor(i%2===0?mark:stone,a,z,b,z+.085);
       }
       floor(wet,a,3.54,b,4.785,.005);
       floor(band,outside,.73,inset,4.76,.018);
       const [x,X]=offset(1.32,2.60);
       floor(mark,x,3.66,X,3.71,.009);floor(mark,x,4.60,X,4.65,.009);
     }else{
       // Water-stained sill where the solid end wall closes the unpoured lead.
       quad(wet,[a,.04,.709],[b,.04,.709],[b,1.08,.709],[a,1.08,.709]);
       for(const y of [.19,.44,.75])quad(stone,[a,y,.705],[b,y,.705],[b,y+.038,.705],[a,y+.038,.705]);
     }
   }
   if(S.branch(s)==="dry")for(let i=0;i<13;i++){
     const z=-2.6+i*.58;floor(stone,-5.10,z,-4.2,z+.12,.011);
   }
   for(let i=0;i<7;i++){
     const x=-1.12+i*.33;
     floor(stone,x,-1.39,x+.20,-1.28);
   }
   // The record shed has a recessed threshold and a permanent sill, with
   // the folio visible only after the chosen crossing is actually traversed.
   if(s.crossed){
     floor(band,-.54,5.81,.54,6.20,.014);
     quad(mark,[-.52,.15,6.16],[-.45,.15,6.16],[-.45,2.31,6.16],[-.52,2.31,6.16]);
     quad(mark,[.45,.15,6.16],[.52,.15,6.16],[.52,2.31,6.16],[.45,2.31,6.16]);
   }
 }
 const world=Object.freeze({...S,palette,sky:[.082,.126,.16],noBellFixtures:true,
   ceiling:room=>room==="workshop",
   wallHeight:(s,room,x,z)=>S.branch(s)===room&&(room==="east"||room==="west")&&z>.68?1.12:2.9,
   decorate});
 return {world};
})();
