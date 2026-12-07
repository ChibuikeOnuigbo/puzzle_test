/* The visual transfer uses the same soak radius and roller width as the resolver. */
"use strict";
const CountercopyArt=(C=>{
 const N=v=>Number(v.toFixed(2)),G=(id,inner)=>'<g id="v_'+id+'">'+inner+'</g>';
 const R=(x,y,w,h,f,s="none",sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
 const P=(d,f,s="none",sw=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const bars=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join("");
 const colors=["#bc9a72","#a98d73","#be9f83"];
 const material=(key,q,x,y,w,h,alpha)=>q==="low"?"":'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" href="art/countercopy/'+key+'-'+q+'.webp" preserveAspectRatio="none" opacity="'+alpha+'" pointer-events="none"/>';
 const shade=(name,key,cut,q,x,y,w,h,alpha)=>q==="low"?"":'<g data-copy-material="'+name+'"><defs><clipPath id="'+name+'">'+P(cut,"#fff")+'</clipPath></defs><g clip-path="url(#'+name+')">'+material(key,q,x,y,w,h,alpha)+'</g></g>';

 const grain=(n,x,y)=>{
  const k=n===0?P("M-28-12h56m-56 8h56m-56 8h56m-56 8h56","none","#725443",1.7):
   n===1?P("M-24-12h48m-48 12h48m-48 12h48M-18-17v34m12-34v34m12-34v34m12-34v34","none","#705746",1.5):
   bars(25,i=>E(-25+(i*19)%52,-13+(i*7)%28,1.5,1.3,"#755441"));
  return '<g transform="translate('+x+' '+y+')">'+R(-34,-18,68,36,colors[n],"#675141",1.6)+k+'</g>';
 };
 const box=[136,202,156,329],across=[994,202,156,329];
 function door(id,to,v,preview){
  const [x,y,w,h]=v,cut="cc-cut-"+id,inside={x:x+13,y:y+12,width:w-26,height:h-12};
  return '<g id="v_'+id+'" data-wall-frame="'+v+'"><defs><clipPath id="'+cut+'">'+R(inside.x,inside.y,inside.width,inside.height,"#fff")+'</clipPath></defs>'+
    R(x,y,w,h,"#3c3028","#222320",5)+R(x+5,y+4,w-10,h-4,"#62503b","#937558",1.6)+R(inside.x,inside.y,inside.width,inside.height,"#232724")+
    (preview?"":DoorwayView.slot(to,inside,{cut}))+P("M"+(x+2)+" "+(y+h)+"h"+(w-4),"none","#b19c7c",2.1)+'</g>';
 }
 function skin(q){
  const decay=q==="low"?"":bars(q==="high"?48:17,i=>{
   const x=112+i*197%1054,y=79+i*109%434;
   return P("M"+x+" "+y+"l"+(2+i%15)+" "+(1-i%6),"none",i%4===0?"#756573":"#443b37",1.1);
  });
  return '<defs><linearGradient id="cc-wall" x2="25%" y2="100%"><stop stop-color="#5d5550"/><stop offset=".49" stop-color="#453f3b"/><stop offset="1" stop-color="#292e2c"/></linearGradient>'+
   '<linearGradient id="cc-roan" x2="12%" y2="100%"><stop stop-color="#8b6749"/><stop offset=".32" stop-color="#674b37"/><stop offset="1" stop-color="#382d27"/></linearGradient>'+
   '<linearGradient id="cc-iron" x2="10%" y2="100%"><stop stop-color="#797970"/><stop offset=".21" stop-color="#5a5a51"/><stop offset=".68" stop-color="#343632"/><stop offset="1" stop-color="#272727"/></linearGradient>'+
   '<linearGradient id="cc-paper" x2="10%" y2="100%"><stop stop-color="#d4c3a1"/><stop offset="1" stop-color="#a38567"/></linearGradient>'+
   '<radialGradient id="cc-lamp"><stop stop-color="#ddb280" stop-opacity=".37"/><stop offset="1" stop-color="#a38658" stop-opacity="0"/></radialGradient></defs>'+
   R(0,0,1280,720,"#242623")+R(106,62,1068,469,"url(#cc-wall)")+material("wall",q,106,62,1068,469,q==="high"?.40:.30)+
   P("M0 0l106 62v469L0 720Z M1280 0l-106 62v469l106 189Z","#292c29")+
   P("M106 531h1068l106 189H0Z","#392f2a","#2b2b27",3)+P("M39 647h1202m-1169-52h1136m-930-64L183 720m298-189-51 189m217-189v189m168-189 44 189m169-189 78 189","none","#252724",3)+
   P("M107 511h1065m-1065-7h1065m-1065-358h1065","none","#897763",2)+decay+
   E(634,331,424,250,"url(#cc-lamp)")+
   P("M628 33h13v85m-20-85h28","none","#342f28",7)+
   P("M590 147q24-14 34-42h22q13 29 32 42Z","url(#cc-iron)","#2e2a26",3)+E(635,147,43,8,"#6a5136")+E(635,148,23,5,"#e6be80");
 }
 function transfer(p,q,x,y,kind="sample",e){
  const w=p?N(p.reach*2.7):0,r=p?N(p.edge*2.55):0;
  const bad=["washed","crushed","surface"].includes(kind);
  const guides=e&&p&&C.ids.map(i=>{
   const a=-94+N(C.imprint(e,p.stock,i,0).reach*2.7), b=-93+N(C.imprint(e,p.stock,0,i).edge*2.55);
   return P("M"+a+" -35v9m-3-9h6M"+b+" 30v9m-3 0h6","none","#725141",1.3);
  }).join("");
  return '<g transform="translate('+x+' '+y+')" data-copy-transfer="'+kind+'" data-copy-soak="'+w+'" data-copy-roller="'+r+'">'+
    P("M-126-47l246-2 8 89-252 5-5-72Z","url(#cc-paper)","#725743",2)+
    shade("cc-copy-tissue-"+kind,"tissue","M-126-47l246-2 8 89-252 5-5-72Z",q,-129,-49,257,96,.38)+
    (p?P("M-94-26c"+w+"-10 "+w+" 16 "+w+" 26c0 16 -"+N(w*.54)+" 20 -"+w+" 18Z",bad?"#87535a":"#a47b62",bad?"#633b42":"#8b624e",1.6)+
     P("M-93 28h"+r+"v5h-"+r+"Z","#665755","#5d4c48",.9)+
     P("M6-13c12-7 33-8 67-6m-63 11h88M8 5q25-5 71-2m-66 11h80m-75 13q26-3 65-3","none",bad?"#805655":"#4a3935",2.4)+
     (q==="high"?E(-79,0,3,19,"#c09b8370"):""):"")+(guides||"")+P("M-98-34v69","none","#655046",1.5)+'</g>';
 }
 function bench(q){
  return E(642,655,335,27,"#201e1c")+P("M343 521h584l55 54H299Z","url(#cc-roan)","#382922",4)+
    shade("cc-bed-wood","wood","M343 523h584l53 51H303Z",q,289,521,707,57,.55)+
    P("M300 576h679v32H300Zm44 32h29l-5 64h-28Zm562 0h30l6 64h-29Z","url(#cc-roan)","#382922",4)+
    P("M369 618h543v12H369Z","#473329","#362821",2)+P("M341 543h592M339 556h612","none","#4b382c",2)+
    (q==="low"?"":bars(20,i=>{const x=325+i*117%601,y=540+i*9%58;return P("M"+x+" "+y+"q15 3 35 0h"+(14+i%5),"none",i%2?"#9a7450":"#503b2b",.8);}));
 }
 function stockShelf(s){
  return C.ids.map(n=>{
   const x=412+104*n,y=284;
   return G("cp-stock-"+n,P("M"+(x-42)+" "+(y-18)+"q25-17 82 2l5 38h-92Z","url(#cc-roan)","#2f2824",2)+
      grain(n,x,y)+(s.stock===n?P("M"+(x-37)+" "+(y+21)+"h74","none","#d7b77d",2.7):""));
  }).join("");
 }
 const mark="The used sample is ",levels=["shallow","middle","deep"];
 function ticks(s,kind,x,q){
  const v=s[kind];
  return C.ids.map(i=>{
   const y=391+42*i,w=16+i*7,label=kind==="wet"?"#7f906f":"#c7a779";
   return G("cp-"+kind+"-"+i,R(x-28,y-17,92,33,"url(#cc-iron)","#332f2b",2)+
       (kind==="wet"?P("M"+(x+2)+" "+(y-7-i*3)+"q-"+w+" 23 1 20q"+w+" 0-1-"+(20+i*3)+"Z",label):P("M"+x+" "+y+"h"+w,"none",label,3))+
       E(x+49,y,6,6,i===v?"#d8ad67":"#2d2721")+(q==="high"?E(x-22,y,2,2,"#c1b08d"):""));
  }).join("");
 }
 function leak(q){
  const sm=P("M739 552c54-36 67-4 89-18 42-24 48 2 62 3 36 3 32 22-27 23-48 1-47 15-85 11-18-3-25-5-39-19Z","#402626");
  return sm+(q==="low"?"":bars(13,i=>E(754+i*51%167,536+i*17%29,2+i%3,1+i%2,"#75463c")));
 }
 function workshop(s,e,last,q,hs,preview,still){
  const copy=s.copy?C.imprint(e,s.stock,s.wet,s.load):last?.imprint??null;
  const press=P("M366 519v-158q3-25 33-27h319q31 0 33 36v149h-29V371q0-12-14-12H405q-13 0-13 12v148Z","url(#cc-iron)","#332d27",4)+
    P("M405 375h302l12 27-14 31H409l-15-22Z","url(#cc-iron)","#332d27",3)+
    shade("cc-roller-cast","iron","M407 377h299l11 25-13 29H410l-14-20Z",q,391,374,329,60,.60)+
    P("M418 384h276m-274 41h282","none","#8d826f",1.3)+
    E(412,402,9,22,"#3e332d")+E(703,403,9,22,"#4a3b30")+E(410,402,3,5,"#9d835f")+E(705,403,3,5,"#9d835f")+
    P("M397 504h326l38 46H372Z","#594537","#2f2b26",3)+P("M411 513h304m-321 24h341","none","#8e6f4e",2.2);
  const sweep=last&&!still?'<animateTransform attributeName="transform" type="rotate" values="0 744 395;31 744 395;0 744 395" dur=".32s" calcMode="spline" keyTimes="0;.48;1" keySplines=".2 .5 .5 1;.2 .5 .4 1"/>':"";
  const head=G("cp-pull",sweep+P("M744 399l34-24 26 9 11 16","none","#352a24",13)+P("M744 395l34-24 29 12","none","#987553",5)+
    P("M799 384l23-11 12 28-19 13Z","url(#cc-roan)","#31271f",2));
  const receipt=G("cp-flip",s.read?R(467,499,247,51,"#927a5c","#473a2d",2):transfer(copy,q,562,503,s.copy?"copy":last?.result||"empty",e)+(!copy&&s.stock!==null?grain(s.stock,562,506):""));
  const a='<g id="layer-mid">'+door("cp-out",C.home,box,preview)+door("cp-bay",C.bay,across,preview)+bench(q)+leak(q)+
    R(769,422,154,87,"url(#cc-roan)","#3b2d23",3)+P("M775 426h142l-19 52H783Z","#39413a","#615c4b",3)+
    P("M787 471q32-12 103 0m-113 8q43-5 124-2","none","#929174",1.35)+
    P("M861 428v-48q-1-21-21-21t-20 21v3","none","#302c28",9)+P("M859 428v-49q0-20-19-20-17 0-19 17","none","#a58d6f",3)+
    E(861,429,10,4,"#6e5949")+E(820,384,6,2.8,"#969581")+
    stockShelf(s)+press+ticks(s,"wet",921,q)+ticks(s,"load",327,q)+head+receipt+'</g>';
  const h=(id,x,y,w,h,label)=>hs("cp-"+id,x,y,w,h,label,"v_cp-"+id);
  let hot=h("out",...box,"Return to the Duty Gear")+h("bay",...across,"Enter the wetting alcove");
  if(!s.copy){
    for(const i of C.ids){hot+=h("stock-"+i,365+104*i,253,92,62,"Fit the "+C.stocks[i].name)+
      h("wet-"+i,891,374+42*i,98,37,"Wetting well, "+levels[i]+" setting")+
      h("load-"+i,297,374+42*i,94,37,"Roller, "+["light","firm","hard"][i]+" pressure");}
    hot+=h("pull",757,341,88,75,"Pull the press handle");
  }else if(!s.read)hot+=h("flip",429,460,263,82,"Turn over the translucent copy");
  return [a,hot];
 }
 function sample(s,e,q,hs,preview){
  const matching=C.ids.filter(i=>Math.abs(C.imprint(e,e.stock,i,0).reach-e.reach)<.73)[0];
  const roller=C.ids.filter(i=>Math.abs(C.imprint(e,e.stock,0,i).edge-e.edge)<.65)[0];
  const art='<g id="layer-mid">'+door("cp-back",C.room,box,preview)+(SecondHeadcountRoom.available()?door("sc-entry","norththreshold",across,preview):"")+bench(q)+leak(q)+
    P("M379 218l518-4 6 267-521 8Z","url(#cc-roan)","#382a25",7)+R(397,235,482,222,"#4c3d34","#af8c61",1.8)+
    '<g transform="translate(641 333) scale(1.52)">'+transfer({stock:e.stock,edge:e.edge,reach:e.reach},q,0,0,"sample",e)+'</g>'+
    '<g role="img" aria-label="'+mark+C.stocks[e.stock].marks+'. The stain meets the '+levels[matching]+' groove; the roller line meets the '+levels[roller]+' groove." data-copy-sample-grain="'+e.stock+'">'+grain(e.stock,818,416)+'</g>'+
    P("M414 444h180m-170 21l409-5m-410-217l440-3","none","#826047",2)+
    P("M772 548h113l41 23-26 16-142-13Z","url(#cc-iron)","#312a25",3)+
    P("M780 554h102l30 17H776Z","#4d5042","#75664d",1.7)+
    P("M794 562q30 3 79-2m-77 7h104","none","#87917a",1.5)+
    P("M447 544q20-31 59-24l171 5 111 7-10 41-294-10Z","#746356","#40332a",3)+
    P("M483 537q94 19 166-5m-124 14q68 14 163 3m-159 7 20-26","none","#94806b",1.6)+'</g>';
  return [art,hs("cp-back",...box,"Return to the letter press","v_cp-back")+(preview?"":SecondHeadcountRoom.entry(hs,across))];
 }
 function render(room,s,e,last,q,hs,preview=false,still=true){
  const hit=preview?()=>"":hs;
  const [art,hot]=room===C.room?workshop(s,e,last,q,hit,preview,still):sample(s,e,q,hit,preview);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-countercopy="'+room+'" data-door-wall="106,62,1174,531"><g id="layer-back">'+skin(q)+'</g>'+art+'<g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {render};
})(Countercopy);
