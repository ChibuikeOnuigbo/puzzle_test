"use strict";
const QuietCircuitNativeArt=((Q,S,K)=>{
 const steel=[.373,.390,.347],stone=[.382,.403,.359],brass=[.571,.447,.299],black=[.18,.197,.166],
   dark=[.279,.246,.198],paper=[.680,.600,.440],rust=[.389,.217,.153];
 const lamps=Object.freeze([
  DreamPracticalLight.config({x:-1.39,y:2.55,z:-1.93,tint:[1,.82,.55],zone:[-3.31,3.18,-3.24,.38],level:.70,phase:.2,steady:true}),
  DreamPracticalLight.config({x:1.44,y:2.59,z:2.43,tint:[1,.73,.53],zone:[-3.3,3.16,.43,4.08],level:.62,phase:1.1,steady:true}),
  DreamPracticalLight.config({x:.64,y:2.56,z:6.92,tint:[.78,.99,.86],zone:[-2.9,3.16,5.07,8.92],level:.58,phase:1.6,steady:true})
 ]);
 const tint=(c,v)=>c.map(x=>x*v);
 function paint(t,quad){
   const q=Settings.get("quality"),detail=q==="low"?8:q==="medium"?13:19;
   const face=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const top=(c,x,z,X,Z,y)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const side=(c,x,y,Y,z,Z)=>quad(c,[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]);
   function box(c,x,y,z,X,Y,Z){
     face(tint(c,.89),x,y,X,Y,z);face(tint(c,.78),x,y,X,Y,Z);
     side(tint(c,.76),x,y,Y,z,Z);side(tint(c,.90),X,y,Y,z,Z);
     top(tint(c,1.09),x,z,X,Z,Y);top(tint(c,.61),x,z,X,Z,y);
   }
   const disk=(x,y,z,r,c)=>{
     for(let i=0;i<detail;i++){
       const a=i*Math.PI*2/detail,b=(i+1)*Math.PI*2/detail,A=[x+r*Math.cos(a),y+r*Math.sin(a),z],B=[x+r*Math.cos(b),y+r*Math.sin(b),z];
       quad(tint(c,.9+.13*Math.sin(a)),[x,y,z],A,B,B);
     }
   };
   const colors={shield:dark,turn:stone,crate:dark,cloth:[.39,.36,.29],rack:steel,bell:steel,desk:dark,baycrate:dark};
   for(const b of S.blocks){
     if(!t.s.balanced&&b.z0>5)continue;
     const {id,x0,x1,z0,z1,h}=b,c=colors[id];
     if(id==="desk"||id==="rack"){
       const lip=id==="desk"?.13:.18;
       box(c,x0,h-lip,z0,x1,h,z1);
       for(const x of [x0+.07,x1-.21])box(tint(c,.80),x,0,z0+.06,x+.15,h-lip,z1-.05);
       box(tint(c,.9),x0+.07,.49,z0+.064,x1-.056,.52,z1-.058);
       top(tint(black,.72),x0-.083,z0-.085,x1+.09,z1+.08,.013);
     }else if(id==="cloth"){
       box(dark,x0,0,z0,x0+.077,2.61,z1);
       box(dark,x1-.077,0,z0,x1,2.61,z1);
       box(brass,x0,2.39,z0-.01,x1,2.46,z1+.01);
       for(let i=0;i<15;i++){
         const x=x0+.07+i*(x1-x0-.14)/15,dx=(x1-x0-.14)/15;
         box(tint(c,.7+(i%4)*.105),x,.04+(i%3)*.023,z0+(i%3)*.025,x+dx+.006,h,z1);
       }
     }else box(c,x0,0,z0,x1,h,z1);
     if(id==="crate"||id==="baycrate"){
       for(let i=0;i<5;i++){
         const y=.14+i*h/5;face(tint(c,1.35),x0+.01,y,x1-.01,y+.021,z0-.004);
       }
       for(const x of [x0+.10,x1-.20])box(tint(brass,.75),x,.095,z0-.04,x+.059,h-.034,z0+.006);
     }
   }
   function mark(id,c,x,y,z,r=.1){
     if(id==="flat"){face(c,x-r,y-r*.53,x+r,y+r*.53,z);return;}
     if(id==="fork"){
       face(c,x-r,y-r*.55,x,y+r*.55,z);
       face(c,x,y+r*.21,x+r,y+r*.55,z);face(c,x,y-r*.55,x+r,y-r*.22,z);return;
     }
     quad(c,[x-r,y-r*.56,z],[x+r,y-r*.56,z],[x+r,y+r*.04,z],[x+r*.48,y+r*.56,z]);
     quad(c,[x-r,y-r*.56,z],[x+r*.48,y+r*.56,z],[x-r,y+r*.56,z],[x-r,y+r*.56,z]);
   }
   box(tint(dark,1.15),-2.78,1.24,-.93,-1.58,1.74,-.894);
   face(paper,-2.73,1.281,-1.63,1.71,-.937);
   face(tint(dark,.9),-2.68,1.385,-1.673,1.400,-.942);
   for(const [i,id]of t.e.slots.entries())mark(id,dark,-2.56+i*.375,1.52,-.942,.105);
   for(const r of [.39,.326,.271])disk(-2.13,1.34,-.452+(r<.35?.012:0)+(r<.30?.012:0),r,r===.326?black:steel);
   for(const [x,y]of [[-2.46,1.34],[-1.80,1.34],[-2.13,1.63],[-2.13,1.04]])disk(x,y,-.423,.023,brass);
   mark(t.e.mark,brass,-2.13,1.36,-.416,.125);
   for(const f of S.usable){
     const {x,y,z,id}=f;
     if(id.startsWith("pin")){
       const i=Number(id.at(-1)),c=t.s.pin===i?brass:black;
       box(c,x-.22,y-.12,z+.006,x+.22,y+.13,z+.058);
       mark(t.e.slots[i],t.s.pin===i?paper:brass,x,y,z-.008);
     }
     if(id==="balance"||id==="distract"){
       box(black,x-.08,y-.12,z+.026,x+.07,y+.025,z+.107);
       box(brass,x-.052,y-.031,z+.012,x+.052,y+.026,z+.041);
     }
     if(id==="file"&&t.s.tag){
       face(tint(brass,.7),x-.16,y-.035,x+.16,y+.075,z-.018);
       if(t.s.recorded)face(paper,x-.08,y-.008,x+.082,y+.053,z-.021);
     }
     if(id==="tag"&&!t.s.tag&&t.s.balanced){
       shaft(x,y,z);
     }
   }
   function shaft(x,y,z){
     top(brass,x-.22,z-.12,x+.20,z+.16,y-.020);
     for(let i=0;i<3;i++)top(tint(black,.81),x-.15,z-.07+i*.047,x+.133,z-.059+i*.047,y-.018);
   }
   if(t.s.balanced){
     for(const x of [.99,2.48])box(tint(brass,.72),x,0,4.055,x+.052,.039,5.109);
     for(let i=0;i<8;i++)top(tint(steel,i%3?.82:1.16),.954,4.09+i*.124,2.59,4.115+i*.124,.023);
     box(steel,.89,2.46,4.055,2.66,2.62,4.14);
   }else{
     face(tint(steel,.77),.92,.018,2.61,2.58,4.018);
     for(let i=0;i<9;i++)face(tint(brass,.91),.928,.18+i*.265,2.59,.203+i*.265,4.01);
   }
   for(const [i,L]of lamps.entries())if(i<2||t.s.balanced)CagedPendant.build({x:L.x,y:L.y,z:L.z,q,cool:i===2},quad);
   if(q!=="low"){
     for(let i=0;i<(q==="high"?102:46);i++){
       const x=-2.78+(i*51%555)*.01,z=.68+(i*91%304)*.01;
       if(S.blocks.some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1))continue;
       top(tint(i%4?dark:rust,.85+(i%4)*.07),x,z,x+.012+i%6*.009,z+.015,.01);
     }
     if(t.s.balanced)for(let i=0;i<14;i++){
       const x=-1.37+(i*19%92)*.01,z=6.701+(i*47%55)*.01;
       top(tint(rust,.73+i%5*.085),x,z,x+.045,z+.016,.012);
     }
   }
 }
 const mesh=Object.freeze({layout:S.layout,floor:S.floor,palette:{wall:stone,ground:[.334,.309,.264],ash:[.216,.238,.213],trim:steel,copper:brass},
  noBellFixtures:true,panels:{},sky:[.037,.048,.043],practicals:lamps,decorate:paint,sprite:K.draw,angle:K.index,
  spriteSize:[.53,1.97],contactShadow:true,shadowSize:[.54,.30],
  signature:t=>[t.s.pin,t.s.balanced,t.s.tag,t.s.recorded,t.e.mark,t.e.side,Settings.get("quality")].join("/")});
 return {mesh};
})(QuietCircuit,QuietCircuitWalk,QuietKeeperSprite);
