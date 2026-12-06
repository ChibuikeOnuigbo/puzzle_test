/* The salvage partition is the world collider, not a backdrop texture. */
"use strict";
const GlassSidingMasonry=(()=>{
 const Q=quality=>quality==="high"?2:quality==="medium"?1:0;
 const grain=(i,j,k=0)=>{const a=(i*73856093^j*19349663^k*83492791)>>>0;return ((a^a>>>13)>>>0)%257/256;};
 const tone=(base,g,d)=>base.map(c=>c*(1+(g-.5)*d));
 function build(block,side,quality,quad){
   const q=Q(quality),[near,far]=block.z,[floor,top]=block.y,extent=block.x[1];
   const light=[.46,.41,.39],mortar=[.265,.254,.248],mineral=[.50,.464,.409],rust=[.365,.202,.143];
   for(const face of [-1,1]){
     const nearWall=(u,y,depth=0)=>[face*(extent+.0007+depth),y,u];
     const r=(c,u,y,v,Y,d)=>quad(c,nearWall(u,y,d),nearWall(v,y,d),nearWall(v,Y,d),nearWall(u,Y,d));
     const poly=(c,a,b,c1,d,deep)=>quad(c,...[a,b,c1,d].map(([z,y])=>nearWall(z,y,deep)));
     r(mortar,near,floor,far,top,0);
     if(!q){
       // Low keeps the large blocks, not the chipped pixels or the mesh.
       for(let j=0;j<8;j++)for(let i=0;i<6;i++){
         const u=near+i*(far-near)/6,y=floor+j*top/8;
         r(tone(light,grain(i,j,face),.34),u+.009,y+.014,u+(far-near)/6-.010,y+top/8-.012,.0008);
       }
       continue;
     }
     const rows=14,dy=top/rows,step=.54;
     for(let j=0;j<rows;j++){
       const yy=floor+j*dy+.009,Y=Math.min(top,floor+(j+1)*dy-.009);
       for(let i=0;i<8;i++){
         const g=grain(i,j,face),z0=near+(i-(j%2)*.5)*step;
         const z=Math.max(near,z0)+.007,Z=Math.min(far,z0+step)-.007;
         if(Z-z<.035)continue;
         const base=tone(light,g,.43),chip=.012+g*.021;
         poly(base,[z+.003,yy],[Z,yy+.003],[Z-chip,Y],[z,Y-.006],.0012);
         poly(tone(base,.84,.35),[z,Y-.022],[Z-chip,Y-.016],[Z-chip,Y],[z,Y-.006],.0016);
         if(q===2&&g>.19&&j!==5&&Z-z>.21){
           const center=z+(Z-z)*(.20+.54*grain(i,j,2)),y=yy+dy*(.28+.42*g);
           poly(tone(base,grain(i,j,3),.49),[center-.05,y],[center+.052,y-.012],[center+.047,y+.008],[center-.022,y+.019],.0019);
         }
       }
     }
     // Water leaks follow gravity, rather than being sprinkled on all planes.
     for(const [i,z] of [near+.44,near+.90,far-.58,far-.23].entries()){
       const ht=top*(.21+grain(i,1,5)*.61),w=.018+grain(i,1,4)*.045;
       poly(tone(i%2?mineral:rust,grain(i,2,8),.28),[z-.004,.19],[z+w*.54,.19],[z+w,ht],[z-.009,ht+.05],.0023);
       if(q===2)poly(tone(mortar,.4,.26),[z+w*.42,.11],[z+w*.61,.11],[z+w*.89,ht-.12],[z+w*.57,ht-.03],.0027);
     }
     // Worn liner on the actor side only; not an occupied walkway or a fake door.
     if(face===side){
       const z=near+.16,Z=near+1.085,lo=.77,hi=2.25;
       const iron=[.266,.281,.279],edge=[.435,.413,.354];
       r(iron,z-.027,lo,z+.03,hi,.0034);r(iron,Z-.03,lo,Z+.027,hi,.0034);
       r(iron,z,lo,Z,lo+.052,.0034);r(iron,z,hi-.053,Z,hi,.0034);
       r(edge,z,hi-.014,Z,hi,.0043);
       for(let i=1;i<(q===2?10:6);i++){
         const u=z+(Z-z)*i/(q===2?10:6);
         r(tone(iron,grain(i,3,4),.43),u-.009,lo+.035,u+.009,hi-.039,.0032);
       }
       for(let y=lo+.144;y<hi-.08;y+=q===2?.136:.233)r(iron,z+.036,y,Z-.03,y+.014,.0033);
     }else{
       // Canvas stays attached to its strip: light and dark folds meet at shared seams.
       const start=near+.11,end=near+1.26,h=2.36,th=.079,segments=q===2?13:8;
       r([.394,.347,.278],start,h-.013,end,h+.025,.004);
       const b=i=>.73+.058*grain(i,1,9)-(i===segments-2?.088:0);
       for(let i=0;i<segments;i++){
         const u=start+(end-start)*i/segments,v=start+(end-start)*(i+1)/segments;
         const mid=(u+v)/2,hem=(b(i)+b(i+1))/2-.025;
         poly(tone([.405,.377,.317],.28+grain(i,4,5)*.26,.45),[u,b(i)],[mid,hem],[mid,h-.020],[u,h],.0039);
         poly(tone([.451,.428,.357],.61+grain(i,4,5)*.18,.42),[mid,hem],[v,b(i+1)],[v,h],[mid,h-.020],.0039);
         if(q===2){
           poly(tone(rust,grain(i,8,9),.49),[u+.008,b(i)+.047],[mid,hem+.021],[mid,hem+th+grain(i,9,1)*.07],[u+.011,b(i)+th],.0043);
         }
         r([.532,.497,.375],u+.008,h-.052,u+.020,h-.008,.0045);
       }
     }
   }
 }
 return {build};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=GlassSidingMasonry;
