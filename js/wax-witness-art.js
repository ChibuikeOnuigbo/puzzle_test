"use strict";
const WaxWitnessArt=(D=>{
 const path=(d,f="none",s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,f,s="none",k=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const oval=(x,y,a,b,f,s="none",w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const group=(id,s)=>'<g id="v_wx-'+id+'">'+s+'</g>';
 const left=[135,172,165,361],entry=[982,174,164,359];
 function door(id,room,b,preview){
  const [x,y,w,h]=b,ap={x:x+11,y:y+11,width:w-22,height:h-14},k="wx-door-"+id;
  return group(id,'<g data-wall-frame="'+b+'"><defs><clipPath id="'+k+'">'+rect(ap.x,ap.y,ap.width,ap.height,"white")+'</clipPath></defs>'+
   rect(x,y,w,h,"#61574c","#2d2926",5)+rect(ap.x,ap.y,ap.width,ap.height,"#222626","#93775e",1.6)+
   (preview?"":DoorwayView.slot(room,ap,{cut:k}))+
   path("M"+(x+10)+" "+(y+12)+"l31 18v"+(h-58)+"l-31 28Z","#514a3f","#332b23",2)+
   path("M"+(x+16)+" "+(y+27)+"l18 11v"+(h-75),"none","#7d6b56",1.5)+
   rect(x+28,y+h*.56,10,15,"#5f4a35","#ac8a5e",1)+path("M"+(x+31)+" "+(y+h*.56+7)+"h7","none","#c7a66d",2)+
   path("M"+(x-2)+" "+(y+h-1)+"h"+(w+4),"none","#a68a6d",1.5)+'</g>');
 }
 function background(q){
  return '<defs><linearGradient id="wx-wall" x2="13%" y2="100%"><stop stop-color="#434140"/><stop offset=".64" stop-color="#514746"/><stop offset="1" stop-color="#293035"/></linearGradient>'+
   '<linearGradient id="wx-wood" x2="11%" y2="100%"><stop stop-color="#a37d5b"/><stop offset=".23" stop-color="#795941"/><stop offset=".50" stop-color="#554035"/><stop offset="1" stop-color="#3a2c2b"/></linearGradient>'+
   '<linearGradient id="wx-metal" x2="22%" y2="100%"><stop stop-color="#ba9c6a"/><stop offset=".23" stop-color="#8c704a"/><stop offset=".57" stop-color="#675447"/><stop offset="1" stop-color="#342b26"/></linearGradient>'+
   '<linearGradient id="wx-wax" x2="2%" y2="100%"><stop stop-color="#6b7873"/><stop offset=".29" stop-color="#777e6d"/><stop offset=".61" stop-color="#404640"/><stop offset="1" stop-color="#252b2d"/></linearGradient>'+
   '<radialGradient id="wx-lamp"><stop stop-color="#dd9e61" stop-opacity=".35"/><stop offset="1" stop-color="#d6a26b" stop-opacity="0"/></radialGradient>'+
   '<clipPath id="wx-ground"><path d="M103 533h1075l102 187H0Z"/></clipPath></defs>'+
   rect(0,0,1280,720,"#202529")+rect(103,54,1075,479,"url(#wx-wall)")+
   (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="103" y="54" width="1075" height="479" preserveAspectRatio="none" opacity=".21"/>')+
   path("M103 54 0 0v720l103-187Zm1075 0 102-54v720l-102-187Z","#26282c")+
   path("M103 533h1075l102 187H0Z","#3b342f")+
   (q==="low"?"":'<image href="art/north-clock/plank-'+q+'.webp" x="0" y="533" width="1280" height="187" preserveAspectRatio="none" clip-path="url(#wx-ground)" opacity=".31"/>')+
   path("M104 533h1074M56 622h1172M358 533l-75 187m346-187v187m299-187 80 187","none","#302922",3)+
   path("M112 112h1060m-1056 15h1053m-914 301h141m-15 0v-18m696-298h89","none","#6d5e51",2)+
   oval(671,329,529,300,"url(#wx-lamp)")+
   path("M689 54v72m-19 1h41l20 22h-81Z","url(#wx-metal)","#39302b",3)+oval(690,150,35,4,"#e4bb81");
 }
 const gear=(x,y,spacing,i,selected)=>group("gear-"+i,rect(x-27,y,54,46,selected?"#786647":"#493d34","#322923",2)+
    rect(x-23,y+4,46,39,selected?"#9c8055":"#685441","#927858",1)+
    path("M"+(x-12)+" "+(y+15)+"v16m"+spacing+"-16v16","none",selected?"#302a24":"#ba9668",3)+
    oval(x,y+42,6,2,selected?"#dabc83":"#3d342a"));
 function cylinder(x,y,spacing,fine,seat){
  const fill=seat?"url(#wx-wax)":"#5b6357";
  return '<g transform="translate('+x+' '+y+')">'+
    path("M0 0h198v55H0Z",fill,"#332d27",2.5)+oval(0,27,13,28,"#6e7465","#312b28",2)+
    oval(196,27,13,28,"#798079","#332d27",2)+oval(197,27,7,14,"#3d4844","#a3a496",1)+
    path("M5 4h191M5 50h191","none","#a2a391",1)+
    Array.from({length:Math.floor(164/spacing)},(_,i)=>path("M"+(14+i*spacing)+" 4q12 23 0 46","none",fine?"#a1aa95":"#262a27",fine?1.1:2.5)).join("")+
    path("M23 11c22-2 41-2 66-3m6 35h65m-138-7h12","none","#aeb29d",1.15)+'</g>';
 }
 function player(s,e,q){
  const horn=path("M546 346q12-73-16-101c-31-32-112-24-170-69l-24 72c87-4 150 9 155 103Z",
    "url(#wx-metal)","#3e3028",4)+
   path("M350 233c57-15 104-2 142 16m-118-49c46 16 104 18 143 47m-17 74-6-67","none","#b48b5a",2)+
   oval(348,212,30,49,"#74614b","#322424",5)+oval(344,210,23,39,"#3c302a","#c29463",2)+
   oval(344,211,14,26,"#241f1c","#504337",1.8);
  const foundation=oval(668,633,319,28,"#211b1b")+
   path("M416 495h526l90 66H352Z","url(#wx-wood)","#342924",5)+
   path("M354 562h675v28H354Zm39 28h45l-11 67h-38Zm565 0h40l7 67h-39Z","url(#wx-wood)","#32251e",3)+
   path("M390 571h598m-572 29h553m-552 40 8-46m552 10 7 39","none","#9a7955",1.6)+
   (q==="low"?"":path("M441 512h111m218 37h177m-490 32h322m60 0h142","none","#9c7756",1.5));
  const machine=path("M472 447h415l43 56H430Z","url(#wx-wood)","#342924",4)+
   path("M434 505h493v28H434Z","url(#wx-wood)","#3d3129",3)+path("M449 512h467","none","#a98460",1.6)+
   rect(507,357,324,108,"#4e4439","#3b3129",4)+rect(516,367,306,94,"#63523e","#977858",1.5)+
   rect(540,396,247,11,"url(#wx-metal)","#57402d",2)+oval(555,402,8,19,"#776548","#503a2a",1.7)+oval(782,401,9,19,"#806748","#503c2b",1.7)+
   path("M537 441h245m-229 7h232m-272-76h306","none","#a9845c",1.5);
  const mounted=s.seated?group("thread",cylinder(554,375,e.pitch,e.tip===1,true)):"";
  const place=group("thread",s.seated?"":path("M421 532h125l14 11H409Z","#544237","#79583e",1.3));
  const tip=group("tip",path("M673 337h97","none","#4d3a2d",12)+path("M674 334h96","none","#98754d",2.2)+
   rect(705,326,40,30,"#655241","#a58153",2)+path("M708 343l-21 "+(s.tip?31:23),"none","#c8a171",s.tip?2.3:5)+
   path("M736 344l-2 12m-27-24h28","none","#96704b",1.3)+oval(722,342,6,6,"#c5a677","#4c3c2e",1.2));
  const crank=group("play",rect(826,397,45,49,"#4f4338","#95744f",2)+
   '<g class="wx-crank" style="transform-origin:851px 419px">'+oval(851,419,13,13,"url(#wx-metal)","#503c2c",2)+
   path("M851 419l31 12 18-15","none","#cab389",6)+oval(904,414,10,7,"#604838","#392b22",2)+'</g>');
  const wax=s.seated?mounted:place;
  const throat='<g transform="translate(385 0) scale(.75 1) translate(-385 0)">'+horn+'</g>'+
   path("M488 335q1 16 16 25l19 13 8-12-17-11q-10-5-9-16Z","url(#wx-metal)","#543c2d",2.4)+
   path("M504 356l8 7m-16-25 3 12","none","#a07e50",1.5);
  return foundation+throat+machine+wax+tip+crank+D.steps.map((spacing,i)=>gear(595+i*73,466,spacing,i,s.feed===i)).join("");
 }
 function tapes(s,e){
  const wave=(x,y,n,ink)=>n?path("M"+(x-18)+" "+y+"l5-4 5 7 4-"+(n*5+3)+" 5 "+(n*7+9)+" 4-"+(n*2+7)+" 6 3 7 "+(n*2-4)+"h3","none",ink,2.3):"";
  const at=i=>545+i*51,plate=rect(493,193,472,125,"#4c4337","#302a24",4)+
   rect(511,204,436,100,"#70604b","#a08562",1.5);
  const paper=rect(518,210,423,40,"#b6aa8f","#685942",1.4)+
   rect(518,258,423,39,s.heard?"#a4a080":"#6d6454","#685942",1.4);
  const marks=path("M520 235h413m-413 48h413","none",s.heard?"#735f4a":"#665845",1.3)+
   path("M524 213v31m0 18v30","none","#674934",3);
  const summary=e.copy.map((n,i)=>group("cut-"+i,'<g data-wax-copy="'+i+'">'+
    wave(at(i),235,n,i===e.added&&s.finished?"#8e4738":"#483b2e")+
    (s.finished&&i===e.added?path("M"+(at(i)-19)+" 220l34 28m-34 0 34-28","none","#984c3d",2):"")+'</g>')).join("");
  const source=s.heard?e.pattern.map((n,i)=>'<g data-wax-original="'+i+'">'+wave(at(i),283,n,"#414737")+'</g>').join(""):"";
  const tags=path("M511 218h-16m16 49h-16","none","#d1b17a",2);
  return plate+paper+marks+summary+source+tags;
 }
 function draw(q,s,e,hasCylinder,hs,preview=false){
  const k=(id,b,n)=>hs("wx-"+id,...b,n,"v_wx-"+id);
  const tip=s.tip===1?"Fine needle seated.":"Broad needle seated.";
  const beat=n=>n===0?"rest":n===1?"short":n===2?"middle":"long";
  const original=e.pattern.map(beat).join(", "),copy=e.copy.map(beat).join(", ");
  const read=preview?"":'<g tabindex="0" class="wx-evidence" role="img" aria-label="Carbon trace: '+copy+'. '+(s.heard?"Original trace: "+original+".":"The original trace is blank.")+'"><rect x="496" y="198" width="469" height="118" fill="transparent" pointer-events="none"/></g>';
  let hit="",gauge="";
  if(!preview){
   hit=k("back",left,"Return to the checking bench")+ReleaseCageRoom.point(hs,preview);
   if(!s.finished){
    if(hasCylinder)hit+=k("thread",s.seated?[550,369,209,63]:[401,518,158,52],s.seated?"Lift the wax from the mandrel":"Fit the recovered cylinder onto the bare mandrel");
    hit+=k("tip",[665,320,110,49],tip+" Turn the needle carrier.")+k("play",[826,385,97,72],"Wind and listen")+
      D.steps.map((m,i)=>k("gear-"+i,[566+i*73,465,58,48],"Set "+["close","middle","wide"][i]+" feed")).join("")+read;
    if(s.heard)hit+=e.copy.map((n,i)=>n?k("cut-"+i,[523+i*51,212,46,40],"Strike the "+beat(n)+" mark at station "+(i+1)):"").join("");
   }
  }
  if(s.seated)gauge='<g tabindex="'+(preview?"-1":"0")+'" role="img" aria-label="Visible wax grooves: '+["close","middle","wide"][e.feed]+', '+(e.tip?"fine":"broad")+' cut. The sample is not a code." data-wax-grooves="'+e.pitch+','+e.tip+'">'+
    '<rect x="558" y="377" width="199" height="52" fill="transparent" pointer-events="none"/></g>';
  const spare=!s.seated&&hasCylinder?'<g transform="translate(418 516) scale(.42)">'+cylinder(0,0,e.pitch,e.tip===1,false)+'</g>':"";
  const text=s.finished?path("M681 543l96-16 39 29-123 18Z","#beab83","#6b5440",2)+path("M696 546l81-13m-77 20 61-10m-54 20 77-13","none","#6c5643",1.3):"";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-wax-witness="" data-door-wall="103,54,1178,533"><g id="layer-back">'+background(q)+
   '</g><g id="layer-mid">'+door("back",D.parent,left,preview)+ReleaseCageRoom.door(preview)+'<g id="wx-live">'+tapes(s,e)+player(s,e,q)+spare+text+
   '</g></g><g id="layer-front"></g><g id="hotspots">'+hit+gauge+'</g></svg>';
 }
 return Object.freeze({entry,draw,entryDoor:preview=>door("entry",D.room,entry,preview)});
})(WaxWitness);
