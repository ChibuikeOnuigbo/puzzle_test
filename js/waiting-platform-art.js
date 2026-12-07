"use strict";
const WaitingPlatformArt=(D=>{
 const p=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const r=(x,y,w,h,f,s="none",k=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const e=(x,y,a,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>';
 const g=(id,x)=>'<g id="v_wp-'+id+'">'+x+'</g>';
 const xyz=(x,y,z)=>[x,y,z],osc=(c,a)=>c.map(n=>n*a);
 const wood=[.32,.257,.192],iron=[.32,.365,.337],red=[.263,.152,.117],brass=[.63,.439,.237],dark=[.153,.164,.155],sil=[.089,.098,.078],brick=[.235,.216,.193];
 const nRound=n=>Math.round(n*100)/100;
 const px=([x,y,z])=>[nRound(640+x*(102-4*(z+3.55))),nRound(639-(z+3.55)*48-y*(109-6*(z+3.55)))];
 const poly=(c,pts)=>'<polygon fill="rgb('+c.map(v=>Math.round(v*255)).join(' ')+')" stroke="#27241f" stroke-width="1.0" points="'+pts.map(v=>px(v).join(",")).join(" ")+'"/>';
 function box(add,c,b,y=0){
  const {x0:a,x1:x,z0:z,z1:v,h}=b,q=(i,j,k)=>xyz(i,j,k);
  add(osc(c,.99),q(a,h,z),q(x,h,z),q(x,h,v),q(a,h,v));
  add(osc(c,.83),q(a,y,z),q(x,y,z),q(x,h,z),q(a,h,z));
  add(osc(c,.61),q(a,y,v),q(x,y,v),q(x,h,v),q(a,h,v));
  add(osc(c,.72),q(a,y,z),q(a,y,v),q(a,h,v),q(a,h,z));
  add(osc(c,.76),q(x,y,z),q(x,y,v),q(x,h,v),q(x,h,z));
 }
 const part=(x0,x1,z0,z1,h)=>({x0,x1,z0,z1,h});
 function stage(add,quality){
  const {x0:a,x1:x,z0:z,z1:v}=D.hall,H=2.87,l=-.05,d=.63;
  const plane=(c,A,B,h,z)=>add(c,xyz(A,0,z),xyz(B,0,z),xyz(B,h,z),xyz(A,h,z));
  plane(brick,a,x,H,v);
  for(let j=0;j<7;j++){
   const y=.34+j*.36;
   add(osc(brick,.83-j*.013),xyz(a,y,v-.009),xyz(x,y,v-.009),xyz(x,y+.015,v-.009),xyz(a,y+.015,v-.009));
   if(quality!=="low")for(let i=0;i<8;i++){
    const k=a+.26+i*.92+(j%2)*.48;
    add(osc(brick,.87),xyz(k,y,v-.011),xyz(k+.023,y,v-.011),xyz(k+.023,y+.36,v-.011),xyz(k,y+.36,v-.011));
   }
  }
  for(const x of [-2.31,2.63]){
   box(add,osc(iron,.79),part(x-.057,x+.057,v-.119,v-.026,2.86),.01);
   for(const y of [.36,.91,1.68,2.38])box(add,iron,part(x-.091,x+.091,v-.130,v-.058,y+.042),y-.04);
  }
  const sign=(a,b,y,h,f)=>add(f,xyz(a,y,v-.028),xyz(b,y,v-.028),xyz(b,h,v-.028),xyz(a,h,v-.028));
  sign(-1.34,1.34,1.84,2.39,osc(wood,1.24));
  sign(-1.27,1.27,1.89,2.32,sil);
  for(const x of [-.89,-.49,-.09,.31,.71])sign(x,x+.17,2.05,2.14,osc(brass,.83));
  plane(dark,a,l-d,H,z);plane(dark,l+d,x,H,z);
  add(iron,xyz(l-d,2.23,z),xyz(l+d,2.23,z),xyz(l+d,H,z),xyz(l-d,H,z));
  for(const Z of [z,z-.44])plane(wood,l-d-.11,l-d,2.43,Z);
  for(const Z of [z,z-.44])plane(wood,l+d,l+d+.11,2.43,Z);
  for(const X of [a,x])add(osc(brick,.68),xyz(X,0,z),xyz(X,0,v),xyz(X,H,v),xyz(X,H,z));
  add(osc(wood,.51),xyz(a,-.003,z),xyz(x,-.003,z),xyz(x,-.003,v),xyz(a,-.003,v));
  for(let i=0;i<19;i++){
   const d1=z+(v-z)*i/19,d2=z+(v-z)*(i+1)/19-.009;
   for(let k=0;k<6;k++){
     const x1=a+(x-a)*k/6,x2=a+(x-a)*(k+1)/6-.007;
     add(osc(wood,.69+((i*7+k*11)%13)*.022),xyz(x1,0,d1),xyz(x2,0,d1),xyz(x2,0,d2),xyz(x1,0,d2));
     if(quality!=="low"&&i%3===k%3)
      add(osc(wood,.91),xyz(x1+.12,.002,d1+.055),xyz(x2-.21,.002,d1+.082),xyz(x2-.21,.002,d1+.09),xyz(x1+.14,.002,d1+.061));
   }
  }
  for(const b of D.solids){
   const c=b.kind==="cabinet"?iron:b.kind==="box"?wood:red;box(add,c,b);
   box(add,osc(c,1.3),part(b.x0-.032,b.x1+.032,b.z0-.029,b.z1+.029,b.h+.016),b.h-.055);
  }
  const rail=part(-2.89,.94,.671,.795,2.43);
  box(add,osc(iron,.74),rail,2.40);
  box(add,osc(brass,.67),part(-2.87,.95,.60,.632,.012),0);
  for(const x of [-1.86,-.12])box(add,brass,part(x-.154,x+.155,.59,.634,.016),.005);
  box(add,iron,part(-.56,.57,2.24,2.38,2.69),2.61);
  box(add,brass,part(-.41,.43,2.25,2.37,2.613),2.604);
  box(add,wood,part(-3.38,-3.04,2.85,3.56,1.17),.22);
  box(add,red,part(-3.26,-3.01,3.39,3.55,1.95),1.20);
  for(let i=0;i<8;i++)box(add,osc(brass,.69+i/80),part(-3.25,-3.00,3.365,3.395,1.29+i*.075),1.268+i*.075);
 }
 function moving(s,add){
  const b=D.screen(s);
  box(add,iron,b,.072);
  box(add,osc(iron,1.40),part(b.x0-.031,b.x1+.031,b.z0-.031,b.z1+.031,2.385),2.287);
  box(add,osc(iron,.7),part(b.x0-.019,b.x1+.019,b.z0-.019,b.z1+.019,.11),.035);
  for(const [z,Z] of [[b.z0-.014,b.z0],[b.z1,b.z1+.014]])for(const x of [b.x0+.13,b.x1-.13])
   box(add,osc(iron,.68),part(x-.031,x+.031,z,Z,2.28),.107);
  const hit=D.latch(s);
  box(add,brass,part(hit.x-.086,hit.x+.08,b.z0-.13,b.z0-.005,hit.y+.087),hit.y-.075);
  if(!s.kept){
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5,b=(j+1)*Math.PI/5;
    add(osc(brass,.62+.11*Math.sin(a)),xyz(2.41,1.39+Math.cos(a)*.094,2.91+Math.sin(a)*.086),
     xyz(2.72,1.39+Math.cos(a)*.094,2.91+Math.sin(a)*.086),
     xyz(2.72,1.39+Math.cos(b)*.094,2.91+Math.sin(b)*.086),
     xyz(2.41,1.39+Math.cos(b)*.094,2.91+Math.sin(b)*.086));
   }
   box(add,red,part(2.37,2.76,2.84,3.19,1.289),1.271);
  }
 }
 function mesh(quality){
  return {sky:[.026,.022,.023],layout:[],practicals:[
   DreamPracticalLight.config({x:0,y:2.60,z:2.3,zone:[-3.94,3.94,-3.54,3.84],axis:[.1,-1,-.13],level:.59,phase:.1,steady:true,tint:[1,.72,.47]}),
   DreamPracticalLight.config({x:-2.8,y:2.26,z:2.64,zone:[-3.94,-1.8,1.08,3.84],axis:[.14,-1,.02],level:.29,phase:.4,steady:true,tint:[.49,.73,.77]})],
   carriedLamp:"torch",movingLampBox:D.screen,lampBoxes:D.solids.slice(0,2),lampFootprint:(x,z,s)=>D.floor(s,x,z,.065),
   sprite:i=>WardGiant.sprite(i,quality),angle:(v,a)=>WardGiant.frameIndex(v,a,false),
   spriteSize:[.44,1.96],noBellFixtures:true,contactShadow:true,shadowSize:[.32,.19],
   buildMesh(){const pos=[],color=[],add=(c,a,b,d,e)=>{for(const f of [a,b,d,a,d,e]){pos.push(...f);color.push(...c);}};
    stage(add,quality);
    const {x0:a,x1:x,z0:z,z1:v}=D.hall;
    add(osc(brick,.56),xyz(a,2.872,z),xyz(a,2.872,v),xyz(x,2.872,v),xyz(x,2.872,z));
    for(const Z of [-2.72,-.14,2.11])box(add,osc(wood,.69),part(a+.01,x-.01,Z,Z+.145,2.87),2.74);
    return {pos:new Float32Array(pos),color:new Float32Array(color)};},
   signature:()=>0,dynamicQuads:80,dynamicSignature:s=>[s.kept,D.placement(s).toFixed(3)].join("/"),dynamic:moving
  };
 }
 const hatch=[350,622,225,74],turn=[763,135,87,73];
 function clue(s,preview){
  return g("turn",'<g transform="translate(807 169)">'+e(0,0,38,37,"#261e18")+e(0,0,32,32,"#8a6c4d")+
   (s.turned?r(-9,-30,20,60,"#463b2d","#b19466",2)+p("M1-21V23","none","#b49468",2):
    e(0,0,27,27,"#b49c72")+p("M0-17v19l12 8m-27-23 2 3m-5 11h3m2 9 3-2","none","#4c3d2e",2))+
    r(-44,-8,6,19,"#695139","#392c21")+r(36,-9,7,20,"#695139","#392c21")+'</g>')+
   g("entry",FloorHatchArt.draw({id:"wp-clock",x:hatch[0],y:hatch[1],w:hatch[2],h:hatch[3],kind:"stair",rail:true,tone:"iron"}));
 }
 const sort=(a,b)=>b.v.reduce((s,v)=>s+v[2],0)-a.v.reduce((s,v)=>s+v[2],0);
 function motion(s,v,preview=false){
  const a=[];moving(s,(c,...v)=>a.push({c,v}));
  const act=D.actor(s),all=a.sort(sort).map(x=>poly(x.c,x.v)).join("");
  const fig=act?(()=>{const [x,y]=px([act.position.x,0,act.position.z]),k=1-.06*(act.position.z+2);
   return '<g data-platform-watcher="" transform="translate('+x+' '+y+') scale('+k+')">'+e(0,0,26,8,"#252321")+
    p("M-28-139l11-18h30l16 16 24 85-29 2-5 50H5L0-42-8-3h-16l-3-53-21 5Z","#333c36","#1f2722",2)+
    p("M-15-171l8-18h18l12 20-6 21-11 9-17-12Z","#665745","#302d26",2)+
    p("M-27-174q34-14 58 1l-4 10h-51Z","#2d332d","#8c8267",1.2)+p("M-9-162h7m8 0h7","none",s.unit.frozen?"#d5be80":"#272722",2.4)+'</g>';})():"";
  const near=act&&act.position.z<D.screen(s).z0,screen=near?all+fig:fig+all;
  const [x,y]=px([v.x,0,v.z]);
  return screen+(preview?"":g("position",e(x,y,13,5,s.crouched?"#7f936e":"#bd9d69")));
 }
 function fixed(s,v,q,hs,preview=false){
  const a=[],collect=(c,...v)=>a.push({c,v});stage(collect,q);
  const ground=a.slice(0);
  const [doorX,doorY]=px([0,0,-2.84]);
  const exit=g("back",p("M"+(doorX-48)+" "+(doorY+13)+"h96l-17 40h-64Z","#343431","#9a825f",2)+
   p("M"+(doorX-28)+" "+(doorY+21)+"h54m-58 9h62m-66 9h70","none","#958267",2));
  let hits="";
  if(!preview){
   const hs0=(id,x,y,w,h,label)=>hs("wp-"+id,x,y,w,h,label,"v_wp-"+id);
   hits=hs0("world",1167,643,60,52,"Walk the platform in first person")+
    hs0("lamp",63,642,56,48,v.lamp?"Lower the torch":"Raise the torch")+
    hs0("cover",137,642,56,48,s.crouched?"Stand up":"Crouch below the bench");
   if(D.closing(v))hits+=hs0("back",doorX-51,doorY+10,102,55,"Climb back to the recorder");
   D.pads.forEach((b,i)=>{if(D.walk(s,v,b)&&Math.hypot(v.x-b.x,v.z-b.z)>.18){
    const [x,y]=px([b.x,0,b.z]);hits+=hs0("pad-"+i,x-44,y-22,88,44,"Walk to the "+["entrance","left rail","right rail","far left","far right","the screen footplate"][i]);}});
   for(const t of D.things(s).filter(t=>t.id!=="back"))if(Math.hypot(v.x-t.x,v.z-t.z)<t.reach){
    const [x,y]=px([t.x,t.y,t.z]);hits+=hs0(t.id,x-40,y-25,80,50,t.label);
   }
  }
  const icon=(id,x,y,d)=>g(id,r(x,y,53,46,"#26251f","#75664b",1.7)+p(d,"none","#bd9e6d",2.4));
  const padArt=D.pads.map((a,i)=>{const [x,y]=px([a.x,0,a.z]);return g("pad-"+i,e(x,y,32,9,"#443b2c")+
   p("M"+(x-10)+" "+(y+3)+"l10-6 10 6","none","#ae9266",2));}).join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-waiting-platform=""><g id="layer-back">'+r(0,0,1280,720,"#202422")+
   ground.map(o=>poly(o.c,o.v)).join("")+'</g><g id="layer-mid" pointer-events="none">'+padArt+'<g id="wp-motion">'+motion(s,v,preview)+'</g>'+(preview?"":
   exit+icon("lamp",63,642,"M77 681l15-19m-9 0h16l-4 11m12-12 3-3")+icon("cover",137,642,"M152 662l11 11 13-11m-26 17h30")+
   icon("world",1167,643,"M1178 658l15-6 16 6v16l-16 7-15-7Zm0 0 15 7 16-7m-16 7v16")+
   g("slide","")+g("take",""))+'</g><g id="layer-front"></g><g id="hotspots">'+hits+'</g></svg>';
 }
 return Object.freeze({mesh,fixed,motion,clue,hatch,turn});
})(WaitingPlatform);
