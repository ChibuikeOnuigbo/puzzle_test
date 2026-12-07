/* Four physical tracks and their four original rack silhouettes. Toe and
 * heel are drawn by the same template at both evidence locations. */
"use strict";
const SecondHeadcountArt=(W=>{
 const R=(x,y,w,h,f,s="none",k=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const P=(d,f,s="none",k=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const E=(x,y,r,h,f,s="none")=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+s+'"/>';
 const G=(id,a)=>'<g id="v_'+id+'">'+a+'</g>';
 const V=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
 const A=(s,f)=>Array.from({length:s},(_,i)=>f(i)).join("");
 const l=[148,215,160,325],r=[972,215,160,325];
 const note=["crescent heel","square-cut heel","split heel","two nail heads"];
 function material(n,q,x,y,w,h,o){
  return q==="low"?"":'<image href="art/north-clock/'+n+'-'+q+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" opacity="'+o+'" preserveAspectRatio="none" pointer-events="none"/>';
 }
 function door(id,to,d,preview){
  const [x,y,w,h]=d,slot={x:x+11,y:y+10,width:w-22,height:h-10},c="sc-door-"+id;
  return G(id,'<g data-wall-frame="'+d+'"><defs><clipPath id="'+c+'">'+R(slot.x,slot.y,slot.width,slot.height,"white")+
    '</clipPath></defs>'+R(x,y,w,h,"url(#sc-wood)","#28201e",6)+R(x+4,y+2,w-8,h-2,"none","#a58665",2)+
    R(slot.x,slot.y,slot.width,slot.height,"#222823")+(preview?"":DoorwayView.slot(to,slot,{cut:c}))+
    P("M"+(x+1)+" "+(y+h)+"h"+(w-2),"none","#c1a486",2)+'</g>');
 }
 function house(x,y){
   return E(x+4,y+3,3.3,3,"#232528")+E(x,y,2.5,2.4,"#8b7456");
 }
 function boot(profile,x,y,scale,angle,ink,ground,shine=false){
  const heels={
   crescent:P("M-8 12h16v7q-8-2-9 8q-7 0-7-5Z",ink),
   notch:P("M-8 12h16v14H2v-7h-10Z",ink),
   split:P("M-8 12h16v6h-16Z M-8 22h16v6h-16Z",ink),
   double:P("M-8 12h16v16h-16Z",ink)+E(-3,20,1.7,1.8,ground)+E(3,20,1.7,1.8,ground)};
  return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+
   P("M-10 7c-4-8-6-16-5-23 0-7 6-11 13-11 9 0 16 6 16 14 0 5-2 13-5 20q-9 4-19 0Z",ink)+heels[profile]+
   P("M-10-17Q-2-21 7-16M-9-10Q-1-14 8-10M-7-3Q0-6 6-3","none",ground,1.4)+
   (shine?P("M-12-13q-1-9 9-12M10-11l-1 7","none","#a1a79a",1.4)+E(-17,5,1.3,1.1,"#7a8f87")+E(13,13,1.3,1.3,"#93a99f"):"")+'</g>';
 }
 function trails(e){
  const x=[434,570,720,840];
  return e.trails.map((o,i)=>{
   const turn=o.inward?180:0,ink=o.wet?"#696c55":"#78684f",g=o.wet?"#2d322b":"#5f5548";
   const info=(o.wet?"Glossy fresh ":"Dry old ")+(o.inward?"inward":"outward")+" footprints, "+note[W.profiles.indexOf(o.profile)]+".";
   return '<g data-sc-trail="'+i+'" role="img" aria-label="'+info+'">'+
    boot(o.profile,x[i]-21,582,.94,turn-8,ink,g,o.wet)+
    boot(o.profile,x[i]+17,623,1.04,turn+7,ink,g,o.wet)+
    boot(o.profile,x[i]-16,670,1.10,turn-6,ink,g,o.wet)+'</g>';
  }).join("");
 }
 function windowBay(q){
  return R(503,154,278,244,"#211e1e","#382b26",7)+R(518,169,246,215,"url(#sc-window)","#986f53",3)+
    P("M521 332q52-36 71-19t51 14q46-43 75-23t44 3v72H521Z","#202e32")+
    P("M531 317q17-23 35-34m-29 45q13-49 9-73m31 63q12-36 1-48m158 39q0-28 14-55m-26 74q-9-37-29-57","none","#283134",4)+
    (q==="low"?"":A(q==="high"?22:10,i=>{
     const x=526+i*41%228,y=184+i*73%181;return P("M"+x+" "+y+"l-3 12","none","#516773",1.05);
    }))+
    R(636,170,8,213,"url(#sc-wood)","#2d2a29",2)+R(520,275,244,8,"url(#sc-wood)","#2a2728",2)+
    P("M493 391h296l12 14H483Z","url(#sc-wood)","#37302d",3)+P("M496 392h289","none","#a9886d",1.8);
 }
 function skin(q){
  return '<defs><linearGradient id="sc-wall" x2="8%" y2="100%"><stop stop-color="#67544d"/><stop offset=".63" stop-color="#554d48"/><stop offset="1" stop-color="#2c302b"/></linearGradient>'+
   '<linearGradient id="sc-floor" x2="0" y2="100%"><stop stop-color="#6b5b46"/><stop offset="1" stop-color="#34372e"/></linearGradient>'+
   '<linearGradient id="sc-wood" x2="11%" y2="100%"><stop stop-color="#826a4e"/><stop offset=".54" stop-color="#514032"/><stop offset="1" stop-color="#312b26"/></linearGradient>'+
   '<linearGradient id="sc-window" x2="7%" y2="100%"><stop stop-color="#556b7c"/><stop offset="1" stop-color="#252e32"/></linearGradient>'+
   '<radialGradient id="sc-pool"><stop stop-color="#b38556" stop-opacity=".41"/><stop offset="1" stop-color="#967044" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="sc-pale"><stop stop-color="#9ab9c3" stop-opacity=".37"/><stop offset="1" stop-color="#8f9c93" stop-opacity="0"/></radialGradient>'+
   '<clipPath id="sc-floor-cut">'+P("M106 540H1174L1280 720H0Z","white")+'</clipPath>'+
   (q==="low"?"":'<pattern id="sc-brick-lit" x="106" y="55" width="491" height="491" patternUnits="userSpaceOnUse">'+
      material("brick",q,0,0,491,491,q==="high"?.26:.18)+'</pattern>')+'</defs>'+
   R(0,0,1280,720,"#2d302c")+R(106,55,1068,485,"url(#sc-wall)")+
   (q==="low"?"":R(106,55,1068,485,"url(#sc-brick-lit)"))+
   P("M0 0 106 55v485L0 720Z M1280 0l-106 55v485l106 180Z","#292c2b")+
   P("M106 540H1174l106 180H0Z","url(#sc-floor)","#34332d",3)+
   '<g clip-path="url(#sc-floor-cut)">'+material("plank",q,1,529,1279,207,.41)+
   P("M42 644h1200M74 589h1128M270 541 155 720m292-179 -51 179m239-179v179m201-179 31 179m167-179 111 179","none","#32332e",3)+'</g>'+
   P("M108 528h1064m-1064-11h1064","none","#6d5c4c",2);
 }
 function lamp(){
  return E(629,318,265,260,"url(#sc-pool)")+
    P("M626 37h13v81m-20-81h28","none","#323032",5)+
    P("M574 142q32-13 49-47h19q18 36 47 48Z","url(#sc-wood)","#2d2726",3)+
    E(632,144,54,8,"#7d6452")+E(633,145,22,5,"#e5bd8f");
 }
 function vestibule(e,q,preview){
  return E(641,492,198,240,"url(#sc-pale)")+windowBay(q)+
    P("M435 421h413v119H435Z","#494c43","#34332e",3)+
    P("M444 430h395m-395 31h395m-395 31h395m-395 30h395M462 424v107m82-107v107m183-107v107m83-107v107","none","#625b4c",2)+
    P("M437 535h410l14 21H422Z","#706654","#433e33",2)+
    P("M433 548h422","none","#8f8165",1.6)+
    P("M373 701l48-151 426-8 62 159Z","#554e3f","#66594a",3)+
    P("M405 699l44-138 368-6 56 144Z","#4a493b","#7d7157",2)+
    P("M421 569l408-4m-432 126h475","none","#88806a",1.7)+
    (q==="low"?"":A(35,i=>P("M"+(429+i*67%402)+" "+(571+i*31%118)+"l7 .5","none","#827456",.7)))+
    trails(e)+
    door("sc-out",W.parent,l,preview)+door("sc-clock",W.inner,r,preview);
 }
 function stampCase(s,q){
  const x=805,y=267;
  return V(x,y,P("M-58-23v-100q4-33 41-44h38q43 12 42 44v198h-121Z","url(#sc-wood)","#2e2826",3)+
    (q==="low"?"":P("M-44-119q14-32 36-37m-29 114v100m78-78v62","none","#92775e",1.5))+
    (WaitingPlatformRoom.available()?"":E(2,-98,35,34,"#cbb28c","#514439")+E(2,-98,30,29,"#b8a383","#604e41")+
    A(12,i=>'<g transform="rotate('+(i*30)+' 2 -98)">'+P("M2-123v5","none","#4c453b",1.5)+'</g>')+
    P("M2-112v15l12 8","none","#503b35",2.4)+E(2,-98,2.7,2.7,"#4e3d34"))+
    R(-46,-50,92,108,"#4a4037","#2e2927",2)+R(-27,-29,56,11,"#211e1d","#958365",1.4)+
    G("sc-stamp",P("M39-7l34 10 12 36m-46-46h-3","none","#292623",10)+P("M40-8l32 11 12 35","none","#8a765e",4)+E(85,41,7,11,"#aa906e"))+
    (s.stamped&&!s.filed?G("sc-paper",P("M-27 29h57l5 47-64 2Z","#c4b89d","#6b5b49",2)+
       P("M-20 41h38m-38 7h45m-45 7h31","none","#685348",1.3)+E(17,63,4,3,"#774842")):""));
 }
 function clerk(s,e,q,preview){
  return lamp()+door("sc-back",W.outer,l,preview)+
    P("M351 442h556l41 53H319Z","url(#sc-wood)","#392a25",4)+
    P("M321 497h625v22H321Zm45 30h22l-4 70h-23Zm536 0h23v70h-23Z","url(#sc-wood)","#352c27",3)+
    (q==="low"?"":'<defs><clipPath id="sc-bench-cut">'+P("M353 444h553l39 50H324Z","white")+'</clipPath></defs>'+
      '<g clip-path="url(#sc-bench-cut)">'+material("plank",q,322,437,626,60,.40)+'</g>')+
    R(360,161,361,224,"url(#sc-wood)","#3d2d26",5)+R(376,175,328,190,"#3b332c","#8c664d",3)+
    W.names.map((name,i)=>{
     const x=412+i*84,on=!!(s.selected&(1<<i));
     return G("sc-card-"+i,house(x,187)+P("M"+(x-25)+" 197h50l5 146h-60Z",on?"#a58b58":"#78634d","#2f2925",3)+
       P("M"+(x-24)+" "+(on?225:317)+"h48","none",on?"#d8bb84":"#8d765d",2.5)+
       '<text x="'+x+'" y="218" fill="#e4cfab" font-family="serif" text-anchor="middle" font-size="10">'+name+'</text>'+
       boot(e.shape[i],x,268,1.15,0,on?"#e1c98d":"#c4a77b",on?"#806b4a":"#645543")+
       E(x,on?223:319,6,3,on?"#d5bb85":"#b29a72"));
    }).join("")+stampCase(s,q);
 }
 function render(room,s,e,q,hs,preview=false){
  const outer=room===W.outer;
  const art=outer?vestibule(e,q,preview):clerk(s,e,q,preview)+BlindPassageRoom.north(preview)+WaitingPlatformRoom.attach(preview);
  let hot="";
  if(!preview){
   const h=(id,x,y,w,h,label)=>hs("sc-"+id,x,y,w,h,label,"v_sc-"+id);
   if(outer)hot=h("out",...l,"Return to the wetting alcove")+h("clock",...r,"Go to the time recorder");
   else{
    hot=h("back",...l,"Return to the north threshold")+NarrowCargoRoom.entry(hs)+BlindPassageRoom.anchor(W.inner,hs)+WaitingPlatformRoom.anchor(hs,preview);
    if(!s.stamped)hot+=W.names.map((n,i)=>h("card-"+i,379+i*84,192,68,149,
       ((s.selected&(1<<i))?"Clear ":"Select ")+n+", "+note[W.profiles.indexOf(e.shape[i])])).join("")+
      h("stamp",846,250,78,88,"Pull the time recorder’s lever");
    else if(!s.filed)hot+=h("paper",766,285,67,65,"Take the corrected headcount slip");
   }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-second-headcount="'+room+'" data-door-wall="106,55,1174,540">'+
   '<g id="layer-back">'+skin(q)+'</g><g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return Object.freeze({render});
})(SecondHeadcount);
