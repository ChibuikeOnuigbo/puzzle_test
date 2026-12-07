/* World quads shared by the cutaway and the stair's live camera. */
"use strict";
const FlyLoftArt=((S,F,B,C,Shadow,A)=>{
 const room=F.bounds,H=4.88,deck=F.deck.y;
 const palette={lime:[.29,.30,.276],wood:[.36,.267,.193],pine:[.29,.223,.177],black:[.10,.11,.111],
  green:[.229,.291,.263],tin:[.25,.257,.247],brass:[.69,.50,.306],paper:[.74,.65,.486],
  rust:[.42,.22,.175],stain:[.189,.102,.089],light:[1,.81,.48]};
 const shade=(a,n)=>a.map(v=>Math.max(0,Math.min(1,v*n)));
 const h=(q,c,y,x,X,z,Z,k)=>q(c,[[x,y,z],[x,y,Z],[X,y,Z],[X,y,z]],k);
 const wz=(q,c,z,x,X,y,Y,k)=>q(c,[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],k);
 const wx=(q,c,x,z,Z,y,Y,k)=>q(c,[[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]],k);
 function box(q,c,b,k){
  const {x0:x,x1:X,z0:z,z1:Z,y0:y,y1:Y}=b;
  h(q,shade(c,1.13),Y,x,X,z,Z,k);h(q,shade(c,.43),y,x,X,z,Z,k);
  wz(q,shade(c,.89),z,x,X,y,Y,k);wz(q,shade(c,.82),Z,x,X,y,Y,k);
  wx(q,shade(c,.76),x,z,Z,y,Y,k);wx(q,c,X,z,Z,y,Y,k);
 }
 const rect=(x,X,z,Z,y,Y)=>({x0:x,x1:X,z0:z,z1:Z,y0:y,y1:Y});
 const lampList=[[-1.93,4.72,-.15],[-.16,4.70,2.47],[1.29,2.15,2.47]];
 function rand(i){return ((i*17847+9112)%280897)/280897;}
 function marks(q,name,at,c,form){
  const {x,y,z}=at;
  if(name==="copper loop"){
   form(q,c,x-.053,x+.053,z-.039,z-.020,y);
   form(q,c,x-.053,x+.053,z+.020,z+.039,y);
   form(q,c,x-.052,x-.032,z-.023,z+.023,y);form(q,c,x+.032,x+.052,z-.023,z+.023,y);
  }else if(name==="twin rivets"){
   form(q,c,x-.051,x-.017,z-.026,z+.027,y);form(q,c,x+.015,x+.052,z-.027,z+.028,y);
  }else{
   for(let i=0;i<3;i++)form(q,c,x-.055+i*.039,x-.032+i*.039,z-.051,z+.046,y);
  }
 }
 function wallmarks(q,c,x,X,z,Z,y){wz(q,c,z,x,X,y+(z-Z)*1.3,y+(Z-z)*1.18);}
 function shell(t,q,tier){
  h(q,palette.pine,.000,room.x0,room.x1,room.z0,room.z1,"floor");
  h(q,palette.black,H,room.x0,room.x1,room.z0,room.z1,"cut");
  wx(q,shade(palette.lime,.75),room.x0,room.z0,room.z1,0,H,"left");
  wx(q,shade(palette.lime,.69),room.x1,room.z0,room.z1,0,H,"cut");
  for(const [key,x,z,tag,sign] of [["dock",S.exitSpec.dock.p.x,room.z0,"cut",-1],["loader",S.exitSpec.loader.p.x,room.z1,"back",1]]){
   wz(q,palette.lime,z,room.x0,x-.49,0,H,tag);
   if(key==="dock"&&t.case.kept){
    const ux=S.exitSpec.audience.p.x,w=.50;
    wz(q,palette.lime,z,x+.49,ux-w,0,H,tag);wz(q,palette.lime,z,ux+w,room.x1,0,H,tag);
    wz(q,palette.lime,z,ux-w,ux+w,2.09,H,tag);

    h(q,palette.wood,.026,ux-.53,ux+.53,z-.29,z+.11,"floor");
    for(const k of [-1,1])box(q,palette.wood,rect(ux+k*.51-.053,ux+k*.51+.053,z-.051,z+.052,0,2.23),"auditorium");
    box(q,palette.wood,rect(ux-.572,ux+.572,z-.060,z+.055,2.09,2.24),"auditorium");
    // The wall lamp and tarnished hardware signal an ordinary open passage.
    const zh=z+.059;
    wz(q,palette.brass,zh,ux+.52,ux+.558,1.38,1.56,"auditorium");
    wz(q,palette.brass,zh,ux-.134,ux+.134,2.135,2.197,"auditorium");
   }else wz(q,palette.lime,z,x+.49,room.x1,0,H,tag);
   wz(q,palette.lime,z,x-.51,x+.51,2.03,H,tag);
   if(key!=="dock")wz(q,shade(palette.black,.74),z+sign*.42,x-.50,x+.50,0,2.03,tag);
   for(const k of [-1,1])box(q,palette.wood,rect(x+k*.50-.045,x+k*.50+.045,z-.054,z+.054,0,2.12),tag);
   box(q,palette.wood,rect(x-.55,x+.55,z-.054,z+.054,2.035,2.139),tag);
   h(q,key==="loader"?palette.tin:palette.wood,.012,x-.47,x+.47,z-.165,z+.16,"floor");
  }
  for(let j=0;j<27;j++){
   const z=room.z0+j*(room.z1-room.z0)/27;
   h(q,shade(palette.pine,.78+j%6*.071),.010,room.x0+.024,room.x1-.025,z+.012,z+.22,"floor");
   if(tier!=="low")for(let i=0;i<5;i++){
    const x=room.x0+.21+rand(j*4+i*9)*4.9;
    h(q,shade(palette.wood,.56+rand(j+i*6)*.52),.011,x,Math.min(room.x1-.031,x+.19+rand(i*j+9)*.13),z+.045+i*.029,z+.051+i*.028,"floor");
   }
  }
  for(let k=0;k<11;k++){
   const y=.108+k*.429;wx(q,shade(palette.lime,.69),room.x0+.005,room.z0,room.z1,y,y+.022,"left");
   const left=key=>key<.25?.24:1.29;
   wz(q,shade(palette.lime,.74),room.z1-.004,room.x0,left(0),y,y+.019,"back");
   wz(q,shade(palette.lime,.74),room.z1-.004,left(1),room.x1,y,y+.019,"back");
  }
  if(tier!=="low"){
   for(let i=0;i<(tier==="high"?102:49);i++){
    const z=room.z0+.19+rand(i*7+47)*(room.z1-room.z0-.47),y=.23+rand(i*13+6)*4.46;
    const c=shade(palette.lime,.68+i%7*.058);
    wx(q,c,room.x0+.007,z,z+.038+(i%4)*.076,y,y+.009+(i%3)*.016,"left");
    if(i%3!==0){
     const x=-2.85+rand(i*8+20)*5.75,Y=.39+rand(i*17+67)*4.28;
     if(Y>2.34||x<.23||x>1.33)
      wz(q,c,room.z1-.006,x,x+.053+(i%5)*.024,Y,Y+.012+(i%2)*.012,"back");
    }
   }
  }
  // A dead take-up line runs to the brace, behind the walking volume.
  box(q,shade(palette.wood,.82),rect(-2.84,-2.69,room.z1-.067,room.z1-.012,0,H),"back");
  box(q,palette.wood,rect(-2.70,2.83,room.z1-.091,room.z1-.022,4.307,4.438),"back");
  for(const [i,x] of [-1.34,-.81,2.17,2.50].entries()){
   const z=room.z1-.136,y=4.305,base=i>1?1.04:.62;
   box(q,palette.tin,rect(x-.046,x+.045,z-.052,z+.059,y-.111,y+.025),"back");
   wz(q,shade(palette.brass,.57+i*.073),z-.012,x-.016,x+.018,base,y-.022,"back");
   wz(q,shade(palette.brass,.73),z-.014,x-.018,x-.007,base+.150,y-.128,"back");
   box(q,palette.wood,rect(x-.053,x+.049,z-.031,z+.079,base-.137,base+.087),"back");
  }
  for(const [i,b] of F.solids.entries()){
   const id=b.id,tread=id.startsWith("tread"),rail=id.startsWith("stair")||id.startsWith("deck rail"),top=b.y1,post=rail&&id.includes("stair"),
    col=tread?shade(palette.wood,.87+i%4*.045):rail?palette.green:id==="floor trap housing"?palette.tin:palette.wood,
    tag=rail&&id.startsWith("deck")?"deck-rail":id==="mezzanine"?"deck":rail&&id.startsWith("stair")?"stair-rail":id==="crank cabinet"?"upper-prop":tread?"step":"world";
   box(q,col,b,tag);
   if(tread){h(q,shade(palette.brass,.51),top+.014,b.x0+.012,b.x1-.012,b.z0+.009,b.z0+.036,tag);
    if(tier!=="low")for(let j=0;j<4;j++)h(q,shade(palette.pine,1.04),top+.015,b.x0+.11*j,b.x1-.031*(j+1),b.z0+.057+j*.048,b.z0+.065+j*.044,tag);}
   if(rail){
    h(q,shade(col,1.32),top+.018,b.x0-.028,b.x1+.027,b.z0-.017,b.z1+.018,tag);
    if(post)wx(q,shade(palette.wood,.89),b.x1+.005,b.z0+.014,b.z1-.018,top-.067,top-.039,tag);
    else wz(q,shade(palette.wood,.93),b.z0-.003,b.x0,b.x1,top-.071,top-.045,tag);
   }
   if(id==="mezzanine"){
    for(let j=0;j<10;j++){
     const z=b.z0+.024+j*(b.z1-b.z0)/10;
     h(q,shade(palette.wood,.75+j%5*.073),top+.009,b.x0+.025,b.x1-.03,z+.023,z+.183,tag);
     h(q,shade(palette.pine,.61+j%2*.20),b.y0-.013,b.x0,b.x1,z,z+.027,tag);
    }
   }
   if(id==="floor trap housing"||id==="crank cabinet"){
    const y=b.y0+.74;
    wz(q,shade(col,.68),b.z0-.006,b.x0+.059,b.x1-.059,y,y+.61,tag);
    wz(q,palette.wood,b.z0-.009,b.x0+.087,b.x1-.088,y+.027,y+.047,tag);
    for(const x of [b.x0+.136,b.x1-.136])
     wz(q,palette.brass,b.z0-.012,x-.026,x+.026,y+.44,y+.493,tag);
    if(tier!=="low"){
     for(let j=0;j<15;j++){
      const x=b.x0+.052+rand(j*17+i)*(b.x1-b.x0-.13),h=b.y0+.18+rand(j*9+i*2)*1.59;
      wz(q,shade(palette.pine,j%2===0?1.34:.69),b.z0-.014,x,x+.017+(j%3)*.013,h,h+.013+j%4*.009,tag);
     }
    }
    for(let j=0;j<7;j++){const y=b.y0+.109+j*.312;
     if(y+.025<top)wz(q,shade(col,.72),b.z0-.005,b.x0+.023,b.x1-.028,y,y+.018,tag);
     if(y+.025<top)wx(q,shade(col,1.17),b.x1+.006,b.z0+.017,b.z1-.012,y,y+.010,tag);
    }
   }
  }
  for(const [i,[x,y,z]] of lampList.entries()){
   const lead=i===2?deck:y+.17;
   const stem=rect(x-.018,x+.018,z-.018,z+.018,y,lead);
   if(lead>y)box(q,palette.tin,stem,i===2?"under-lamp":"top-lamp");
   box(q,palette.tin,rect(x-.149,x+.149,z-.15,z+.15,y-.11,y-.024),i===2?"under-lamp":"top-lamp");
   h(q,shade(palette.light,i===2?.77:.93),y-.119,x-.118,x+.12,z-.115,z+.117,i===2?"under-lamp":"top-lamp");
  }
  const low=C.lower;
  for(const z of [low.z-.51,low.z+.51]){
   box(q,palette.green,rect(low.x-.14,low.x+.14,z-.07,z+.07,0,1.02),"stand");
   h(q,palette.tin,1.021,low.x-.128,low.x+.13,z-.065,z+.064,"stand");
  }
  for(const [i,p] of C.rail.entries()){
   const y=p.y+1.00;
   // Real open side of the rack faces the aisle. Its handles extend over the
   // approach, not through the carrying line.
   box(q,palette.wood,rect(p.x-.112,p.x+.111,2.373,2.49,y-.128,y+.019),"upper-prop");
   box(q,palette.tin,rect(p.x-.081,p.x+.079,2.21,2.398,y-.025,y+.047),"upper-prop");
   wz(q,palette.wood,2.346,p.x-.110,p.x+.110,y+.056,y+.152,"upper-prop");
   marks(q,t.case.e.order[i],{x:p.x,y:y+.105,z:2.342},palette.brass,
    (q,c,x,X,z,Z,y)=>wallmarks((c,v)=>q(c,v,"upper-prop"),c,x,X,z,Z,y));
  }
  box(q,palette.wood,rect(C.note.x-.23,C.note.x+.23,2.57,2.94,deck+.72,deck+1.03),"upper-prop");
  wz(q,palette.tin,2.563,C.note.x-.192,C.note.x+.19,deck+.84,deck+1.011,"upper-prop");
  if(tier!=="low")for(let i=0;i<24;i++){
   const x=-.45+rand(i*11)*1.12,z=.65+rand(i*22)*.35;
   h(q,shade(palette.stain,.74+(i%3)*.14),.014,x,x+.048+rand(i)*.111,z,z+.021+(i%4)*.013,"floor");
  }
 }
 function active(t,q){
  const s=t.case,staff=s.held??(s.seated?C.rail[s.e.correct]:C.lower),y=staff.y+1.08,
    {x,z,angle}=staff,dx=Math.sin(angle),dz=Math.cos(angle);
  const make=(u,v,w)=>[x+dx*u+dz*v,y+w,z+dz*u-dx*v];
  const strip=(c,a,b,n,w)=>q(c,[make(a,-n,w),make(b,-n,w),make(b,n,w),make(a,n,w)],"staff");
  strip(palette.wood,-B.half,B.half,.042,.016);
  for(const i of [-1,1])q(shade(palette.wood,i<0?.74:.91),[make(-B.half,.043*i,.016),make(B.half,.043*i,.016),make(B.half,.043*i,-.05),make(-B.half,.043*i,-.050)],"staff");
  strip(palette.brass,-.86,-.714,.052,.025);strip(palette.tin,.783,.874,.052,.026);
  const type=s.e.mark;
  if(type==="twin rivets"){strip(palette.black,-.837,-.820,.016,.03);strip(palette.black,-.776,-.757,.016,.03);}
  else if(type==="ribbed ferrule")for(let j=0;j<3;j++)strip(palette.black,-.842+j*.043,-.823+j*.043,.043,.03);
  else {strip(palette.black,-.839,-.731,.022,.031);strip(palette.brass,-.819,-.751,.012,.034);}
  if(s.seated){
   const y=deck+1.261,xx=C.note.x,w=.18,col=s.kept?palette.tin:palette.paper;
   wz(q,col,C.note.z-.068,xx-w,xx+w,y-.073,y+.113,"upper-prop");
   if(!s.kept)for(let i=0;i<3;i++)wz(q,palette.rust,C.note.z-.071,xx-.135,xx+.136-i*.033,y-.022+i*.039,y-.014+i*.039,"upper-prop");
  }
  if(s.seated&&!s.kept&&t.rattle>0){
   const p=C.rail[s.e.correct],w=.044+(.27-t.rattle)*.11;
   wz(q,shade(palette.brass,.53+t.rattle*1.74),2.333,p.x-w,p.x+w,p.y+1.177,p.y+1.189,"upper-prop");
  }
  const actor=S.actor(t);if(actor){
   for(const triangle of Shadow({x:actor.position.x,y:actor.feet,z:actor.position.z},.31,.198))
    q([.10,.078,.069],[...triangle,triangle[2]],"shadow");
  }
 }
 const project=(p)=>[643+p[0]*101+p[2]*48,533+p[0]*10-p[1]*84-p[2]*39];
 const cameraPos={x:1.7,z:-7};
 const depth=(v)=>v.reduce((n,x)=>n+.16*x[0]+.025*x[1]-x[2],0)/v.length;
 const fmt=(x)=>x.toFixed(1);
 const poly=(c,v)=>'<polygon fill="rgb('+shade(c,1.31).map(x=>Math.round(x*255)).join(" ")+')" points="'+v.map(x=>project(x).map(fmt).join(",")).join(" ")+'"/>';
 const memo=new Map();
 function staging(t,tier,up){
  const key=[tier,up,t.case.kept,t.case.e.order.join("/")].join("/");
  if(memo.has(key))return memo.get(key);
  let ground=[],world=[];
  shell(t,(c,v,k)=>{
    if(k==="cut"||k==="top-lamp"||!up&&(k==="deck"||k==="deck-rail"||k==="upper-prop")||up&&k==="left"&&v.every(p=>p[1]===0))return;
    const a=poly(c,v);
    if(k==="floor"||k==="back"||k==="left")ground.push(a);
    else world.push([depth(v),a]);
  },tier);
  const value={ground,world};memo.set(key,value);return value;
 }
 function fixed(t,v,tier){
  const upper=v.y>1.56,world=staging(t,tier,upper),pieces=[...world.world];
  active(t,(c,v,k)=>{
   if(k==="upper-prop"&&!upper)return;
   pieces.push([depth(v),poly(c,v)]);
  });
  const enemy=S.actor(t);
  if(enemy&&(enemy.feet<1.58||upper)){
   const {x,z}=enemy.position,p=project([x,enemy.feet,z]),id=A.index(cameraPos,enemy),
    w=56,h=125;
   pieces.push([.16*x-z+.038,'<image x="'+fmt(p[0]-w/2)+'" y="'+fmt(p[1]-h)+'" width="'+w+'" height="'+h+'" href="'+A.url(id)+'" image-rendering="pixelated"/>']);
  }
  const here=project([v.x,v.y+.013,v.z]);
  pieces.push([.16*v.x-v.z,'<ellipse cx="'+fmt(here[0])+'" cy="'+fmt(here[1])+'" rx="10" ry="4" fill="#927b58" opacity=".62"/>']);
  return world.ground.join("")+(t.case.kept?FlyThresholdArt.fixed("fly-audience",tier,project):"")+pieces.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join("");
 }
 function mesh(tier){
  const q=(list,c,v)=>{for(const i of [0,1,2,0,2,3]){list.pos.push(...v[i]);list.color.push(...c);}};
  return {noBellFixtures:true,layout:[{room:S.room,...room}],floor:()=>S.room,sky:[.041,.049,.056],
    buildMesh(t){const data={pos:[],color:[]},add=(c,v)=>q(data,c,v);shell(t,add,tier);
     FlyThresholdArt.native("fly",tier,add);
     if(t.case.kept)FlyThresholdArt.native("fly-audience",tier,add);
     return {pos:new Float32Array(data.pos),color:new Float32Array(data.color)};},
    signature:t=>t.case.e.order.join("/")+"/"+(+t.case.kept),sprite:A.sprite,angle:A.index,spriteSize:[.38,1.80],dynamicQuads:55,
    dynamicSignature:t=>{
      const a=S.actor(t),p=t.case.held;
      return [t.case.seated,t.case.kept,t.rattle.toFixed(3),...(p?[p.x,p.y,p.z,p.angle]:[]),...(a?[a.position.x,a.feet,a.position.z]:[])].join("/");
    },
    dynamic(t,draw){active(t,(c,v)=>draw(c,...v));},
    practicals:lampList.map(([x,y,z],i)=>DreamPracticalLight.config({x,y:y-.12,z,axis:[0,-1,0],
      zone:i===0?[-3,-1.31,-2.71,1.18]:i===1?[-1.48,1.04,1.13,3.23]:[.1,3.04,1.42,3.26],
      phase:.4+i*.68,level:i===1?.73:.57,tint:i===1?[.98,.71,.42]:[.61,.72,.78]}))};
 }
 function thresholdStock(tier,after=false){
  const output=[];
  shell(S.fresh(0,after?{kept:true}:null),(c,v,k)=>output.push([c,v,k]),tier);
  return output;
 }
 return {fixed,at:p=>project([p.x,p.y,p.z]),mesh,thresholdStock};
})(FlyLoftSpace,FlyLoftFloor,FlyLoftCueBaton,FlyLoftCase,FlyLoftFootShadow,FlyLoftActorArt);
