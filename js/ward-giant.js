/* Eight views and a distance-driven planted gait. Canvas frames are baked on demand. */
"use strict";
const WardGiant=(()=>{
 const width=92,height=132,frames=new Map();
 const TAU=2*Math.PI,N=12,cycle=.62,pixelsPerMeter=132/2.68;
 const offset=(value,m)=>((value%m)+m)%m;
 function gait(phase){
   const t=offset(Number.isFinite(phase)?phase:0,1);
   const feet=[-1,1].map(side=>{
     const p=offset(t+(side===1?.5:0),1),plant=p<.5;
     // During stance the root advances exactly as this sole moves back.
     const u=(p-.5)*2;
     const depth=plant?cycle*(.25-p):cycle*(-.25+.5*u*u*(3-2*u));
     return {side,depth,lift:plant?0:.153*Math.sin(Math.PI*u),plant};
   });
   return {phase:t,body:-4+4*Math.abs(Math.sin(t*TAU*2)),roll:Math.sin(t*TAU),feet};
 }
 function frameIndex(view,actor,reduce=false){
   const sight=Math.atan2(view.x-actor.position.x,view.z-actor.position.z);
   const yaw=offset(Math.round((sight-actor.facing)*8/TAU),8);
   const distance=actor.distance;
   if(reduce||!Number.isFinite(distance))return yaw;
   const bin=Math.floor(offset(distance/cycle,1)*N);
   return yaw+8*(bin+1);
 }
 function sprite(index,quality="high"){
   const grade=quality==="low"?"low":quality==="medium"?"medium":"high";
   const key=grade+":"+index, high=grade==="high", fine=grade!=="low";
   if(frames.has(key))return frames.get(key);
   const c=document.createElement("canvas");c.width=width;c.height=height;
   const z=c.getContext("2d",{willReadFrequently:true});
   z.imageSmoothingEnabled=false;
   const angle=offset(index,8)*TAU/8,t=Math.sin(angle),co=Math.cos(angle),walk=Math.floor(index/8);
   const pose=walk?gait((walk-1+.5)/N):null, lean=pose?.roll||0, body=pose?.body||0, rows=[];
   let vertical=0;
   const at=([x,y,depth])=>[Math.round(46+x*co+depth*t*1.30),Math.round(132-y-vertical),depth*co-x*t];
   function shape(color,points,ink="#2b2128"){
     const p=points.map(at);rows.push({p,color,ink,depth:p.reduce((n,x)=>n+x[2],0)/p.length});
   }
   function polygon(p,color,stroke){
     z.fillStyle=color;z.beginPath();p.forEach(([x,y],i)=>i?z.lineTo(x,y):z.moveTo(x,y));z.closePath();z.fill();
     if(stroke){z.strokeStyle=stroke;z.lineWidth=1;z.stroke();}
   }
   for(const hand of [-1,1]){
     vertical=0;
     const foot=pose?.feet.find(f=>f.side===hand);
     const x=hand*11,d=(foot?.depth||0)*pixelsPerMeter,bootY=(foot?.lift||0)*pixelsPerMeter,kneeY=21+bootY*.45;
     shape("#413039",[[x-5,49+body,0],[x+6,50+body,0],[x+5,kneeY,d*.54],[x+6,6+bootY,d+2],[x-6,6+bootY,d+2],[x-5,kneeY,d*.54]]);
     shape("#4e403c",[[x-6,bootY,d+9],[x+8,bootY,d+9],[x+8,9+bootY,d-6],[x+4,11+bootY,d-8],[x-6,8+bootY,d-6]]);
     for(const side of [-1,1]){
       const waist=x+side*5,ankle=x+side*5;
       shape("#423039",[[waist,47+body,-6],[waist,49+body,7],[ankle,11+bootY,d+5],[ankle,9+bootY,d-5]]);
       shape("#4e3b39",[[x+side*6,bootY,d-6],[x+side*6,bootY,d+11],[x+side*6,8+bootY,d+9],[ankle,11+bootY,d-6]],"#312831");
     }
     shape("#59463e",[[x-6,9+bootY,d-6],[x+6,9+bootY,d-6],[x+6,7+bootY,d+10],[x-6,7+bootY,d+10]]);

     const a=hand*22,b=hand*29,k=-d*.72;
     vertical=body;
     shape("#655044",[[a,102,0],[b,94,5],[b+hand*3,73,k+4],[b+hand*5,57,k],[b,47,k],[b-hand*5,49,k-2],[a,80,2]]);
     shape("#8b6f63",[[b-hand*5,55,k+2],[b+hand*5,56,k+2],[b+hand*7,47,k-2],[b+hand*3,43,k-3],[b-hand*2,45,k-3]]);
     shape("#514048",[[b+hand*2,93,-5],[b+hand*2,91,7],[b+hand*4,56,k+6],[b+hand*4,56,k-5]]);
     shape("#8b6f63",[[b+hand*4,57,k-4],[b+hand*4,54,k+6],[b+hand*4,45,k+7],[b+hand*4,43,k-1]]);
     // Old cuff binding wraps the wrist; the saturated edge and drop
     // follow this arm's counter-swing instead of the viewer.
     const h=hand>0?"#40272d":"#4b3b31";
     shape(h,[[b-hand*4,57,k+6],[b+hand*5,57,k+6],[b+hand*5,51,k+5],[b-hand*4,51,k+5]],"#35262b");
     if(hand>0){
       shape("#572528",[[b-3,56,k+6],[b+4,54,k+6],[b+5,49,k+4],[b+1,44,k],[b-1,47,k+2]],"#36252a");
       if(fine){
         const q=lean*1.2;
         shape("#832f2d",[[b+3,47,k+1],[b+5,44,k+.8],[b+4+q,38,k+.2],[b+2+q,39,k+.2]],
           "#402629");
         if(high&&lean>.38)shape("#792c2b",[[b+4+q,35,k],[b+4.8+q,33,k+.4],[b+4+q,31,k],[b+3+q,33,k]]);
       }
     }

   }
   vertical=body;
   const coat="#6d504c",far="#3d3039",hem=lean*3;
   for(const sign of [-1,1]){
    shape(sign===1?coat:far,[[-21,102,sign*7],[-12,112,sign*8],[9,112,sign*8],[24,101,sign*9],[17,77,sign*8],
      [26,39+hem,sign*9],[19,24,sign*10],[5,38,sign*14],[-10,25-hem,sign*12],[-25,34,sign*11],[-17,73,sign*8]]);
   }
   for(const side of [-1,1]){
     shape(side===1?"#6e5048":"#473841",[[side*20,101,8],[side*23,101,-8],[side*16,76,-8],[side*25,34,-11],
       [side*25,32,10],[side*16,75,9]]);
   }
   const skin="#977662",orange="#b0967a";
   // A real closed collar links the side silhouette to the shoulders.
   // Its top overlaps the mask; profile views never leave the head floating.
   for(const sign of [-1,1]){
     shape(sign>0?"#51413a":"#3d3338",[[-12,101,sign*7],[-7,114,sign*4],[6,115,sign*4],
        [11,109,sign*6],[10,101,sign*8]],"#322930");
     shape("#51403d",[[sign*8,103,-7],[sign*8,114,-5],[sign*9,115,5],
        [sign*10,108,8],[sign*10,101,7]],"#352930");
   }
   for(const sign of [-1,1]){
    shape(sign===1?skin:"#4d3d42",[[-11,113,sign*5],[-12,124,sign*3],[-6,129,sign*4],[7,127,sign*4],
       [14,120,sign*6],[11,109,sign*8],[3,105,sign*9],[-5,108,sign*8]]);
   }
   for(const side of [-1,1]){
    shape("#67534d",[[side*10,124,-3],[side*14,119,2],[side*13,110,6],[side*9,107,2]],"#422e31");
    shape("#8a6b5a",[[side*8,128,2],[side*12,125,6],[side*13,119,12],[side*12,115,12],
      [side*9,108,9],[side*5,107,2],[side*10,113,-5],[side*12,121,-5]]);

   }
   // Flat ward cap with a dented side. Short brim protrudes in
   // profile, exposing the lowered porcelain jaw in every view.
   for(const side of [-1,1]){
     shape(side>0?"#514239":"#3d3438",[[-11,127,side*5],[-7,131,side*4],[5,131,side*4],
       [12,128,side*6],[9,125,side*7],[-10,125,side*6]],"#2d2530");
   }
   shape("#4f4037",[[-11,126,3],[11,126,4],[13,124,12],[5,122,15],[-8,123,14],[-13,124,10]],"#29232d");
   // Sort larger sections first; face markings are allowed only on the
   // front hemisphere and front edge, never on the back of the cowl.
   rows.sort((a,b)=>a.depth-b.depth).forEach(r=>polygon(r.p,r.color,r.ink));
   const line=(color,points)=>{z.strokeStyle=color;z.lineWidth=1;z.beginPath();points.map(at).forEach(([x,y],i)=>i?z.lineTo(x,y):z.moveTo(x,y));z.stroke();};
   if(co>.02){
    const eyes=co>.5?[-1,1]:[Math.sign(t)*-1];
    for(const n of eyes){
     line("#32252d",[[n*3,118,8],[n*8,119,7]]);
     line(orange,[[n*3,119,8],[n*6,120,8]]);
    }
    line("#503735",[[-7,110,7],[2,109,9],[10,112,8]]);
    line("#3b2e38",[[-13,100,9],[-4,85,10],[18,92,10],[19,80,10]]);
    line("#c2a087",[[-13,99,10],[-3,85,11],[16,90,11]]);
    line("#987262",[[3,111,9],[11,116,8]]);
   }else{
    line("#857168",[[-7,123,-4],[2,122,-5],[10,119,-5]]);
    line("#34292e",[[1,121,-5],[1,110,-6]]);
   }
   const face=co>=0?10:-10;
   for(let n=0;n<(high?17:fine?10:5);n++){
     const x=-17+(n*13)%36,y=42+(n*17)%62;
     line(n%3?"#a38466":"#56404a",[[x,y,face],[x+2+(n%3),y-8,face]]);
   }
   if(fine){
     const cuffFace=co>=0?11:-11;
     for(let k=0;k<(high?14:6);k++){
       const x=-21+(k*11)%42,y=68+(k*7)%14;
       line(k%2?"#a3866c":"#4d3032",[[x,y,cuffFace],[x+2,y-1,cuffFace]]);
     }
     if(co>.54){
       for(const [x,y,span] of [[2,95,13],[4,102,17],[9,92,15],[-3,89,11]]){
         line("#53252c",[[x,y,12],[x-2,y-4,12],[x+1,y-span,13]]);
         if(high)line("#935347",[[x-1,y-2,13],[x-1,y-4,13]]);
       }
     }
   }
   // Texture fills pixels of the fabric and porcelain, not transparent air.
   if(grade!=="low"){
     const img=z.getImageData(0,0,width,height),pixel=img.data;
     for(let y=0;y<height;y++)for(let x=0;x<width;x++){
       const i=(y*width+x)*4;if(!pixel[i+3])continue;
       const grain=(((x*17+y*53)^(y*9+x*13))%29)-14;
       for(let k=0;k<3;k++)pixel[i+k]+=grain;
     }
     z.putImageData(img,0,0);
   }
   frames.set(key,c);return c;
 }
 return {frameIndex,sprite,gait,cycle,poseCount:N+1,frameCount:8*(N+1)};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WardGiant;
