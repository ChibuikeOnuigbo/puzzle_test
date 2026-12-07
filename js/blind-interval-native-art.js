/* Press, structure and lighting in the same coordinate system as the body. */
"use strict";
const BlindIntervalNativeArt=((F,S)=>{
 const wall=[.39,.411,.377],steel=[.401,.397,.332],iron=[.24,.25,.223],groove=[.143,.158,.141],
  bronze=[.61,.471,.293],bright=[.84,.678,.42],paper=[.682,.591,.417],rust=[.36,.203,.147];
 const lamps=Object.freeze([
   DreamPracticalLight.config({x:-.86,y:2.53,z:-.14,tint:[1,.78,.53],zone:[-3.22,2.83,-2.87,1.89],level:.78,phase:.2,steady:true}),
   DreamPracticalLight.config({x:.44,y:2.55,z:4.90,tint:[.83,1,.87],zone:[-2.49,3.19,3.10,6.43],level:.68,phase:1.6,steady:true})
 ]);
 const tint=(c,f)=>c.map(v=>v*f),zTop=S.layout[2].z0,zBottom=S.layout[2].z1;
 const inserts=Object.freeze({
  short:[[-.132,-.057,.030,.058],[.030,-.034,.071,.036]],
  fork:[[-.132,-.062,.034,.061],[.034,.022,.13,.061],[.034,-.062,.13,-.023]],
  long:[[-.164,-.014,.088,.014],[.088,-.052,.143,.052]]
 });
 const shapes={
  short:[[-.13,.058],[.028,.058],[.028,.036],[.071,.036],[.071,-.034],[.028,-.034],[.028,-.057],[-.13,-.057]],
  fork:[[-.13,.061],[.13,.061],[.13,.02],[.034,.02],[.034,-.02],[.13,-.02],[.13,-.062],[-.13,-.062]],
  long:[[-.163,.014],[.081,.014],[.091,.051],[.138,.051],[.161,0],[.138,-.052],[.091,-.052],[.081,-.014],[-.163,-.014]]
 };
 function primitives(quad){
  const front=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
  const top=(c,x,z,X,Z,y)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
  const side=(c,x,y,Y,z,Z)=>quad(c,[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]);
  function box(c,x,y,z,X,Y,Z){
   front(tint(c,.92),x,y,X,Y,z);front(tint(c,.73),x,y,X,Y,Z);
   side(tint(c,.79),x,y,Y,z,Z);side(tint(c,.83),X,y,Y,z,Z);
   top(tint(c,1.08),x,z,X,Z,Y);top(tint(c,.7),x,z,X,Z,y);
  }
  const triangle=(c,a,b,d)=>quad(c,a,b,d,d);
  function tube(c,x,y,z,r,segments,depth){
   for(let i=0;i<segments;i++){
    const a=Math.PI*2*i/segments,b=Math.PI*2*(i+1)/segments;
    const get=(t,Z)=>[x+Math.cos(t)*r,y+Math.sin(t)*r,Z];
    quad(tint(c,.77+.25*Math.sin(a)),get(a,z),get(b,z),get(b,z+depth),get(a,z+depth));
    triangle(tint(c,1.045),[x,y,z],get(a,z),get(b,z));
   }
  }
  function line(c,a,b,w=.009){
   const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[1]-a[1])*w/d,y=-(b[0]-a[0])*w/d;
   const shift=(p,f)=>[p[0]+x*f,p[1]+y*f,p[2]];
   quad(c,shift(a,1),shift(b,1),shift(b,-1),shift(a,-1));
  }
  function outline(id,c,x,y,z,scale=1){
   const p=shapes[id].map(([u,v])=>[x+u*scale,y+v*scale,z]);
   for(const [i,a]of p.entries())line(c,a,p[(i+1)%p.length],.006);
  }
  function wedge(id,c,x,y,z,scale=1){
   for(const [a,b,d,e]of inserts[id])box(c,x+a*scale,y+b*scale,z,x+d*scale,y+e*scale,z+.018);
   if(id==="long")triangle(tint(c,1.15),[x+.141*scale,y-.052*scale,z],[x+.163*scale,y,z],[x+.141*scale,y+.052*scale,z]);
  }
  return {front,top,side,box,tube,line,outline,wedge};
 }
 function decorate(t,quad){
  const {front,top,side,box,tube,line,outline,wedge}=primitives(quad),q=Settings.get("quality"),[cab,socket,bench]=S.blocks;
  const detail=q==="low"?8:q==="medium"?12:18;
  const n=(x,y,z)=>tube(tint(bronze,.80),x,y,z,.017,detail,.011);
  const matte=(c,x,z,X,Z)=>top(c,x,z,X,Z,.006);
  matte(tint(groove,.79),cab.x0-.09,cab.z0-.09,cab.x1+.09,cab.z1+.12);
  box(steel,cab.x0,.18,cab.z0,cab.x1,cab.h,cab.z1);
  for(const x of [cab.x0+.12,cab.x1-.32])box(iron,x,0,cab.z0+.05,x+.21,.26,cab.z1-.09);
  box(tint(groove,1.18),-2.476,1.57,.429,-.612,2.061,.50);
  box(tint(steel,1.17),-2.385,1.625,.413,-.70,1.999,.44);
  front(paper,-2.347,1.674,-.738,1.946,.406);
  for(let i=0;i<5;i++){
   const x=-2.27+i*.36;
   front(i===t.e.deck?bright:groove,x,1.725,x+.019,1.875,.404);
   if(i===t.e.deck)line(bright,[x-.049,1.905,.401],[x+.060,1.905,.401],.008);
  }
  for(let i=0;i<18;i++)front(tint(groove,.88),-2.31+i*.085,1.914,-2.286+i*.085,1.929,.403);
  for(const x of [-2.45,-.64])for(const y of [.38,2.08])n(x,y,.452);
  for(const u of S.usable){
   const {id,x,y,z}=u;
   if(id==="rewind"||id==="feed"){
    tube(bronze,x,y,z-.02,.19,detail,.086);tube(iron,x,y,z-.026,.15,detail,.014);
    const d=id==="feed"?1:-1,z0=z-.028;
    line(bright,[x-.10*d,y,z0],[x+.09*d,y,z0]);
    line(bright,[x+.09*d,y,z0],[x+.028*d,y+.053,z0]);line(bright,[x+.09*d,y,z0],[x+.028*d,y-.053,z0]);
   }
   if(F.pins.some(v=>v.id===id)){
    box(iron,x-.22,y-.15,z+.01,x+.22,y+.138,z+.10);
    if(t.s.pin!==id)wedge(id,tint(steel,.98),x,y,z-.014);
    outline(id,t.s.pin===id?(t.s.hold?groove:bright):bronze,x,y,z-.018);
    for(const a of [-1,1])n(x+a*.182,y+.101,z-.008);
   }
  }
  box(iron,socket.x0,0,socket.z0,socket.x1,.22,socket.z1);
  box(tint(steel,.89),1.26,.22,.59,1.58,.97,.72);
  box(tint(steel,.91),socket.x0,.94,socket.z0,socket.x1,socket.h,socket.z1);
  front(groove,1.193,1.051,1.667,1.237,.469);
  if(t.s.hold)wedge(t.e.pin,bright,1.43,1.16,.449,.92);
  outline(t.e.pin,t.s.hold?bright:tint(bronze,.81),1.43,1.16,.445,.92);
  box(bronze,1.45,1.24,.62,1.50,2.26,.67);
  box(bronze,1.45,2.26,.62,1.50,2.31,zTop+.064);
  const [lo,hi]=[.79,2.29];
  for(const x of [lo,hi-.062]){
   box(bronze,x,0,zTop-.034,x+.061,2.56,zTop+.07);
   side(tint(iron,.54),x,-1.16,.008,zTop,zBottom);
  }
  box(steel,lo,2.28,zTop-.055,hi,2.64,zTop+.10);
  box(bronze,lo,0,zTop-.089,hi,.026,zTop-.016);box(bronze,lo,0,zBottom+.016,hi,.022,zBottom+.09);
  for(const z of [zTop,zBottom])front(tint(iron,.69),lo,-1.16,hi,0,z);
  matte(tint(groove,.74),bench.x0-.16,bench.z0-.13,bench.x1+.12,bench.z1+.10);
  box([.414,.292,.188],bench.x0,.90,bench.z0,bench.x1,bench.h,bench.z1);
  for(const x of [bench.x0+.10,bench.x1-.24])box([.315,.222,.144],x,0,bench.z0+.08,x+.13,.93,bench.z1-.09);
  box([.462,.461,.327],-1.48,bench.h,5.65,-1.02,bench.h+.06,5.93);
  for(let i=0;i<6;i++)top(tint(paper,.57),-1.446,5.676+i*.034,-1.066,5.684+i*.034,1.083);
  if(!t.s.filed){
   top(paper,-.94,5.58,-.53,5.89,bench.h+.011);
   for(let i=0;i<5;i++)top(tint(paper,.49),-.908,5.62+i*.039,-.565+(i%2)*.034,5.626+i*.039,bench.h+.014);
  }
  // Five fingertips and a broken palm on each resident’s wall imprint.
  for(const [i,x]of [-1.63,-.99,-.05,.84,1.35].entries()){
   const y=1.16+i%3*.24,z=6.43,scale=.77+(i%3)*.17,c=tint(rust,.82+(i%3)*.12);
   front(c,x-.082*scale,y-.087*scale,x+.070*scale,y+.067*scale,z);
   for(let j=0;j<5;j++){
    const X=x+(j-2)*.042*scale,Y=y+(.14+(j===2?.12:j%2?.067:0))*scale;
    line(c,[X,y,z],[X+(j-2)*.018*scale,Y,z],.014*scale);
    if(q!=="low")front(tint(c,.77),X+.011,Y-.047,X+.014,Y-.005,z-.001);
   }
  }
  for(const [i,p]of lamps.entries())CagedPendant.build({x:p.x,y:p.y,z:p.z,q,cool:i===1},quad);
  if(q!=="low"){
   const marks=q==="high"?88:45;
   for(let i=0;i<marks;i++){
    const x=-2.57+(i*57%200)*.01,y=.27+(i*47%54)*.01;
    front(tint(steel,[.86,.91,1.09][i%3]),x,y,x+.026+(i%5)*.017,y+.011,.468);
    const u=-2.47+(i*71%555)*.01,v=.40+(i*109%205)*.01;
    front(tint(wall,[.82,1.09,.94][i%3]),u,v,u+.061+(i%7)*.032,v+.009,6.434);
   }
  }
 }
 function moving(t,quad){
  const {front,top,box}=primitives(quad),d=F.draw(t),y=(d.deck-1)*.99;
  const x=.868,X=2.212;
  box(iron,x,y-.165,zTop+.015,X,y-.004,zBottom-.015);
  box(steel,x,y-.052,zTop+.023,X,y+.003,zBottom-.023);
  for(let i=0;i<12;i++)top(tint(steel,i%3?.87:1.25),x+.025,zTop+.05+i*.088,X-.025,zTop+.074+i*.088,y+.005);
  // The plate's lower edge starts at the floor. Slide upward into the hood,
  // clipping the hidden length in world coordinates instead of moving the wall.
  const bottom=Math.max(.012,d.gate*2.32),span=Math.min(2.32,bottom+2.30);
  if(bottom<span){
   box(tint(steel,.86),x,bottom,zTop+.02,X,span,zTop+.076);
   for(let i=0;i<10;i++){
    const Y=bottom+.08+i*.226;
    if(Y+.018<span)front(tint(bronze,.84),x+.008,Y,X-.008,Y+.017,zTop+.015);
   }
   front(bright,x,bottom+.010,X,Math.min(bottom+.037,span),zTop+.014);
  }
  front(bright,-2.293+d.phase*.36,1.715,-2.259+d.phase*.36,1.900,.401);
 }
 const mesh=Object.freeze({layout:S.layout,floor:S.shell,floorHeight:(_,name)=>name==="bridge"?-1.15:0,noBellFixtures:true,panels:{},
  palette:{wall,ground:[.322,.307,.264],ash:[.207,.232,.216],trim:iron,copper:bronze},sky:[.04,.052,.046],practicals:lamps,
  decorate,dynamic:moving,dynamicQuads:48,signature:t=>[t.s.pin,t.s.hold,t.s.filed,t.e.pin,t.e.deck,Settings.get("quality")].join("/")});
 return {mesh};
})(BlindInterval,BlindIntervalWalk);
