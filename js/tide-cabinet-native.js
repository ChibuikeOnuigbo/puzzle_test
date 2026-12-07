"use strict";
const TideCabinetNative=((S,M)=>{
 const wood=[.36,.27,.20],iron=[.26,.32,.32],stone=[.37,.36,.33],brass=[.69,.52,.33],
   screen=[.16,.22,.20],light=[.81,.75,.61],red=[.70,.33,.27];
 const hues=[[.40,.63,.57],[.74,.62,.36],[.52,.64,.83],[.77,.48,.39],[.50,.64,.48]];
 const colors={wood,iron,stone,brass};
 const {peg}=S;
 let spriteCanvas;
 function sprite(){
   if(spriteCanvas)return spriteCanvas;
   const c=spriteCanvas=document.createElement("canvas");c.width=c.height=16;
   const p=c.getContext("2d");
   for(let y=0;y<16;y++)for(let x=0;x<16;x++){
     const d=Math.hypot(x-7.5,y-7.5);
     if(d>7.4)continue;
     p.fillStyle=d>6.4?"#716056":Math.hypot(x-4,y-4)<2.8?"#e7dcbe":
       ((x+y)%3===0?"#b4a28e":"#cbb391");
     p.fillRect(x,y,1,1);
   }
   return c;
 }
 function decorate(s,quad){
   const zFace=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const floor=(c,x,z,X,Z,y=.012)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   function slab(b,c){
     const pt=(x,y,z)=>[x?b.x1:b.x0,y?b.y1:b.y0,z?b.z1:b.z0];
     quad(c,pt(0,1,0),pt(1,1,0),pt(1,1,1),pt(0,1,1));
     quad(c.map(k=>k*.76),pt(0,0,0),pt(1,0,0),pt(1,1,0),pt(0,1,0));
     quad(c.map(k=>k*.69),pt(0,0,1),pt(1,0,1),pt(1,1,1),pt(0,1,1));
     quad(c.map(k=>k*.88),pt(0,0,0),pt(0,0,1),pt(0,1,1),pt(0,1,0));
     quad(c.map(k=>k*.83),pt(1,0,0),pt(1,0,1),pt(1,1,1),pt(1,1,0));
     quad(c.map(k=>k*.58),pt(0,0,0),pt(1,0,0),pt(1,0,1),pt(0,0,1));
   }
   function stroke(c,a,b,w,z){
     const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=-(b[1]-a[1])/l*w,dy=(b[0]-a[0])/l*w;
     quad(c,[a[0]+dx,a[1]+dy,z],[b[0]+dx,b[1]+dy,z],[b[0]-dx,b[1]-dy,z],[a[0]-dx,a[1]-dy,z]);
   }
   function poly(c,x,y,r,n,z,angle=0){
     for(let i=0;i<n;i++){
       const a=angle+i*Math.PI*2/n,b=angle+(i+1)*Math.PI*2/n;
       stroke(c,[x+r*Math.cos(a),y+r*Math.sin(a)],[x+r*Math.cos(b),y+r*Math.sin(b)],r*.15,z);
     }
   }
   function glyph(i,x,y,r,z){
     if(i===0)for(const v of [-.55,0,.55])stroke(hues[i],[x-r,y+v*r],[x+r,y+v*r],r*.13,z);
     else poly(hues[i],x,y,r,[0,4,12,3,4][i],z,i===4?Math.PI/4:Math.PI/2);
   }
   for(const b of S.solids(s))slab(b,colors[b.material]);
   TideWallTraces.build(Settings.get("quality"),quad);
   for(let i=0;i<26;i++){
     const x=.15+i*.30;floor(iron,x,1.04,x+.043,1.44);
     if(x<3.66||x>4.34)floor(treeDull(i),x,-2.08,x+.023,2.08,.010);
   }
   if(s.filed){
     const {z,Z,center}=S.passage;
     for(let i=0;i<5;i++)floor(brass,8.06+i*.20,z+.12,8.105+i*.20,Z-.12,.019);
     slab(S.box("brass",8.35,2.31,center-.17,8.53,2.43,center+.17),brass);
     slab(S.box("brass",8.37,2.285,center-.13,8.51,2.311,center+.13),light);
   }
   function treeDull(i){return i%3===0?[.23,.24,.23]:[.27,.25,.24];}
   function plate(bank,x,span,z){
     zFace(brass,x-.04,.73,x+span+.04,2.19,z);
     zFace(screen,x,.77,x+span,2.15,z+.002);
     const dx=span/5;
     for(let j=0;j<M.lanes;j++)glyph(j,x+span-(j+.5)*dx,2.02,Math.min(.052,dx*.31),z+.008);
     for(let i=0;i<M.rows;i++){
       const y=1.85-i*.16;
       stroke([.40,.43,.38],[x+.04,y+.077],[x+span-.04,y+.077],.007,z+.006);
       for(let j=0;j<M.lanes;j++){
         const a=x+span-(j+.5)*dx;
         if(i%2!==bank){stroke(brass,[a-.035,y],[a+.035,y],.008,z+.01);continue;}
         poly(iron,a,y,.035,8,z+.01);
         if(s.board.holes[i].includes(j)){
           stroke(red,[a-.042,y-.042],[a+.042,y+.042],.009,z+.013);
           stroke(red,[a+.042,y-.042],[a-.042,y+.042],.009,z+.013);
         }
       }
     }
   }
   plate(0,1.04,1.54,-2.166);plate(1,4.40,.60,-2.139);
   const [cx,cy]=peg(0,2),[sx,sy]=peg(6,2);
   zFace(iron,5.27,.55,7.06,2.43,-1.928);
   zFace(screen,5.47,.59,7.02,2.39,-1.924);
   for(let j=0;j<M.lanes;j++)glyph(j,peg(0,j)[0],2.35,.054,-1.910);
   for(let i=0;i<=6;i++){
     for(let j=0;j<M.lanes;j++){
       if((i+j)%2!==0)continue;
       const [x,y]=peg(i,j);
       poly(brass,x,y,.047,8,-1.911);
       if(i===6)continue;
       const d=s.tilt[i],next=j+d;
       if(next<0||next>=M.lanes)continue;
       const [u,v]=peg(i+1,next);
       stroke(s.seated?brass:iron,[x,y-.06],[u,v+.055],.017,-1.900);
     }
   }
   poly(brass,cx,cy,.078,12,-1.9);poly(light,sx,sy,.081,12,-1.9);
   for(const p of S.fittings){
     if(p.name==="bead"&&!s.bead)poly(light,p.x,p.y,.051,8,p.z);
     else if(p.name==="cup"&&!s.cup)slab(S.box("brass",p.x-.11,p.y-.07,p.z-.10,p.x+.11,p.y+.02,p.z+.10),brass);
     else if(p.name.startsWith("flip-")){
       const i=Number(p.name.at(-1)),d=s.tilt[i];
       poly(brass,p.x,p.y,.062,10,p.z-.018);
       stroke(s.seated?light:wood,[p.x,p.y],[p.x-d*.085,p.y+.050],.024,p.z);
     }else if(p.name==="release"){
       slab(S.box("wood",p.x-.16,p.y-.025,p.z-.08,p.x+.16,p.y+.061,p.z+.07),brass);
       for(let i=0;i<s.misses;i++)poly(red,p.x+(i-1)*.082,p.y-.09,.027,6,p.z-.018);
     }
   }
   if(s.filed)zFace(light,sx-.115,sy-.12,sx+.16,sy+.035,-1.89);
   // Source, short wire and the panel it lights stand behind the aperture.
   for(const x of [1.67,6.24]){
     slab(S.box("iron",x-.018,2.44,-.50,x+.018,2.88,-.46),iron);
     slab(S.box("brass",x-.17,2.36,-.65,x+.17,2.49,-.33),brass);
     slab(S.box("brass",x-.13,2.334,-.62,x+.13,2.36,-.36),light);
   }
 }
 const mesh=Object.freeze({...S,noBellFixtures:true,panels:{},decorate,sprite,spriteSize:[.052,.104],
   palette:{ground:[.31,.30,.28],wall:[.36,.33,.34],ash:[.24,.22,.23],trim:[.35,.30,.27],copper:[.53,.44,.32]},
   sky:[.028,.03,.031],
   signature:s=>[s.edition,s.cup,s.bead,s.seated,s.filed,s.misses,s.tilt.join(",")].join("/")});
 function pellet(path,t){
   const points=path?.length?[peg(0,M.start),...path.map((p,i)=>peg(i+1,p))]:[peg(0,M.start)];
   const i=Math.min(points.length-1,Math.floor(t/.148)),next=points[Math.min(points.length-1,i+1)],a=points[i],k=Math.max(0,Math.min(1,t/.148-i));
   const [x,y,z]=a.map((v,j)=>v+(next[j]-v)*k);
   return {room:"tidecabinet",position:{x,z:z+.071},feet:y-.052};
 }
 return {mesh,pellet};
})(TideCabinetSpatial,TideCabinet);
