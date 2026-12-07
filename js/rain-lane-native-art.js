"use strict";
const RainLaneNativeArt=(S=>{
 const stone=[.235,.251,.257],wet=[.183,.28,.328],wood=[.294,.237,.184],iron=[.235,.263,.282],brass=[.594,.442,.283];
 const V=(x,y,z)=>[x,y,z],use=(c,m)=>c.map(v=>Math.max(0,Math.min(1,v*m)));
 const plate=(q,c,a,b,d,e)=>q(c,a,b,d,e);
 function surf(q,c,x,X,z,Z,y){
  plate(q,c,V(x,y,z),V(X,y,z),V(X,y,Z),V(x,y,Z));
 }
 function box(q,c,b,y=0){
  const {x0:a,x1:x,z0:z,z1:v,h}=b;
  surf(q,use(c,1.14),a,x,z,v,h);
  plate(q,use(c,.89),V(a,y,z),V(x,y,z),V(x,h,z),V(a,h,z));
  plate(q,use(c,.62),V(a,y,v),V(x,y,v),V(x,h,v),V(a,h,v));
  plate(q,use(c,.79),V(a,y,z),V(a,y,v),V(a,h,v),V(a,h,z));
  plate(q,use(c,.74),V(x,y,z),V(x,y,v),V(x,h,v),V(x,h,z));
 }
 const B=(x0,x1,z0,z1,h)=>({x0,x1,z0,z1,h});
 function stand(q,c,a,b,z,y,h){
  plate(q,c,V(a,y,z),V(b,y,z),V(b,h,z),V(a,h,z));
 }
 function tube(q,c,a,b,n,bulge=.054){
  const up=a[1]===b[1],len=Math.hypot(b[0]-a[0],b[2]-a[2])||1;
  const tangent=up?[(a[2]-b[2])/len,0,(b[0]-a[0])/len]:[1,0,0],bit=up?[0,1,0]:[0,0,1];
  const ring=(p,t)=>p.map((v,i)=>v+bulge*(Math.cos(t)*tangent[i]+Math.sin(t)*bit[i]));
  for(let j=0;j<n;j++){
   const t=j*Math.PI*2/n,u=(j+1)*Math.PI*2/n;
   const col=use(c,.78+.23*Math.cos(t-.8));
   plate(q,col,ring(a,t),ring(a,u),ring(b,u),ring(b,t));
  }
 }
 function moon(q){
  const x=2.26,y=5.1,z=11.5,r=.39;
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,b=(i+1)*Math.PI/8,t=i<9?1:.94;
   plate(q,use([.61,.70,.72],t),V(x,y,z),V(x+Math.cos(a)*r,y+Math.sin(a)*r,z),V(x+Math.cos(b)*r,y+Math.sin(b)*r,z),V(x,y,z));
  }
 }

 function skin(q,quality){
  const {x0:a,x1:b,z0:c,z1:d}=S.hall,H=2.96;
  surf(q,use(stone,.88),a,b,c,d,0);
  const course=quality==="low"?1.12:.65;
  for(let n=0,z=c;z<d;n++,z+=course){
   const Z=Math.min(d,z+course-.015),offset=(n%2)*.23;
   for(let i=0,x=a-offset;x<b;i++,x+=.64){
    const X=Math.min(b,x+.628),l=Math.max(x,a);
    if(X>l)surf(q,use(stone,.86+((n*17+i*19)%13)*.014),l,X,z+.01,Z,.003);
   }
  }
  for(const x of [a,b]){
   plate(q,stone,V(x,0,c),V(x,0,d),V(x,H,d),V(x,H,c));
   for(const y of [.35,.81,1.29,1.79,2.27,2.77])
    plate(q,use(stone,.70),V(x*.999,y,c),V(x*.999,y,d),V(x*.999,y+.016,d),V(x*.999,y+.016,c));
  }
  stand(q,use(stone,.81),a,-.68,c,0,H);stand(q,use(stone,.84),.68,b,c,0,H);
  stand(q,use(stone,.77),-.68,.68,c,2.23,H);
  const farther=c-.42;
  stand(q,[.288,.222,.172],-.69,.69,farther,0,2.23);
  surf(q,use(brass,.66),-.69,.69,farther,c+.17,.016);
  for(const x of [-.72,.63])box(q,wood,B(x,x+.09,c-.07,c+.12,2.26));
  box(q,wood,B(-.72,.72,c-.07,c+.12,2.30),2.23);
  for(const z of [c+.02,-2.91,-2.21])box(q,wood,B(a,b,z,z+.19,2.92),2.67);
  surf(q,use(wood,.73),a,b,c,-2.12,2.76);
  stand(q,use(stone,.9),a,b,d,0,2.61);
  moon(q);
  for(const [x,z,w,y] of [[-5.75,8.5,2.22,4.08],[-3.6,7.7,2.23,3.78],[.9,7,1.58,3.98],[2.44,9.1,2.45,4.22]]){
   const deep=use(stone,.68);
   stand(q,deep,x,x+w,z,2.08,y);
   plate(q,use(deep,.79),V(x-.13,y,z),V(x+w+.14,y,z),V(x+w*.52,y+.54,z),V(x+w*.49,y+.54,z));
   for(let i=0;i<2;i++)stand(q,use(brass,.43),x+.39+i*.58,x+.61+i*.58,z-.02,y-.58,y-.27);
  }
  for(const [x,X,h] of [[a,-2.33,3.52],[-2.33,-.83,3.1],[.91,2.53,3.26],[2.53,b,3.64]])
   stand(q,use(stone,.85),x,X,d,2.58,h);
  for(const b of S.blocks){
   const paint=b.kind==="wall"?strokeStone(quality):b.kind==="drums"?iron:wood;
   box(q,paint,b);
   if(b.kind==="wall"){
    box(q,use(paint,.97),B(b.x0-.05,b.x1+.05,b.z0-.055,b.z1+.055,b.h+.069),b.h);
    for(const y of [.27,.62,.97]){
     stand(q,use(paint,.59),b.x0,b.x1,b.z0-.002,y,y+.016);
     for(const x of [b.x0-.001,b.x1+.001]){
      plate(q,use(paint,.72),V(x,y,b.z0),V(x,y,b.z1),V(x,y+.012,b.z1),V(x,y+.012,b.z0));
      for(let i=0;i<(quality==="low"?3:7);i++){
       const z=b.z0+.22+i*(quality==="low"?1.21:.55)+(y>.6?.22:0);
       if(z+.014<b.z1)plate(q,use(paint,.78),V(x,y,z),V(x,y,z+.014),V(x,y+.33,z+.014),V(x,y+.33,z));
      }
     }
    }
    const band=b.z0-.022;
    stand(q,use([.332,.377,.351],.76),b.x0+.052,b.x1-.051,band,.042,.092);
    stand(q,use(paint,.92),b.x0+.053,b.x1-.052,band,1.21,1.235);
   }else{
    for(const y of [.28,.61,1.11])box(q,use(paint,.73),B(b.x0-.01,b.x1+.01,b.z0-.02,b.z1+.02,y+.035),y);
   }
  }
  for(const x of [-1.63,1.63]){
   const z=-1.17;
   surf(q,[.114,.142,.162],x-.68,x+.68,z,z+.67,.011);
   for(let j=0;j<(quality==="low"?5:8);j++){
    const edge=x-.57+j*(quality==="low"?.27:.158);
    box(q,iron,B(edge,edge+.071,z+.02,z+.65,.046),.012);
   }
   surf(q,iron,x-.68,x+.68,z,z+.037,.045);
  }
  box(q,wood,B(-.63,.67,d-.35,d-.105,1.25),.73);
  box(q,use(brass,.69),B(-.215,.36,d-.39,d-.34,1.20),1.087);
  // A single fixed support for the swivelling outlet, so neither rain hood floats.
  box(q,iron,B(.62,.72,-2.77,-2.63,2.81),.10);
  box(q,brass,B(.57,.77,-2.78,-2.62,1.60),1.46);
  stand(q,use(stone,.84),-.39,.35,d-.048,1.48,1.62);
  function strokeStone(q){return q==="low"?use(stone,.94):[.234,.265,.275];}
 }
 function weather(s,add,q,steady){
  const x=s.lane===0?-1.62:1.62,seed=steady?0:(Math.round(s.seconds*12)%71);
  // World-space runoff and rail connections use the same side as the
  // rule engine. Angled plates illustrate a moving stream without particles becoming clues.
  const sides=q==="high"?10:q==="medium"?8:6;
  tube(add,iron,V(.67,2.48,-2.69),V(x,2.48,-2.69),sides,.071);
  tube(add,iron,V(x,2.48,-2.69),V(x,2.48,-1.17),sides,.070);
  tube(add,use(iron,1.30),V(x,2.52,-1.17),V(x,2.31,-1.17),sides,.083);
  for(const z of [-1.54,-.82,-.06,.68,1.41]){
   surf(add,use(wet,1.02+((seed+Math.round(z*8))%3)*.03),x-.70,x+.71,z,z+.60,.009);
   surf(add,use(wet,1.41),x-.35,x+.48,z+.10,z+.132,.010);
  }
  const drops=q==="high"?29:q==="medium"?18:10;
  for(let j=0;j<drops;j++){
   const a=x-.66+((j*43)%139)/105,z=-1.55+((j*73)%341)/109,y=.15+((j*37+seed*9)%238)/100;
   const drift=steady?.015:.03;
   plate(add,use(wet,1.53+(j%6)*.08),V(a,y,z),V(a+.013,y,z),V(a+drift+.013,y+.162,z),V(a+drift,y+.172,z));
  }
  if(!s.kept)box(add,[.72,.59,.39],B(.04,.29,S.hall.z1-.43,S.hall.z1-.365,1.202),1.174);
 }
 const frames=new Map();
 function sprite(index){
  if(frames.has(index))return frames.get(index);
  const c=document.createElement("canvas");c.width=44;c.height=83;
  const g=c.getContext("2d"),front=[0,1,7].includes(index),left=index>4,d=index===0||index===4?0:left?-3:3;
  const polygon=(inks,pts)=>{g.fillStyle=inks;g.beginPath();for(const [i,[x,y]] of pts.entries())if(i)g.lineTo(x,y);else g.moveTo(x,y);g.closePath();g.fill();};
  const R=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h);};
  polygon("#151b23",[[19,14],[28,14],[33,28],[37,63],[33,66],[30,57],[31,79],[24,80],[22,73],[17,81],[11,80],[12,56],[8,68],[4,63],[9,34],[13,22]]);
  polygon("#242c34",[[14,29],[24,23],[29,31],[32,64],[26,63],[25,75],[16,76],[13,65]]);
  polygon("#2e353f",[[15+d,12],[16+d,7],[24+d,4],[31+d,8],[32+d,17],[29+d,22],[16+d,24],[12+d,20]]);
  polygon(front?"#191e25":"#323b43",[[17+d,10],[25+d,10],[29+d,15],[27+d,20],[19+d,21],[16+d,17]]);
  if(front){R("#988464",20+d,15,7,1);R("#656256",24+d,16,2,1);}
  R("#42494c",17,35,2,15);R("#35454d",22,57,2,13);R("#313942",27,45,2,12);
  frames.set(index,c);return c;
 }
 function mesh(q,steady){
  const sky=[.037,.063,.085],lit=[{x:-.88,y:2.54,z:-2.95,zone:[-3.63,3.63,-3.86,-.45],axis:[.1,-1,.14],level:.47,phase:.44,steady:true,tint:[1,.76,.52]},
    {x:.90,y:2.62,z:2.7,zone:[-3.63,3.63,-1.5,3.86],axis:[-.27,-1,-.19],level:.46,phase:.33,steady:true,tint:[.45,.68,1]}].map(DreamPracticalLight.config);
  return {sky,practicals:lit,noBellFixtures:true,carriedLamp:"torch",lampBoxes:S.blocks,lampFootprint:(x,z)=>S.floor(x,z,.045),
   practicalBlockers:S.blocks.map(b=>({...b,y0:0,y1:b.h})),
   sprite,spriteSize:[.54,1.95],contactShadow:true,shadowSize:[.34,.21],
   angle(v,b){return ((Math.round((Math.atan2(v.x-b.position.x,v.z-b.position.z)-b.facing)*4/Math.PI)%8)+8)%8;},
   signature:()=>0,buildMesh(){
    let pos=[],color=[];
    skin((c,a,b,d,e)=>{for(const p of [a,b,d,a,d,e]){pos.push(...p);color.push(...c);}},q);
    return {pos:new Float32Array(pos),color:new Float32Array(color)};
   },
   dynamicQuads:86,dynamicSignature:s=>[s.lane,s.kept,steady?0:Math.round(s.seconds*12)].join("/"),
   dynamic:(s,add)=>weather(s,add,q,steady)
  };
 }
 return Object.freeze({mesh});
})(RainLaneSpace);
