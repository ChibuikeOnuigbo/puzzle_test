/* Original brushed oak, cloth, springs, and real anchored seat meshes.
 * All static and articulated faces feed both illustrated and WebGL views. */
"use strict";
const AudienceGalleryArt=((D,L,H,V,Practical)=>{
 const {bounds:B,stage:stageGeom}=D,HST=3.22;
 const C={
  plank:[.275,.201,.148],joint:[.10,.080,.075],wax:[.60,.453,.313],
  paper:[.72,.653,.459],ink:[.137,.109,.086],plaster:[.289,.280,.248],
  blue:[.288,.377,.459],shade:[.071,.078,.086],metal:[.175,.183,.168],
  lining:[.343,.413,.321],blob:[.246,.108,.095],deep:[.104,.053,.048],
  lit:[.96,.689,.359],old:[.270,.180,.145],cord:[.674,.506,.286],
  drape:[.280,.177,.141],rim:[.444,.314,.187],moth:[.655,.678,.593],
  oak:[.292,.207,.151],"oak-dark":[.16,.106,.085],endgrain:[.373,.249,.162],
  cloth:[.257,.331,.25],"cloth-shadow":[.142,.19,.15],"cloth-seam":[.195,.263,.199],
  "cloth-thread":[.402,.438,.302],"cloth-scuff":[.269,.354,.256]
 };
 const mix=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f),clip=(x,a,b)=>Math.max(a,Math.min(b,x)),
       tone=(c,f)=>c.map(x=>clip(x*f,0,1)),rnd=(i,j=1)=>((i*6151+j*12733+11791)%97217)/97217;
 const hz=(q,c,y,x,X,z,Z,t)=>q(c,[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],t),
       wz=(q,c,z,x,X,y,Y,t)=>q(c,[[x,y,z],[x,Y,z],[X,Y,z],[X,y,z]],t),
       wx=(q,c,x,z,Z,y,Y,t)=>q(c,[[x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z]],t);
 function cube(q,c,x,X,z,Z,y,Y,t){
  hz(q,tone(c,1.12),Y,x,X,z,Z,t);hz(q,tone(c,.60),y,x,X,z,Z,t);
  wz(q,tone(c,.91),z,x,X,y,Y,t);wz(q,c,Z,x,X,y,Y,t);
  wx(q,tone(c,.89),x,z,Z,y,Y,t);wx(q,tone(c,.76),X,z,Z,y,Y,t);
 }
 function bar(q,c,a,b,w,t){
  const dx=b[0]-a[0],dy=b[1]-a[1],norm=Math.hypot(dx,dy)||1,u=dy*w/norm,v=-dx*w/norm;
  q(c,[[a[0]-u,a[1]-v,a[2]],[b[0]-u,b[1]-v,b[2]],[b[0]+u,b[1]+v,b[2]],[a[0]+u,a[1]+v,a[2]]],t);
 }
 const points=v=>v.map(p=>[p.x,p.y,p.z]);
 function floor(q,quality){
  hz(q,C.joint,0,B.x0,B.x1,B.z0,B.z1,"ground");
  for(let j=0;j<40;j++){
   const z=B.z0+j*.2007,Z=z+.1969;
   const i=j%3,f=[B.x0,-2.65+(i%3)*.91, -.26+i*.62,2.45-i*.34,B.x1];
   for(let n=0;n<f.length-1;n++){
    const x=f[n]+.007,X=f[n+1]-.008,base=tone(C.plank,.87+.28*rnd(j*6+n,n));
    hz(q,base,.004,x,X,z,Z,"ground");
    if(quality==="low")continue;
    for(let d=0;d<(quality==="high"?4:1);d++){
     const u=x+(X-x)*rnd(j*11+n*3,d)*.56,y=z+.026+d*.043,
        v=Math.min(X-.018,u+.19+rnd(j+n,d+17)*.42);
     if(v>u)hz(q,tone(base,d%3===1?1.25:.74),.007,u,v,y,y+.004,"ground");
    }
   }
  }
  // Blue spill follows actual mullion direction. Its footprint stays under
  // the seats, not on top of the aisle/fixture in either painting order.
  for(let j=0;j<15;j++){
   const k=j/15,z=.40+k*1.51,x=3.26-k*1.09,c=mix(C.plank,C.blue,.19*(1-k*.67));
   q(c,[[x,.010,z],[x+.39,.010,z-.03],[x+.66,.010,z+.14],[x+.27,.010,z+.18]],"ground");
  }
 }
 const width=.465,jamb=[-1,1];
 function end(q,z,door,tag,quality){
  const x=door.x,op=z===B.z0?-1:1;
  wz(q,C.plaster,z,B.x0,x-width,0,HST,tag);wz(q,C.plaster,z,x+width,B.x1,0,HST,tag);
  wz(q,tone(C.plaster,.89),z,x-width,x+width,2.18,HST,tag);

  for(const s of jamb){
   const u=x+s*width;cube(q,C.oak,u-.052,u+.052,z-.041,z+.041,0,2.22,tag);
   wz(q,C.wax,z-op*.047,u-.009,u+.009,.19,2.12,tag);
   for(const y of [.31,1.81])cube(q,C.metal,u-.025,u+.025,z-.064,z+.057,y,y+.052,tag);
  }
  cube(q,C.oak,x-width-.058,x+width+.058,z-.054,z+.054,2.13,2.26,tag);
  hz(q,C.rim,.024,x-width-.022,x+width+.022,z-.112,z+.116,"ground");
  for(let j=0;j<11;j++){
   const y=.09+j*.265;const c=tone(C.plaster,.77+j%4*.041);
   if(x-width>B.x0+.09)wz(q,c,z-op*.006,B.x0+.026,x-width-.035,y,y+.018,tag);
   if(x+width<B.x1-.09)wz(q,c,z-op*.006,x+width+.035,B.x1-.026,y,y+.018,tag);
  }
  if(quality!=="low")for(let j=0;j<39;j++){
    const u=B.x0+.045+rnd(j,19)*7.8,v=.068+rnd(j,42)*2.98;
    if(Math.abs(x-u)<width+.27&&v<2.30)continue;
    wz(q,tone(C.plaster,.53+((j*7)%10)*.069),z-op*.009,u,Math.min(u+.11+(j%5)*.065,B.x1),v,v+.008+(j%3)*.004,tag);
  }
 }
 function wings(q,t){
  const x=B.x1-.004,z0=.35,z1=1.61,f=.81,Y=2.70;
  wx(q,C.plaster,x,B.z0,z0,0,HST,"sideR");wx(q,C.plaster,x,z1,B.z1,0,HST,"sideR");
  wx(q,C.plaster,x,z0,z1,0,f,"sideR");wx(q,C.plaster,x,z0,z1,Y,HST,"sideR");
  wx(q,tone(C.blue,.62),x+.08,z0,z1,f,Y,"sideR");
  for(let j=0;j<3;j++)wx(q,tone(C.blue,.73+j*.15),x+.065,z0+j*.422,z0+.411+j*.422,f+.058,Y-.043,"sideR");
  for(const z of [z0,z0+.42,z0+.83,z1])cube(q,C.rim,x-.038,x+.048,z-.027,z+.027,f,Y,"sideR");
  for(const y of [f,1.35,Y])cube(q,C.rim,x-.039,x+.039,z0-.040,z1+.017,y-.018,y+.018,"sideR");
  hz(q,tone(C.blue,1.05),f-.012,x-.135,x+.079,z0-.054,z1+.088,"sideR");
  const wall=B.x0+.006,z=D.pit.p.z;
  if(t.plan.read){
    wx(q,tone(C.plaster,.82),wall,B.z0,z-.50,0,HST,"sideL");
    wx(q,tone(C.plaster,.82),wall,z+.50,B.z1,0,HST,"sideL");
    wx(q,tone(C.plaster,.82),wall,z-.50,z+.50,2.11,HST,"sideL");

    for(const k of [-1,1])cube(q,C.oak,wall-.034,wall+.062,z+k*.50-.042,z+k*.50+.049,0,2.23,"sideL");
    cube(q,C.rim,wall-.03,wall+.051,z-.54,z+.54,2.124,2.24,"sideL");
    hz(q,C.rim,.028,wall-.04,wall+.098,z-.48,z+.48,"ground");
  }else wx(q,tone(C.plaster,.82),wall,B.z0,B.z1,0,HST,"sideL");
  for(let j=0;j<16;j++){
   const z=B.z0+j*.486;if(t.plan.read&&Math.abs(z-D.pit.p.z)<.55)continue;wx(q,tone(C.plaster,.64+(j%5)*.042),B.x0+.013,z,z+.014,.24,1.56,"sideL");
  }
 }
 function stage(q,tier){
  const s=stageGeom;
  cube(q,C.oak,s.x0,s.x1,s.z0,s.z1,0,s.height,"stage");
  for(let j=0;j<12;j++){
   const x=s.x0+j*(s.x1-s.x0)/12,X=x+.437;
   hz(q,tone(C.plank,.82+rnd(j,12)*.40),s.height+.006,x,X,s.z0,s.z1,"stage");
   wz(q,tone(C.rim,.74+rnd(j,25)*.42),s.z0-.005,x,X,.014,s.height-.01,"stage");
  }
  const count=tier==="low"?15:tier==="medium"?24:38;
  for(let j=0;j<count;j++){
   const x=-2.58+(5.16*j/count),X=x+5.16/count+.002,h=2.85,
     z=3.841+Math.sin(j*1.83)*.047,l=.61+.34*Math.abs(Math.sin(j*.99)),fold=tone(C.drape,l+.36*rnd(j,8)),
     // Frayed lower stroke lies on the stage, not through its boards.
     y=.61+rnd(j,99)*.063;
   q(fold,[[x,y,z],[X,y+.018,z-.045],[X,h,z-.026],[x,h+.01,z]],"curtain");
   wz(q,tone(C.rim,.37+rnd(j,16)*.16),z-.073,x,X,y+.016,y+.029,"curtain");
  }
  cube(q,C.rim,-2.71,2.71,3.778,3.900,2.85,2.95,"curtain");
  for(const [x,z] of [[-1.64,3.57],[1.33,3.63]]){
   cube(q,C.metal,x-.122,x+.118,z-.100,z+.11,.58,.69,"curtain");
   cube(q,C.lit,x-.086,x+.087,z-.117,z-.097,.611,.665,"curtain");
  }
  const a=D.reader.p;cube(q,C.rim,a.x-.277,a.x+.28,a.z-.034,a.z+.027,a.y-.190,a.y+.187,"stage");
  wz(q,C.paper,a.z-.036,a.x-.237,a.x+.225,a.y-.144,a.y+.148,"stage");
  for(let j=0;j<5;j++)wz(q,C.ink,a.z-.040,a.x-.193,a.x+.103-(j%2)*.065,a.y+.084-j*.039,a.y+.093-j*.039,"stage");
  // Three counting strokes and one crossing line, visible from both camera modes.
  for(let j=0;j<3;j++)wz(q,C.deep,a.z-.042,a.x+.102+j*.029,a.x+.109+j*.029,a.y-.118,a.y-.044,"stage");
  bar(q,C.deep,[a.x+.089,a.y-.110,a.z-.046],[a.x+.190,a.y-.058,a.z-.046],.004,"stage");
 }
 function seatBack(q,s,tier){
  const {x,z}=s.pivot,k=.243;
  hz(q,tone(C.joint,.87),.009,x-k-.066,x+k+.060,z-.113,z+.174,"ground");
  for(const a of [-1,1]){
   const u=x+a*.213;
   cube(q,C.oak,u-.027,u+.027,z-.066,z-.017,0,1.03,"seat");
   cube(q,tone(C.oak,.91),u-.035,u+.035,z+.105,z+.163,.012,.648,"seat");
   hz(q,C.rim,.019,u-.061,u+.059,z-.084,z-.002,"seat");
   cube(q,C.metal,u-.024,u+.024,z-.025,z+.056,.508,.561,"seat");
   if(tier!=="low")wz(q,C.wax,z-.070,u-.009,u+.010,.04,.067,"seat");
  }
  cube(q,C.oak,x-k,x+k,z-.077,z-.015,.56,1.027,"seat");
  cube(q,C.lining,x-.213,x+.213,z-.014,z+.019,.616,1.008,"seat");
  wz(q,tone(C.oak,.91),z-.083,x-.216,x+.216,.626,1.004,"seat");
  if(tier!=="low")for(let j=0;j<(tier==="high"?7:3);j++){
   const y=.647+j*.046+x*.006,end=x-.038+rnd(s.id,j)*.247;
   wz(q,tone(C.rim,.56+rnd(s.id+93,j)*.30),z-.088,x-.178,end,y,y+.0043,"seat");
  }
 }
 function surface(q,t,i,tier){
  const seat=L.seats[i];
  for(const v of V.build(seat.pivot,L.angle(t.plan,i),tier)){
   const p=points(v.points);if(p.length===3)p.push(p[2]);
   q(C[v.material],p,"seat");
  }
 }
 function details(q,t,tier){
  const {subject,wedged,bent,moved,read}=t.plan;
  // The three faults have different silhouettes, so color isn't the answer.
  const a=L.seats[subject],{x,y,z}=a.pivot,a1=x+.235;
  if(!moved){
   const p=[a1,y+.05,z-.091],k=[a1+.032,y-.07,z-.096],u=[a1-.022,y-.18,z-.096],g=[a1-.081,y-.299,z-.091];
   bar(q,C.deep,p,k,.015,"seat");bar(q,C.cord,p,k,.010,"seat");
   bar(q,C.cord,k,u,.011,"seat");bar(q,C.cord,u,g,.010,"seat");
   bar(q,C.wax,[a1-.014,y+.092,z-.098],[a1+.033,y+.027,z-.099],.010,"seat");
  }
  const w=L.seats[wedged].pivot;
  q(C.wax,[[w.x-.253,w.y+.021,w.z-.083],[w.x-.146,w.y+.025,w.z-.083],[w.x-.243,w.y+.109,w.z-.083],[w.x-.253,w.y+.021,w.z-.083]],"seat");
  const b=L.seats[bent].pivot,zz=b.z-.092;
  bar(q,C.metal,[b.x-.225,b.y+.040,zz],[b.x-.145,b.y-.081,zz],.011,"seat");
  bar(q,C.moth,[b.x-.145,b.y-.081,zz],[b.x-.105,b.y-.047,zz],.008,"seat");
  bar(q,C.metal,[b.x-.105,b.y-.047,zz],[b.x-.074,b.y-.18,zz],.011,"seat");
  if(!read&&L.angle(t.plan,subject)>H.up-.20){
   const f=H.rig(a.pivot,L.angle(t.plan,subject)),u=(p,v)=>f.local(p,v,-.047);
   q(C.paper,points([u(-.122,.295),u(.106,.301),u(.114,.416),u(-.113,.405)]),"seat");
   q(C.ink,points([u(-.092,.319),u(.067,.333),u(.068,.346),u(-.092,.330)]),"seat");
   q(C.blob,points([u(.037,.380),u(.077,.376),u(.091,.399),u(.042,.407)]),"seat");
  }
  // Canvas rises around its fold. The floor stain never moves with the cloth.
  const r=D.rag.p,k=t.flip,angle=k*Math.PI,c=k>.5?C.deep:C.lining,h=r.x+.104,
   f=(u,v,w=0)=>[h+u*Math.cos(angle)+w*Math.sin(angle),.019-u*Math.sin(angle)+w*Math.abs(Math.cos(angle)),r.z+v];
  q(c,[f(-.306,-.142),f(0,-.108),f(0,.121),f(-.259,.133,.014)],"rag");
  for(let j=0;j<(tier==="low"?1:4);j++){
   const v=-.096+j*.048;
   q(tone(c,1.15+j*.14),[f(-.284,v,.017),f(-.035,v+.018,.010),f(-.041,v+.025,.011),f(-.268,v+.006,.019)],"rag");
  }
  if(k>.41){
   for(let j=0;j<7;j++){
    const u=r.x-.114+j*.025,zz=r.z-.095+rnd(j,44)*.158;
    hz(q,tone(C.blob,1.04+j*.096),.013,u,u+.019+(j%2)*.023,zz,zz+.048+(j%2)*.041,"ground");
   }
  }
 }
 const isMovable=(t,i)=>[t.plan.subject,t.plan.wedged,t.plan.bent].includes(i);
 function shell(q,t,tier){
  floor(q,tier);end(q,B.z0,D.doors[0],"forwardWall",tier);end(q,B.z1,D.doors[1],"rearWall",tier);
  wings(q,t);hz(q,C.shade,HST,B.x0,B.x1,B.z0,B.z1,"roof");stage(q,tier);
  for(const s of L.seats){seatBack(q,s,tier);if(!isMovable(t,s.id))surface(q,t,s.id,tier);}
 }
 const project=(p,rear=false)=>{
  const f=rear?-1:1,d=f*p[2],km=1+.044*d;
  return [640+f*p[0]*106*km-d*30,421+d*49-p[1]*102*km];
 };
 const faceFromRear=p=>project(p,true),faceFromStage=p=>project(p,false);
 const at=(p,rear)=>project([p.x,p.y,p.z],rear);
 const html=(c,v,rear,k=1.32)=>{
  const pts=v.map(p=>project(p,rear).map(a=>a.toFixed(1)).join(",")).join(" ");
  return '<polygon points="'+pts+'" fill="rgb('+tone(c,k).map(x=>Math.round(x*255)).join(",")+')"/>';
 };
 const cache=new Map();
 const order=(v,f)=>v.reduce((a,p)=>a+f*p[2]+.025*p[1],0)/v.length;
 function fixed(t,v,tier){
  const rear=v.rear===true,f=rear?-1:1,k=[tier,rear,t.plan.subject,t.plan.wedged,t.plan.bent,t.plan.read].join("/");
  let layer=cache.get(k);
  if(!layer){
   const ground=[],wall=[],stuff=[];
   shell((c,p,tag)=>{
    if(tag==="roof"||(!rear&&tag==="curtain")||(rear?tag==="forwardWall":tag==="rearWall"))return;
    const h=html(c,p,rear,tag==="ground"?1.12:1.30);
    if(tag==="ground")ground.push(h);else if(tag.endsWith("Wall")||tag.startsWith("side"))wall.push(h);else stuff.push([order(p,f),h]);
   },t,tier);
   layer={wall:wall.join(""),ground:ground.join(""),stuff};
   cache.set(k,layer);if(cache.size>10)cache.delete(cache.keys().next().value);
  }
  const items=[...layer.stuff];
  const q=(c,p,k)=>items.push([order(p,f),html(c,p,rear,k==="ground"?1.16:1.38)]);
  for(const s of L.seats)if(isMovable(t,s.id))surface(q,t,s.id,tier);
  details(q,t,tier);
  const p=at(v,rear).map(x=>x.toFixed(1));
  items.push([f*v.z,'<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="9" ry="3.8" fill="#caad78" opacity=".64"/>']);
  const glimpse=typeof FlyThresholdArt==="object"?FlyThresholdArt.fixed(rear?"gallery-dock":"gallery-fly",tier,rear?faceFromRear:faceFromStage):"";
  const pit=t.plan.read&&typeof FlyThresholdArt==="object"?FlyThresholdArt.fixed("gallery-pit",tier,rear?faceFromRear:faceFromStage):"";
  return layer.wall+glimpse+pit+layer.ground+items.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join("");
 }
 function mesh(tier){
  return {layout:[{...B,room:D.room}],floor:(_,x,z)=>x>B.x0&&x<B.x1&&z>B.z0&&z<B.z1?D.room:null,
    noBellFixtures:true,sky:[.028,.035,.040],signature:t=>[t.plan.subject,t.plan.wedged,t.plan.bent,t.plan.read].join("/"),
    buildMesh(t){const p=[],c=[],add=(rgb,v)=>{
      for(const i of [0,1,2,0,2,3]){p.push(...v[i]);c.push(...rgb);}
     };
     shell(add,t,tier);
     if(typeof FlyThresholdArt==="object"){
      FlyThresholdArt.native("gallery-fly",tier,add);
      FlyThresholdArt.native("gallery-dock",tier,add);
      if(t.plan.read)FlyThresholdArt.native("gallery-pit",tier,add);
     }
     return {pos:new Float32Array(p),color:new Float32Array(c)};},
    dynamicQuads:111,dynamicSignature:t=>[+t.plan.moved,+t.plan.read,t.flip.toFixed(3),...[t.plan.subject,t.plan.wedged,t.plan.bent].map(i=>L.angle(t.plan,i).toFixed(4))].join("/"),
    dynamic(t,q){const out=(c,v)=>q(c,...v);for(const s of L.seats)if(isMovable(t,s.id))surface(out,t,s.id,tier);details(out,t,tier);},
    practicals:[
     Practical.config({x:-1.16,y:2.88,z:3.69,zone:[-3.98,2.63,1.04,4.11],axis:[.13,-1,-.27],level:.66,phase:.36,tint:[1,.76,.47]}),
     Practical.config({x:3.74,y:2.13,z:1.02,zone:[1.62,3.99,-.46,2.92],axis:[-.46,-1,.08],level:.48,phase:0,steady:true,tint:[.65,.80,1]})
    ]};
 }
 function thresholdStock(tier,after=false){
  const faces=[],t=D.fresh(0);t.plan.read=after;
  shell((c,v,k)=>faces.push([c,v,k]),t,tier);return faces;
 }
 return Object.freeze({mesh,fixed,at,thresholdStock});
})(...(typeof module==="object"&&module.exports?[
 require("../src/engine/AudienceGallery"),require("../src/engine/GalleryPlan"),require("../src/engine/SeatHinge"),
 require("../src/engine/SeatSurface"),require("../src/engine/DreamPracticalLight")]:
 [AudienceGallery,GalleryPlan,GallerySeatHinge,GallerySeatSurface,DreamPracticalLight]));
if(typeof module==="object"&&module.exports)module.exports=AudienceGalleryArt;
