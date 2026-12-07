/* The shadow, shutter frames, blood drip and cover use the same coordinates
 * as the doorway and player. Nothing follows the camera. */
"use strict";
const CountervoiceArt=(W=>{
 const stone=[.301,.319,.277],warm=[.488,.37,.232],iron=[.255,.28,.255],wall=[.332,.348,.307],moss=[.246,.320,.210],
  soot=[.113,.126,.122],wood=[.433,.302,.188],liquid=[.321,.081,.058],bead=[.525,.166,.110],paper=[.703,.614,.407];
 const darker=(c,n)=>c.map(x=>x*n);
 const lights=[
  DreamPracticalLight.config({x:-.36,y:2.76,z:-1.83,zone:[-2.61,2.61,-3.64,.12],level:.94,phase:1.76,tint:[1,.72,.48]}),
  DreamPracticalLight.config({x:1.15,y:2.74,z:2.19,zone:[-2.61,2.61,.11,4.32],level:.78,phase:2.21,tint:[.83,.77,.62]}),
  DreamPracticalLight.config({x:.31,y:2.28,z:4.52,zone:[-2.61,2.61,.28,4.32],level:.96,phase:0,axis:[.17,-.35,-.84],tint:[.49,.69,.94],steady:true})
 ];
 const slab=(b,y0,y1)=>Object.freeze({x0:b.x0,x1:b.x1,y0,y1,z0:b.z0,z1:b.z1});
 const lightBlockers=Object.freeze([
   slab(W.cupboard,0,W.cupboard.h),
   slab(W.ironScreen,.39,W.ironScreen.h-.113),
   slab(W.nurseryBench,W.nurseryBench.h-.159,W.nurseryBench.h)
 ]);
 function build(t,q){
  const hi=q==="high",mid=q!=="low",p=[],v=[];
  const tri=(c,a,b,d)=>{for(const k of [a,b,d]){p.push(...k);v.push(...c);}};
  const quad=(c,a,b,d,f)=>{tri(c,a,b,d);tri(c,a,d,f);};
  function box(c,x,y,z,X,Y,Z){
   quad(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
   for(const [a,b,d,f] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])quad(darker(c,a===d?.72:.82),[a,y,b],[d,y,f],[d,Y,f],[a,Y,b]);
  }
  function thread(c,x,y,z,X,Y,Z,w=.009){
   quad(c,[x-w,y,z],[x+w,y,z],[X+w,Y,Z],[X-w,Y,Z]);
  }
  function top(c,x,z,r,R,y=.008){
   const n=mid?14:8;
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
    tri(darker(c,.79+i%6*.068),[x,y,z],[x+r*Math.cos(a),y,z+R*Math.sin(a)],[x+r*Math.cos(b),y,z+R*Math.sin(b)]);
   }
  }
  box(soot,-2.61,-.031,-3.64,2.61,0,4.32);
  for(let j=0;j<15;j++){
   const z=-3.631+j*.531;
   for(let i=0;i<11;i++){
    const x=-2.591+i*.484+(j%2?.101:0),Z=Math.min(z+.509,4.318),X=Math.min(x+.466,2.604);
    if(z>=Z||x>=X)continue;
    const base=darker(stone,.71+(i*13+j*11)%17*.027);
    box(base,x,.001,z,X,.004+(i+j)%3*.004,Z);
    if(mid&&i%3!==1)top(darker(moss,.53+(i+j)%4*.07),x+.135,z+.171,.103,.11,.0125);
   }
  }
  box(darker(wall,.74),-2.61,2.87,-3.64,2.61,2.92,4.32);
  box(darker(wall,.80),-2.641,0,-3.66,-2.61,2.89,4.34);
  box(wall,2.61,0,-3.66,2.65,2.89,4.34);
  box(wall,-2.61,0,-3.681,2.61,2.89,-3.64);
  box(darker(wall,.76),-2.61,0,4.32,2.61,.861,4.36);
  box(wall,-2.61,2.48,4.32,2.61,2.89,4.36);
  box(wall,-2.61,.86,4.32,-2.21,2.48,4.36);box(wall,2.25,.85,4.32,2.61,2.48,4.36);
  box([.105,.176,.222],-3.04,.53,4.88,3.12,3.06,4.93);
  top([.223,.314,.351],.88,4.59,.42,.3,.021);
  for(const y of [.845,1.44,2.47])box(darker(wood,.61),-2.27,y,4.26,2.28,y+.059,4.389);
  for(const x of [-2.23,-1.52,-.75,.07,.84,1.55,2.25])box(iron,x-.032,.853,4.274,x+.032,2.501,4.363);
  // Streaks stay on the glass, not in front of the frame or figure.
  if(mid)for(let j=0;j<(hi?64:25);j++){
   const x=-2.14+j*71%419*.0104,y=.915+j*47%148*.0103,z=4.348;
   thread([.182,.264,.308],x,y,z,x+.016,y-.09-(j%7)*.012,z,.0024);
  }
  for(const z of [-2.83,-1.44,-.025,1.41,2.83,4.21]){
   box(darker(wood,.60),-2.606,2.46,z-.027,2.607,2.56,z+.039);
   for(const x of [-2.61,2.53])box(darker(wood,.69),x,0,z-.038,x+.078,2.53,z+.061);
  }
  for(const x of [-2.585,2.52])for(const y of [.18,.74,2.30])
    box(darker(wood,y>.7?.52:.66),x,y,-3.612,x+.068,y+.058,4.306);
  for(const l of lights.slice(0,2)){
   box(iron,l.x-.012,l.y,l.z-.018,l.x+.013,2.85,l.z+.017);
   const n=mid?18:9;
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,P=(d,r,y)=>[l.x+Math.cos(d)*r,l.y+y,l.z+Math.sin(d)*r];
    quad(darker(moss,.70+i%5*.1),P(a,.068,.087),P(b,.068,.087),P(b,.193,0),P(a,.193,0));
    tri([.91,.654,.323],P(a,.142,-.014),P(b,.142,-.014),[l.x,l.y-.021,l.z]);
   }
  }
  for(const B of [W.nurseryBench,W.tankBench,W.basin]){
   const {x0,x1,z0,z1,h}=B;
   top(darker(stone,.53),(x1+x0)*.5,(z1+z0)*.5,(x1-x0)*.56,(z1-z0)*.53,.0135);
   box(wood,x0,h-.159,z0,x1,h,z1);
   for(const x of [x0+.06,x1-.151])for(const z of [z0+.081,z1-.159])box(darker(wood,.66),x,0,z,x+.086,h-.11,z+.087);
   box(darker(wood,.65),x0+.029,h-.275,z0+.075,x1-.029,h-.128,z0+.14);
   if(mid)for(let i=0;i<22;i++){
    const x=x0+.04+i*131%128/132*(x1-x0-.1),z=z0+.04+i*83%108/111*(z1-z0-.1);
    box(darker(wood,.70+i%6*.093),x,h+.001,z,Math.min(x+.14,x1),h+.004,Math.min(z+.006,z1));
   }
  }
  const o=W.cupboard;
  box(darker(wood,.61),o.x0,0,o.z0,o.x1,o.h,o.z1);
  box(wood,o.x1-.024,2.55,o.z0-.03,o.x1+.039,2.624,o.z1+.03);
  if(mid)for(let j=0;j<57;j++){
   const z=o.z0+.02+j*47%74*.011,y=.113+j*23%133*.0172;
   thread(darker(wood,.62+j%4*.14),o.x1+.001,y,z,o.x1+.005,y+.099,z+.004,.002);
  }
  const B=W.ironScreen;
  box(iron,B.x0,0,B.z0,B.x1,.37,B.z1);
  for(const x of [B.x0,B.x0+.49,B.x0+.97,B.x1-.038]){
   box(iron,x,.34,B.z0,x+.038,B.h,B.z1);
  }
  // Frosted panels are actually opaque to hide behind; glazed texture
  // is a separate thin inlay on the two solid faces.
  box([.217,.282,.269],B.x0+.039,.39,B.z0+.030,B.x1-.038,B.h-.12,B.z1-.021);
  box(iron,B.x0,B.h-.113,B.z0,B.x1,B.h,B.z1);
  if(mid)for(let i=0;i<26;i++){
   const x=B.x0+.049+i*23%127*.0105,y=.45+i*83%123*.011;
   thread([.273,.366,.337],x,y,B.z0+.024,x-.039,y-.091,B.z0+.024,.003);
  }
  // Bolted shutters: the real open/closed faces rotate on their stone base.
  for(const [i,u] of W.shutters.entries()){
   const a=t.s.shutter===i?.02:.64,dir=i?1:-1;
   box(darker(wood,.83),u.x-.156,u.y-.195,u.z+.025,u.x+.163,u.y+.205,u.z+.185);
   box(soot,u.x-.118,u.y-.145,u.z-.010,u.x+.119,u.y+.152,u.z+.019);
   for(let j=0;j<5;j++){
    const x=u.x-.109+j*.042, z=u.z-.012+j*a*.037;
    box(i===t.e.sound?darker(moss,.79):darker(iron,.80),x,u.y-.139,z,x+.038,u.y+.145,z+.038);
   }
   box(warm,u.x-.028,u.y-.025,u.z-a*.09-.037,u.x+.032,u.y+.046,u.z+.012);
   if(i===t.e.sound){thread(paper,u.x-.11,u.y+.163,u.z-.012,u.x+.10,u.y+.143,u.z-.012,.004);}
  }
  const f=W.tag;
  box(wood,f.x-.244,.955,f.z+.038,f.x+.232,1.11,f.z+.177);
  if(!t.s.tag){
   box(darker(warm,1.15),f.x-.089,1.106,f.z-.055,f.x+.076,1.128,f.z+.044);
   thread(liquid,f.x-.033,1.13,f.z-.04,f.x+.024,1.13,f.z+.01,.013);
  }
  const tray=W.tray;
  box(iron,tray.x-.119,1.01,-2.49,tray.x+.123,1.065,-2.349);
  if(t.s.filed)box(paper,tray.x-.097,1.067,-2.457,tray.x+.097,1.096,-2.363);
  const l=W.baffle;
  box(iron,l.x-.153,.005,l.z-.152,l.x+.15,1.002,l.z+.145);
  box(warm,l.x-.072,.961,l.z-.039,l.x+.063,1.187,l.z+.079);
  const stain=W.puddle;
  top(darker(liquid,.55),stain.x,stain.z,.38,.22,.016);
  for(let j=0;j<(hi?37:mid?18:7);j++){
   const a=j*2.39,d=.04+j*.014,x=stain.x+Math.cos(a)*d,z=stain.z+Math.sin(a)*d*.66;
   top(darker(liquid,.62+j%5*.123),x,z,.012+j%5*.008,.01+j%4*.011,.017+j*.000007);
  }
  const fold=t.s.rags?.36:.02;
  quad(darker(paper,.59),[stain.x-.192,.019,stain.z-.103],[stain.x+.204,.020,stain.z-.073],[stain.x+.167,.03+fold,stain.z+.079],[stain.x-.136,.022+fold,stain.z+.117]);
  if(mid)for(let i=0;i<19;i++){
   const x=-2.307+i*47%402*.0097,z=-3.31+i*113%577*.0112;
   if(!W.stand(x,z,.024))continue;
   const a=(i%7)-3;
   tri(darker(wood,.49+i%4*.155),[x,.019,z],[x+a*.022+.039,.029,z+.056],[x+.075,.017,z-.025]);
  }
  return {pos:new Float32Array(p),color:new Float32Array(v)};
 }
 function drops(motion,a,clock,quad){
  if(!motion||!a)return;
  const {x,z}=a.position,dx=Math.sin(a.yaw)*.235,dz=Math.cos(a.yaw)*.235;
  for(let i=0;i<4;i++){
   const t=(clock*.70+i*.24)%1,y=1.47*(1-t*t),r=.014+i*.0015;
   if(t>.92){quad(liquid,[x+dx-.02,.023,z+dz-.031],[x+dx+.024,.023,z+dz-.029],[x+dx+.03,.024,z+dz+.02],[x+dx-.025,.024,z+dz+.023]);continue;}
   const X=x+dx+(i-1.5)*.023,Z=z+dz+i*.004;
   quad(i===2?bead:liquid,[X-r,y,Z],[X+r,y,Z],[X+r*.55,y-.045,Z],[X-r*.43,y-.05,Z]);
   quad(liquid,[X,y,Z-r],[X,y,Z+r],[X,y-.045,Z+r*.5],[X,y-.05,Z-r*.54]);
  }
 }
 return Object.freeze({build,drops,lights,lightBlockers});
})(Countervoice);
