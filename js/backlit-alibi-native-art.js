/* The tabletop and projected plate share the actual walkable studio. */
"use strict";
const BacklitAlibiNativeArt=((M,S)=>{
 const tone=(c,n)=>c.map(x=>x*n);
 const iron=[.46,.393,.32],oak=[.44,.326,.229],ink=[.251,.204,.189],brass=[.69,.552,.37],paper=[.75,.65,.46],
   dim=[.36,.377,.376],light=[.68,.59,.44],shadowInk=[.246,.226,.22];
 const mounted=Object.freeze([DreamPracticalLight.config({x:2.55,y:2.53,z:1.16,zone:[.7,3.55,-.2,2.72],level:.53,phase:.7})]);
 const lampVariants=new Map(M.detents.flatMap(i=>[false,true].map(on=>{
   const [x,y,z]=M.lamp({lamp:i});
   return [i+"/"+on,[mounted[0],DreamPracticalLight.config({x,y,z,axis:[-x*.14,-.08,1],tint:[1,.70,.42],level:on?.79:0,phase:i,
     zone:[-3.56,3.56,-2.64,2.72],steady:true})]];
 })));
 const floor=S.floor,layer=M.wall;
 function paint(g,q,quad){
   const s=g.s;
   function slab(c,x,y,z,X,Y,Z){
     const v=(i,j,k)=>[i?X:x,j?Y:y,k?Z:z];
     const planes=[[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],
       [[1,0,0],[1,0,1],[1,1,1],[1,1,0]],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]];
     planes.forEach((indices,i)=>quad(tone(c,[.87,.82,.86,.77,1.12,.68][i]),...indices.map(p=>v(...p))));
   }
   const screen=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const grounds=(c,x,z,X,Z,y=.007)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const cap=(c,points,z)=>{const p=points.map(([x,y])=>[x,y,z]);for(let i=1;i<p.length-1;i++)quad(c,p[0],p[i],p[i+1],p[i+1]);};
   function outline(points,c,dash,zz){
     for(let i=0;i<points.length;i++){
       const [x,y]=points[i],[X,Y]=points[(i+1)%points.length],L=Math.hypot(X-x,Y-y),parts=Math.ceil(L/dash);
       for(let j=0;j<parts;j++){
         const t=j/parts,u=(j+.59)/parts,w=.014;
         const nx=(Y-y)/L*w,ny=(x-X)/L*w;
         quad(c,[x+t*(X-x)+nx,y+t*(Y-y)+ny,zz],[x+u*(X-x)+nx,y+u*(Y-y)+ny,zz],
           [x+u*(X-x)-nx,y+u*(Y-y)-ny,zz],[x+t*(X-x)-nx,y+t*(Y-y)-ny,zz]);
       }
     }
   }
   for(let i=0;i<9;i++)for(let j=0;j<12;j++){
     const x=-3.55+i*.789,z=-3.24+j*.495,v=((i*37+j*53)%17)*.007;
     grounds([.31+v,.289+v,.265+v],x,z,Math.min(x+.77,3.55),Math.min(z+.477,2.70));
   }
   // The corridor is actually open. These cheeks are on the existing jamb.
   for(const x of [-.65,.65]){
     const a=x<0?x-.07:x,b=x<0?x:x+.07;
     slab(iron,a,0,-3.38,b,2.52,-3.15);
     slab(oak,a,0,-3.28,b,.11,-3.13);
   }
   slab(iron,-.70,2.45,-3.38,.70,2.57,-3.14);
   slab(ink,-.65,2.56,-3.33,.65,2.9,-3.16);
   grounds(brass,-.596,-3.285,.596,-3.232,.01);
   slab(ink,-.68,2.11,-3.19,-.44,2.24,-3.08);
   slab(paper,-.65,2.132,-3.089,-.47,2.21,-3.077);
   // Frame and backing. Painter never overwrites the physical screen depth.
   screen(iron,-3.373,.389,3.373,2.849,layer-.014);
   screen(s.armed?[.728,.64,.474]:[.535,.542,.513],-3.338,.422,3.338,2.822,layer-.021);
   if(q!=="low")for(let i=0;i<34;i++){
     const x=-3.22+(i*173%648)*.01,y=.52+(i*47%211)*.01,w=i%4*.03+.019;
     screen(tone([.54,.499,.402],s.armed?1.15:.81),x,y,x+w,y+.013,layer-.022);
   }
   const targets=M.marks(g.e);
   for(let i=0;i<2;i++){
     if(s.armed)cap(shadowInk,M.cast(i,s),layer-.031-i*.001);
     outline(targets[i],i===0?[.89,.746,.51]:[.748,.835,.738],i===0?.114:.066,layer-.039-i*.001);
   }
   const [lx,ly,lz]=M.lamp(s);
   slab(iron,-.56,2.54,lz-.055,.56,2.65,lz+.056);
   for(const x of [-.44,.44])slab(iron,x-.027,2.61,lz-.026,x+.027,2.895,lz+.026);
   slab(brass,lx-.092,2.52,lz-.085,lx+.092,2.63,lz+.086);
   slab(iron,lx-.025,ly+.08,lz-.023,lx+.025,2.53,lz+.026);
   slab(ink,lx-.125,ly-.089,lz-.091,lx+.125,ly+.146,lz+.07);
   slab(s.armed?[.97,.762,.449]:[.47,.446,.385],lx-.087,ly-.057,lz+.073,lx+.087,ly+.104,lz+.091);
   const physical=S.blocks(s);
   for(const [i,f] of [0,1].entries()){
     const [x,y,z]=M.body(i,s),p=M.iron(i,s),box=physical.find(b=>b.id===(i===0?"form-a":"form-b"));
     grounds(tone(ink,.69),x-.36,z-.27,x+.36,z+.25,.009);
     slab(iron,box.x0,0,box.z0,box.x1,.145,box.z1);
     slab(iron,x-.038,.14,z-.054,x+.038,y-.125,z+.055);
     cap(iron,p,z-.038);cap(tone(iron,.83),p,z+.04);
     for(let j=0;j<p.length;j++){
       const [a,b]=p[j],[A,B]=p[(j+1)%p.length];
       quad(tone(iron,(j%3)*.10+.75),[a,b,z-.038],[A,B,z-.038],[A,B,z+.04],[a,b,z+.04]);
     }
     if(q!=="low")slab(tone(brass,.85),x-.06,y-.13,z-.047,x+.06,y-.10,z-.04);
   }
   for(const f of S.fittings){
     const {x,y,z,id}=f,foot=physical.find(b=>b.id===id);
     grounds(tone(ink,.68),x-.17,z-.15,x+.17,z+.157,.01);
     slab(id==="take"?oak:iron,foot.x0,0,foot.z0,foot.x1,foot.h,foot.z1);
     slab(ink,x-.112,y-.074,z-.123,x+.112,y-.014,z+.126);
     const value=id==="lamp"?s.lamp:id==="a"?s.a:id==="b"?s.b:0;
     slab(id==="arm"&&s.armed?light:brass,x-.061+value*.032,y-.017,z-.068,x+.061+value*.032,y+.024,z+.071);
     if(id==="take"&&s.printed&&!s.filed){
       slab(paper,x-.141,y-.018,z-.102,x+.142,y+.006,z+.138);
       for(let k=0;k<(q==="high"?4:2);k++)slab(ink,x-.099,y+.007,z-.06+k*.032,x+.087-k*.016,y+.010,z-.050+k*.032);
     }
   }
   // The weight of the wire runs to the side switch, not across the aperture.
   if(q!=="low"){
     slab(ink,2.78,1.22,2.64,3.43,1.25,2.68);
     slab(ink,3.4,.03,2.64,3.43,1.22,2.68);
     for(let i=0;i<15;i++){
       const x=2.61+i*.048,z=-2.6+(i*125%198)*.01,r=.016+(i%3)*.009;
       grounds(tone([.284,.249,.226],i%3*.19+.69),x,z,x+r*3,z+r,.013);
     }
   }
 }
 const layout=S.layout;
 const mesh=Object.freeze({layout,floor,palette:{ground:[.32,.30,.27],wall:dim,ash:[.27,.264,.258],trim:ink,copper:[.427,.356,.282]},
   sky:[.041,.039,.043],noBellFixtures:true,panels:{},practicals:lampVariants.get("0/false"),
   activePracticals:g=>lampVariants.get(g.s.lamp+"/"+g.s.armed),
   decorate:(g,out)=>paint(g,Settings.get("quality"),out),
   signature:g=>[g.s.lamp,g.s.a,g.s.b,g.s.armed,g.s.printed,g.s.filed,g.e.lamp,g.e.a,g.e.b,Settings.get("quality")].join("/")});
 return {mesh,paint};
})(BacklitAlibi,BacklitAlibiSpatial);
