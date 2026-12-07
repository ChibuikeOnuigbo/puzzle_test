/* Stains stay flush with the ward floor. The scattered plaster tops and
 * sides are opaque world geometry, never a camera-facing overlay. */
"use strict";
const WardFloorArt=(()=>{
 const patches=Object.freeze([
   Object.freeze({x:1.67,z:.58,scale:1,lower:false}),
   Object.freeze({x:-1.68,z:3.24,scale:.74,lower:true})
 ]);
 const stain=[[.181,.097,.078],[.233,.104,.087],[.208,.092,.076],[.213,.115,.098]];
 const plaster=[[.35,.32,.26],[.43,.389,.313],[.48,.428,.35],[.32,.28,.24]];
 const seed=(n,m)=>(n*739+m*233+43)%1021/1021;
 const tint=(c,p)=>c.map(v=>v*p);
 function draw(q,quality,crossed){
   let quads=0;
   const emit=(c,...pts)=>{q(c,...pts);quads++;};
   const tier=quality==="high"?2:quality==="medium"?1:0;
   for(const {x,z,scale,lower} of patches){
     if(lower&&!crossed)continue;
     const world=(u,y,v)=>[x+scale*u,y,z+scale*v];
     for(let i=0;i<[6,12,22][tier];i++){
       const t=i/([6,12,22][tier]-1);
       const u=-.40+t*.85,v=-.18+t*.26+(seed(i,1)-.5)*.10,r=.08+seed(i,2)*.06;
       const W=(a,b)=>world(a,.0105,b);
       emit(stain[i%4],W(u-r,v-r*.29),W(u+r,v-r*.17),W(u+r*.75,v+r*.22),W(u-r*.8,v+r*.27));
     }
     for(let i=0;i<[2,5,10][tier];i++){
       const u=(seed(i+7,2)-.5)*1.14,v=(seed(i+3,5)-.5)*.42;
       const w=.042+seed(i+5,6)*.053,d=.024+seed(i+8,3)*.047,h=.021+seed(i,9)*.018;
       const t=plaster[i%4],A=world(u-w,h,v-d*.8),B=world(u+w*.7,h*.84,v-d),C=world(u+w,h*.77,v+d*.72),D=world(u-w*.5,h*.72,v+d);
       const down=pt=>[pt[0],.013,pt[2]];
       emit(t,A,B,C,D);
       if(tier>0)emit(tint(t,.64),D,C,down(C),down(D));
       if(tier>1)emit(tint(t,.52),C,B,down(B),down(C));
     }
   }
   return quads;
 }
 return {draw};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WardFloorArt;
