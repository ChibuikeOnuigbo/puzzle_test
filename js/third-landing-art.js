"use strict";
const ThirdLandingArt=((D,Patina)=>{
 const ink={tar:[.143,.131,.128],wall:[.362,.343,.316],floor:[.348,.284,.227],wood:[.419,.329,.237],oak:[.527,.403,.26],leaf:[.256,.278,.266],
  iron:[.258,.275,.28],card:[.62,.527,.347],seam:[.302,.539,.518],seal:[.734,.299,.207],black:[.103,.116,.129]};
 const scale=(c,k)=>c.map(n=>Math.min(1,n*k)),P=(x,y,z)=>[x,y,z];
 function mesh(t,q="high"){
  const p=[],c=[],bounds=D.hall;
  const quad=(rgb,...v)=>{for(const i of [0,1,2,0,2,3]){p.push(...v[i]);c.push(...rgb);}};
  const spread=(v,t)=>{for(const i of [0,1,2,0,2,3]){p.push(...v[i]);c.push(...t[i]);}};
  const wood=(axis,a,b,lo,hi,fixed,tint,mirror)=>Patina.paint({axis,a,b,lo,hi,fixed,mirror},q,tint,spread);
  const plate=(rgb,x,X,y,Y,z)=>quad(rgb,P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z));
  const side=(rgb,z,Z,y,Y,x)=>quad(rgb,P(x,y,z),P(x,y,Z),P(x,Y,Z),P(x,Y,z));
  const floor=(rgb,x,X,z,Z,y)=>quad(rgb,P(x,y,z),P(X,y,z),P(X,y,Z),P(x,y,Z));
  function box(rgb,x,X,y,Y,z,Z){
   plate(scale(rgb,.81),x,X,y,Y,z);plate(scale(rgb,.77),x,X,y,Y,Z);
   side(scale(rgb,.64),z,Z,y,Y,x);side(scale(rgb,.89),z,Z,y,Y,X);
   floor(rgb,x,X,z,Z,Y);
  }
  const {x0,x1,z0,z1}=bounds,zExit=D.plans.z,za=zExit-.49,zb=zExit+.49;
  floor(ink.floor,x0,x1,z0,z1,0);floor(ink.black,x0,x1,z0,z1,2.78);
  side(ink.wall,z0,z1,0,2.78,x0);
  const east=scale(ink.wall,.84);
  side(east,z0,za,0,2.78,x1);side(east,zb,z1,0,2.78,x1);side(east,za,zb,2.17,2.78,x1);
  const end=x1+.84;
  floor(scale(ink.floor,.62),x1,end,za,zb,.011);floor(ink.tar,x1,end,za,zb,2.17);
  plate(scale(ink.wall,.53),x1,end,0,2.17,za);plate(scale(ink.wall,.68),x1,end,0,2.17,zb);side(scale(ink.wall,.52),za,zb,0,2.17,end);
  side(ink.black,za+.11,zb-.12,1.04,1.73,end-.011);
  side(scale(ink.wall,.81),za+.14,zb-.15,1.085,1.69,end-.016);
  side(ink.card,za+.23,zb-.19,1.36,1.41,end-.020);
  side(ink.seam,za+.23,zb-.21,1.21,1.247,end-.020);
  plate(ink.wall,x0,x1,0,2.78,z0);plate(scale(ink.wall,.85),x0,x1,0,2.78,z1);
  for(let i=0;i<18;i++){
   const z=z0+.44*i;
   floor(ink.tar,x0,x1,z,z+.023,.008);
   if(q!=="low"){
    const x=[-1.42,1.11,.31,-.77,1.85][i%5];floor(scale(ink.floor,.85),x,x+.025,z+.022,Math.min(z1,z+.44),.008);
    if(q==="high")for(let j=0;j<4;j++){
     const s=x0+.32+(i*661+j*277)%646/100;floor(scale(ink.floor,j%2?.93:1.12),s,s+.22+j*.09,z+.07+j*.085,z+.082+j*.085,.009);
    }
   }
  }
  side(ink.wood,z0,z1,.04,.35,x0+.004);side(ink.oak,z0,z1,.32,.36,x0+.013);
  for(const [z,Z] of [[z0,za],[zb,z1]]){side(ink.wood,z,Z,.04,.35,x1-.004);side(ink.oak,z,Z,.32,.36,x1-.013);}
  for(const z of [z0+.005,z1-.005]){plate(ink.wood,x0,x1,.04,.35,z);plate(ink.oak,x0,x1,.32,.36,z+(z<0?.009:-.009));}
  for(const b of D.racks){
   if(b.kind==="cage"){box(ink.tar,b.x0,b.x1,0, .91,b.z0,b.z1);box(ink.oak,b.x0,b.x1,.91,.98,b.z0,b.z1);continue;}
   const {x0:x,x1:X,z0:z,z1:Z,h}=b;
   box(b.kind==="rack"?ink.leaf:ink.wood,x,X,0,h,z,Z);
   box(ink.oak,x,X,h-.116,h,z-.023,Z+.024);
   if(b.kind==="rack"){
    // Refaced wardrobe panels, with a shallow raised frame on each
    // broad side. Insets live less than 1cm outside the collision hull.
    for(const [wall,dir] of [[x,-1],[X,1]]){
     const edge=wall+dir*.008,ap=.075,lo=.14,hi=h-.17,mid=(z+Z)*.5;
     wood("x",z+ap,Z-ap,lo,hi,wall+dir*.004,scale(ink.leaf,dir<0?.79:.99),dir<0);
     for(const run of [z+.037,Z-.070])side(scale(ink.oak,.65),run,run+.033,lo,hi,edge);
     for(const y of [lo,hi-.04])side(scale(ink.oak,.68),z+.042,Z-.041,y,y+.04,edge);
     side(scale(ink.tar,.78),mid-.014,mid+.018,lo+.04,hi-.04,edge+.001*dir);
     const latchY=Math.min(1.38,h-.48);
     side(ink.iron,mid-.095,mid+.095,latchY-.10,latchY+.11,wall+dir*.011);
     side(ink.oak,mid-.07,mid+.07,latchY-.035,latchY+.025,wall+dir*.014);
     for(const zz of [mid-.077,mid+.067])for(const yy of [latchY-.071,latchY+.075])
      side(scale(ink.card,.68),zz,zz+.013,yy,yy+.012,wall+dir*.015);
    }
    for(const [wall,dir] of [[z,-1],[Z,1]]){
     wood("z",x+.068,X-.068,.15,h-.17,wall+dir*.005,scale(ink.leaf,dir<0?.92:.83),dir>0);
     for(const xx of [x+.036,X-.068])plate(scale(ink.oak,.63),xx,xx+.036,.14,h-.15,wall+dir*.01);
     for(const y of [.14,h-.189])plate(scale(ink.oak,.66),x+.043,X-.041,y,y+.037,wall+dir*.01);
    }
   }
   for(const y of [.21,.62,1.02,1.49,1.86])if(y<h-.13){
    plate(scale(ink.oak,.6),x+.025,X-.025,y,y+.049,z-.007);
    side(scale(ink.oak,.63),z+.03,Z-.03,y,y+.045,X+.009);
    if(b.kind==="rack")side(scale(ink.oak,.49),z+.02,Z-.02,y-.013,y+.031,x-.009);
   }
   if(b.kind==="bench"){
    box(ink.oak,x-.012,X+.012,h-.12,h,z-.018,Z+.015);
    plate(ink.seam,x+.09,X-.12,.35,1.21,z-.012);
    for(let i=0;i<5;i++)plate(scale(ink.seam,.67+i*.044),x+.12+i*.26,x+.158+i*.26,.36,1.21,z-.013);
   }
  }
  const z=3.142;
  for(const [i,o] of D.targets.entries()){
   box(ink.wood,o.x-.61,o.x+.61,.987,1.58,3.18,3.72);
   box(ink.oak,o.x-.65,o.x+.65,1.53,1.63,3.155,3.76);
   box(ink.leaf,o.x-.53,o.x+.53,1.043,1.48,3.134,3.19);
   wood("z",o.x-.515,o.x+.515,1.054,1.457,3.129,scale(ink.wood,.83),i%2===1);
   const [symbol,stitches]=t.e.order[i];
   for(const [j,x] of [o.x-.453,o.x+.373].entries()){
    plate(scale(ink.leaf,.75),x,x+.078,1.053,1.48,z-.016);
    plate(ink.iron,x-.017,x+.095,1.342,1.418,z-.021);
    plate(scale(ink.oak,.94),x+.002,x+.077,1.359,1.389,z-.024);
    for(const y of [1.104,1.449])plate(scale(ink.oak,.69+j*.03),x+.028,x+.048,y,y+.018,z-.022);
   }
   plate(ink.card,o.x-.28,o.x+.28,1.084,1.414,z-.014);
   const x=o.x-.09,y=1.251,r=.097,d=z-.03;
   if(symbol===0){
    const v=(a,R)=>P(x+Math.cos(a)*R,y+Math.sin(a)*R,d);
    for(let j=0;j<8;j++){const a=j*Math.PI/4,b=a+Math.PI/4;quad(ink.black,v(a,r),v(b,r),v(b,r*.69),v(a,r*.69));}
   }else if(symbol===1){
    plate(ink.black,x-r,x+r,y-r,y+r,d);plate(ink.card,x-.065,x+.065,y-.065,y+.065,d-.003);
   }else{
    quad(ink.black,P(x-r,y-r,d),P(x+r,y-r,d),P(x,y+r,d),P(x,y+r,d));quad(ink.card,P(x-.054,y-.062,d-.003),P(x+.054,y-.062,d-.003),P(x,y+.052,d-.003),P(x,y+.052,d-.003));
   }
   for(let j=0;j<=stitches;j++)plate(ink.seal,o.x+.04+j*.054,o.x+.059+j*.054,1.177,1.311,d-.004);
   if(t.s.tag===i)plate(ink.leaf,o.x-.275,o.x+.275,1.091,1.405,d-.011);
  }
  const x=D.door.x,zz=z0+.032;
  plate(ink.tar,x-.67,x+.67,0,2.41,zz);plate(scale(ink.oak,.79),x-.57,x+.57,.04,2.30,zz+.014);
  plate(ink.black,x-.47,x+.47,.08,2.22,zz+.021);
  plate(ink.leaf,x-.39,x+.38,.08,2.15,zz+.028);plate(ink.iron,x+.22,x+.33,.99,1.13,zz+.035);
  for(const [z,Z] of [[za-.115,za],[zb,zb+.115]]){
   box(ink.oak,x1-.116,x1+.03,0,2.24,z,Z);
   side(ink.iron,z+.021,Z-.022,.25,.31,x1-.118);
   side(ink.iron,z+.021,Z-.022,1.92,1.98,x1-.118);
  }
  box(ink.oak,x1-.112,x1+.038,2.17,2.28,za-.115,zb+.115);
  box(ink.wood,x1-.145,x1+.046,.006,.038,za-.032,zb+.032);
  box(ink.oak,-.33,.33,2.60,2.69,.26,.52);box(ink.card,-.19,.19,2.578,2.60,.31,.46);
  return {pos:new Float32Array(p),color:new Float32Array(c)};
 }
 const path=(d,fill="none",stroke="none",w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,f,s="none",k=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const ellipse=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const G=(id,s)=>'<g id="v_'+id+'">'+s+'</g>';
 const left=[132,181,156,332],right=[991,181,156,332];
 function doorview(id,to,box,preview){
  const [x,y,w,h]=box,cut="tl-cut-"+id,inside={x:x+9,y:y+10,width:w-18,height:h-11};
  return G(id,'<g data-wall-frame="'+box+'"><defs><clipPath id="'+cut+'">'+rect(inside.x,inside.y,inside.width,inside.height,"white")+
   '</clipPath></defs>'+rect(x,y,w,h,"url(#tl-metal)","#312820",5)+rect(inside.x,inside.y,inside.width,inside.height,"#191d1d","#8d7052",2)+
   (preview?"":DoorwayView.slot(to,inside,{cut}))+path("M"+(x-2)+" 513h"+(w+4),"none","#a18b6d",2)+'</g>');
 }
 const mark=(x,y,[shape,n])=>'<g data-case-emboss="'+shape+'-'+n+'">'+
  (shape===0?ellipse(x,y,17,17,"#393128")+ellipse(x,y,11,11,"#b69c76"):
   shape===1?rect(x-16,y-16,32,32,"none","#393128",5):path("M"+x+" "+(y-16)+"l17 31h-34Z","none","#393128",5))+
  Array.from({length:n+1},(_,i)=>path("M"+(x+30+9*i)+" "+(y-12)+"v23","none","#873d30",4)).join("")+'</g>';
 function shell(q){
  return '<defs><linearGradient id="tl-metal" x2=".18" y2="1"><stop stop-color="#927b60"/><stop offset=".46" stop-color="#574c42"/><stop offset="1" stop-color="#352b27"/></linearGradient>'+
   '<radialGradient id="tl-light"><stop stop-color="#dbaf79" stop-opacity=".39"/><stop offset="1" stop-color="#090b10" stop-opacity="0"/></radialGradient></defs>'+
   rect(0,0,1280,720,"#25272a")+rect(96,45,1088,468,"#4a433f")+(q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="96" y="45" width="1088" height="468" preserveAspectRatio="none" opacity=".34"/>')+
   path("M96 45 0 0v720l96-207Zm1088 0 96-45v720l-96-207Z","#262627")+path("M96 513h1088l96 207H0Z","#3b312b")+
   path("M96 513h1088m-1144 106h1200m-873-106-101 207m374-207v207m286-207 102 207","none","#2a2521",3)+
   ellipse(652,270,522,320,"url(#tl-light)")+path("M651 0v79m-19 3h38l19 20h-76Z","url(#tl-metal)","#52412e",3)+ellipse(651,104,26,4,"#ccb07f");
 }
 function draw(id,t,q,hs,preview=false){
  const freight=id===D.room,o=(id,x,y,w,h,label)=>hs("tl-"+id,x,y,w,h,label,"v_tl-"+id);
  const label=n=>["ring","square","triangle"][n[0]]+", "+(n[1]+1)+" red "+(n[1]===0?"stitch":"stitches");
  let a=doorview("tl-back",freight?D.office:D.parent,left,preview),o2=preview?"":o("back",...left,"Return through the open doorway");
  if(!freight){
   a+=doorview("tl-forward",D.room,right,preview)+
     path("M497 173l140-31 142 31","none","#332c25",3)+rect(501,173,274,188,"url(#tl-metal)","#2e231b",4)+
     rect(511,183,254,168,"#30271d","#9a7952",2)+
     (q==="low"?path("M517 343h241v-152l-54 50h-50l-55 54Z","#40372f")+rect(534,269,49,48,"#504033")+rect(670,278,64,44,"#4d3e31"):
      '<image href="art/north-clock/trunk-contact.webp" x="516" y="188" width="244" height="158" preserveAspectRatio="xMidYMid slice"/>')+
     path("M519 191h237m-237 151h237","none","#887054",1.4)+ellipse(637,604,278,39,"#241f1b")+
     path("M436 467h372l74 45H369Zm-58 45h500v25H378Zm37 25h22v69h-22Zm407 0h22v69h-22Z","url(#tl-metal)","#332820",4)+
     path("M489 467h142l33 40H505Z","#b69c76","#5e4a37",3)+
     mark(556,487,t.e.correct)+path("M678 469h93l38 32H689Z","#443a2f","#78654c",3);
   if(t.s.tag!==null&&!t.s.kept)a+=G("tl-file",path("M705 478h65l20 18h-73Z","#ba9f72","#624d37",2));
   if(!preview){
    o2+=o("forward",...right,"Walk onto the third landing");
    if(t.s.tag!==null&&!t.s.kept)o2+=o("file",685,452,126,59,"File the recovered luggage slip");
   }
  }else{
   if(StitchedPlanRoom.enabled()){
    a+=doorview("sp-entry",StitchedPlan.office,right,preview);
    if(!preview)o2+=hs("sp-entry",...right,"Enter the plan closet","v_sp-entry");
   }
   a+=ellipse(646,570,337,34,"#241d18")+path("M332 497h631l75 51H274Zm-54 51h755v27H278Z","url(#tl-metal)","#30261f",4);
   for(let i=0;i<3;i++){
    const x=356+i*216;a+=G("tl-case-"+i,rect(x,344,166,151,"url(#tl-metal)","#392c23",5)+
     path("M"+(x-4)+" 344h174v18h-174Z","#765c43","#463427",3)+rect(x+49,394,92,62,t.s.tag===i?"#534538":"#b69c76","#6b523b",2)+(t.s.tag===i?path("M"+(x+54)+" 399h81m-81 51h81","none","#605344",2):mark(x+76,426,t.e.order[i]))+
     path("M"+(x+20)+" 361v130m122-130v130","none","#332b25",5));
    if(!preview&&t.s.tag===null)o2+=o("case-"+i,x,343,166,151,"Check the case with a "+label(t.e.order[i]));
   }
   if(!preview){
    a+=G("tl-world",rect(1170,630,72,56,"#302921","#7c624b",2)+path("M1188 646l18-8 18 8v20l-18 8-18-8Zm18 11v17m-18-28 18 11 18-11","none","#cdb38b",2));
    o2+=o("world",1168,627,76,61,"Walk the freight landing in 3D");
   }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-third-landing="'+id+'" data-door-wall="96,45,1184,513"><g id="layer-back">'+
   shell(q)+'</g><g id="layer-mid">'+a+'</g><g id="layer-front"></g><g id="hotspots">'+o2+'</g></svg>';
 }
 return Object.freeze({mesh,draw});
})(ThirdLanding,FreightPatina);
