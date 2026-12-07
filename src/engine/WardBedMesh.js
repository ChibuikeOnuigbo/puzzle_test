/* Visible geometry is built inside the same envelope used by the ward's
 * collision solver. It does not add collision or change crouch height. */
"use strict";
const WardBedMesh=(()=>{
 const c={seam:[.51,.45,.36],canvas:[.56,.53,.45],sheet:[.59,.58,.50],
   hem:[.31,.34,.34],blue:[.39,.44,.45],rust:[.30,.21,.17],iron:[.30,.30,.27],
   edge:[.49,.49,.40],dark:[.13,.12,.12],pillow:[.65,.61,.51]};
 const mul=(p,v)=>p.map(x=>x*v),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 function draw(q,b,quality){
   const high=quality==="high",low=quality==="low";
   const m=b.parts.find(p=>p.kind==="mattress");let faces=0;
   function add(t,...vs){q(t,...vs);faces++;}
   function cube(t,x0,y0,z0,x1,y1,z1){
     for(const [x,z,u,v] of [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]])
       add(mul(t,z===v ? .86 : .72),[x,y0,z],[u,y0,v],[u,y1,v],[x,y1,z]);
     add(t,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]);
   }
   // Ordered rounded perimeter. Matching rings prevent visible cracks.
   function ring(x0,x1,z0,z1,r,y,steps){
     const corners=[[x1-r,z1-r,0],[x0+r,z1-r,Math.PI/2],[x0+r,z0+r,Math.PI],[x1-r,z0+r,Math.PI*1.5]];
     return corners.flatMap(([x,z,angle])=>Array.from({length:steps},(_,i)=>{
       const a=angle+i/Math.max(1,steps-1)*Math.PI/2;
       return [x+r*Math.cos(a),y,z+r*Math.sin(a)];
     }));
   }
   function rings(x0,x1,z0,z1,y0,y1,top,border,steps=low?2:high?4:3){
     const bevel=low?.037:.062,round=low?.035:.087;
     const h=Math.min(bevel,(y1-y0)*.39);
     const r0=ring(x0+.011,x1-.011,z0+.012,z1-.012,round,y0,steps);
     const r1=ring(x0,x1,z0,z1,round,y0+h,steps);
     const r2=ring(x0,x1,z0,z1,round,y1-h,steps);
     const r3=ring(x0+h,x1-h,z0+h,z1-h,round*.78,y1,steps);
     const center=[(x0+x1)/2,y1,(z0+z1)/2],under=[center[0],y0,center[2]];
     for(let i=0;i<r0.length;i++){
       const n=(i+1)%r0.length,shade=.84+.11*Math.sin(i/r0.length*Math.PI*2);
       add(mul(border,.74),under,r0[n],r0[i],r0[i]);
       add(mul(border,shade*.90),r0[i],r0[n],r1[n],r1[i]);
       add(mul(border,shade),r1[i],r1[n],r2[n],r2[i]);
       add(mix(border,top,.40),r2[i],r2[n],r3[n],r3[i]);
       add(top,center,r3[i],r3[n],r3[n]);
       if(!low){
         const [x,y,z]=r2[i],u=r2[n];
         add(mul(c.seam,shade),[x,y+.001,z],[u[0],y+.001,u[2]],[u[0],y-.008,u[2]],[x,y-.008,z]);
       }
     }
   }
   // Two overlapping bevel rings give worn slate a broad underside
   // shadow. Radii stay inside the moving bed silhouette.
   const shadowOuter=ring(m.x0+.02,m.x1-.02,m.z0+.027,m.z1-.027,.22,.007,low?2:3);
   const shadowInner=ring(m.x0+.12,m.x1-.12,m.z0+.14,m.z1-.14,.16,.008,low?2:3);
   for(let i=0;i<shadowOuter.length;i++){
     const n=(i+1)%shadowOuter.length;
     add([.327,.281,.253],shadowOuter[i],shadowOuter[n],shadowInner[n],shadowInner[i]);
     add([.268,.222,.206],[b.x,.008,b.z],shadowInner[i],shadowInner[n],shadowInner[n]);
   }
   rings(m.x0,m.x1,m.z0,m.z1,m.y0,m.y1,c.sheet,c.canvas);
   const foot=m.z0+.08,head=m.z1-.11;
   const fX=.58,bars=high?3:2;
   for(const dir of [-1,1]){
     const x=b.x+fX*dir;
     for(const z of [foot,head]){
       // Rest on the same mattress footprint. The rail stays above the
       // mattress's hard underside, outside the crouch lane.
       const top=z===head?1.13:.99;
       cube(c.iron,x-.019,m.y0,z-.019,x+.019,top,z+.019);
       cube(c.edge,x-.024,top-.04,z-.024,x+.024,top,z+.024);
     }
   }
   for(const z of [foot,head]){
     const hi=z===head?1.10:.965;
     cube(c.iron,b.x-.582,hi,z-.021,b.x+.582,hi+.026,z+.021);
     for(let i=0;i<bars;i++){
       const x=b.x+(i/(bars-1)-.5)*.77;
       cube(mix(c.iron,c.rust,i%2 ? .25 : .06),x-.012,m.y1-.052,z-.016,x+.012,hi,z+.016);
     }
   }
   for(const s of b.parts.filter(p=>p.kind==="leg")){
     const x=(s.x0+s.x1)*.5,z=(s.z0+s.z1)*.5;
     const w=.049;
     cube(c.iron,x-w,.092,z-w,x+w,s.y1,z+w);
     cube(c.rust,x-.066,.054,z-.056,x+.066,.132,z+.056);
     // Radial wheel with a deterministic flat contact onto the floor.
     const wheelN=low?6:high?12:8,r=.078,side=.048;
     for(let i=0;i<wheelN;i++){
       const v=i*Math.PI*2/wheelN,w=(i+1)*Math.PI*2/wheelN;
       const y=Math.max(.006,r+r*Math.sin(v)),j=Math.max(.006,r+r*Math.sin(w)),a=z+r*Math.cos(v),e=z+r*Math.cos(w);
       add(mul(c.dark,.92-.14*Math.sin(v)),[x-side,y,a],[x+side,y,a],[x+side,j,e],[x-side,j,e]);
       for(const dir of [-1,1])add(c.iron,[x+side*dir,r,z],[x+side*dir,y,a],[x+side*dir,j,e],[x+side*dir,j,e]);
     }
   }
   const rows=low?2:high?9:5,cols=low?2:high?8:4,w=m.x1-m.x0,l=m.z1-m.z0;
   const sx=(i)=>m.x0+w*(.075+.85*i/cols),sz=j=>m.z0+l*(.073+.66*j/rows);
   function fold(x,z){
     const u=(x-b.x)/w,v=(z-b.z)/l;
     return m.y1+.007+.025*(.50+.50*Math.cos(u*21+v*5))*Math.sin((v+.59)*1.9)**2;
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     const x=sx(i),z=sz(j),ex=sx(i+1),ez=sz(j+1),t=.94+.06*Math.sin(i*2.35+j*1.14);
     const top=[x,z,ex,ez];
     add(mul(c.blue,t),[top[0],fold(x,z),top[1]],[ex,fold(ex,z),z],[ex,fold(ex,ez),ez],[x,fold(x,ez),ez]);
   }
   const hem=m.z0+l*.072;
   add(c.hem,[sx(0),fold(sx(0),hem)+.003,hem],[sx(cols),fold(sx(cols),hem)+.003,hem],
     [sx(cols),fold(sx(cols),hem+.019)+.003,hem+.019],[sx(0),fold(sx(0),hem+.019)+.003,hem+.019]);
   if(!low){
     for(let j=1;j<rows;j+=(high?1:2)){
       const z=sz(j),e=z+.008;
       for(let i=0;i<cols;i++){
         const x=sx(i),n=sx(i+1);
         add(mix(c.sheet,c.blue,.45),[x,fold(x,z)+.005,z],[n,fold(n,z)+.005,z],[n,fold(n,e)+.005,e],[x,fold(x,e)+.005,e]);
       }
     }
   }
   const y=m.y1+.008;
   rings(m.x0+.16,m.x1-.16,m.z1-.43,m.z1-.127,y,y+.101,c.pillow,c.seam);
   return faces;
 }
 return Object.freeze({draw});
})();
if(typeof module==="object"&&module.exports)module.exports=WardBedMesh;
