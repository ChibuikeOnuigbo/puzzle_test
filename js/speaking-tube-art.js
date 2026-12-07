"use strict";
const SpeakingTubeArt=(D=>{
 const path=(d,f="none",stroke="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,f,st="none",sw=1,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+sw+'"/>';
 const circle=(x,y,r,f,st="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+w+'"/>';
 const group=(id,body)=>'<g id="v_'+id+'">'+body+'</g>';
 const left=[128,176,157,338],right=[987,176,157,338];
 const palette={iron:"#332f2a",edge:"#282624",dark:"#221f1c",copper:"#8f6c45",gold:"#c5a66e",cyan:"#99b0a7"};
 function portal(id,to,box,preview){
  const [x,y,w,h]=box,cut="st-"+id+"-clip",i={x:x+11,y:y+12,width:w-22,height:h-13};
  return group(id,'<g data-wall-frame="'+box+'"><defs><clipPath id="'+cut+'">'+rect(i.x,i.y,i.width,i.height,"white")+'</clipPath></defs>'+
   rect(x,y,w,h,"url(#st-metal)","#24211c",6)+rect(i.x,i.y,i.width,i.height,"#282829","#aa8a60")+
   (preview?"":DoorwayView.slot(to,i,{cut}))+path("M"+(x-2)+" 515h"+(w+5),"none","#a18967",2)+'</g>');
 }
 function shell(q,ref){
   const shade=ref?"#4b443b":"#534b40";
   return '<defs><linearGradient id="st-metal" x2=".93" y2="1"><stop stop-color="#88725a"/><stop offset=".43" stop-color="#554c3e"/><stop offset="1" stop-color="#352b25"/></linearGradient>'+
    '<linearGradient id="st-copper" x2="0" y2="1"><stop stop-color="#d0aa71"/><stop offset=".33" stop-color="#936b42"/><stop offset=".66" stop-color="#593b27"/><stop offset=".86" stop-color="#725234"/><stop offset="1" stop-color="#3c2c23"/></linearGradient>'+
    '<radialGradient id="st-light"><stop stop-color="#bc9266" stop-opacity=".31"/><stop offset="1" stop-color="#171512" stop-opacity="0"/></radialGradient></defs>'+
    rect(0,0,1280,720,"#242629")+rect(90,50,1100,464,shade)+
    (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="90" y="50" width="1100" height="464" preserveAspectRatio="none" opacity=".33"/>')+
    path("M90 50 0 0v720l90-206ZM1190 50l90-50v720l-90-206Z","#252628")+
    path("M90 514h1100l90 206H0Z","#37322b")+
    path("M90 514h1100M48 618h1184M350 514 249 720m391-206v206m287-206 101 206","none","#262421",4)+
    '<ellipse cx="640" cy="242" rx="550" ry="254" fill="url(#st-light)"/>'+
    path("M645 0v90m-20 1h40l17 18H608Z","url(#st-metal)","#453b2c",4)+
    path("M616 113q28 8 56 0","#e2b988")+
    path("M310 632h660","none","#282520",8);
 }
 const pipe=(d,w=25)=>path(d,"none",palette.edge,w+8)+path(d,"none","url(#st-copper)",w)+path(d,"none","#bc9765",2);
 const mouth=(x,y,r=14)=>circle(x,y,r,"#2b2724","#ad874f",4)+circle(x,y,r*.51,"#171a19","#534434",1.8);
 const screw=(x,y)=>circle(x,y,5,"#9b8058","#3e3227",2)+path("M"+(x-2)+" "+(y+1)+"l4-2","none","#46392c",1);
 function branch(x,y,j,line){
   const row=y+(j-1)*37,l=line.span>3?185:94;
   return '<g data-tube-branch="'+j+'" data-tube-span="'+line.span+'" data-tube-end="'+(line.sealed?"capped":"open")+'">'+pipe("M"+x+" "+y+"h26Q"+(x+37)+" "+y+" "+(x+37)+" "+(y+(j-1)*13)+"T"+(x+60)+" "+row+"h"+l,12)+
   (line.sealed?rect(x+57+l,row-10,12,20,"#887051","#332b23",2,3):mouth(x+62+l,row,7))+'</g>';
 }
 const lineY=row=>278+row*156;
 function waveform(y,pulse){
  if(!pulse)return "";
  const z=716+Math.round(pulse.after*.245);
  return "M721 "+y+"l5-13 5 13H"+(z-7)+"l7 "+(pulse.up?-21:21)+" 7 "+(pulse.up?21:-21)+"h15";
 }
 function imprint(row,pulse){
  const y=lineY(row);
  return path("M716 "+y+"h190","none","#665742",1)+'<path data-st-trace="" d="'+waveform(y,pulse)+
   '" fill="none" stroke="'+(row?palette.cyan:palette.gold)+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
 }
 function paintReed(scene,row,pulse){
  const panel=scene?.querySelector(':scope > #layer-mid > [data-st-manifold] > [data-st-imprint="'+row+'"]');
  const shape=panel?.querySelector("[data-st-trace]");
  if(!shape)return false;
  shape.setAttribute("d",waveform(lineY(row),pulse));
  panel.dataset.delay=pulse?.after??"";
  panel.dataset.polarity=pulse?(pulse.up?"up":"down"):"";
  return true;
 }
 function speaker(ref,s,e,shown){
   let body=rect(327,183,607,351,"url(#st-metal)",palette.edge,5,6)+rect(338,193,585,328,"#3a3833","#a18a69",2,4)+
    path("M340 349h581","none","#292722",3);
   for(const x of [347,914])for(const y of [204,509])body+=screw(x,y);
   for(const i of [0,1]){
    const y=lineY(i),anchor=442,C=anchor-2,v=s.valves[i],pipes=ref?[e.reference[i]]:e.routes[i];
    body+='<g data-st-branches="'+i+'">'+pipes.map((p,j)=>branch(anchor,y,ref?1:j,p)).join("")+'</g>';
    if(!ref)body+=group(i?"st-second":"st-first",circle(C,y,33,"url(#st-metal)","#302a24",4)+
     circle(C,y,22,"#514633","#a78b62",2)+path("M"+C+" "+(y+6)+"l"+(v-1)*17+" -26","none","#cfb17e",7)+
     [0,1,2].map(n=>circle(C+(n-1)*18,y-41,3,n===v?palette.gold:"#6f6655","#271f1c",1)).join(""));
    else body+=mouth(C,y,24)+path("M370 "+y+"h21","none","#ac8a65",3);
    body+=rect(701,y-40,222,79,"#302b20","#a38c62",2,3)+
     '<g data-st-imprint="'+i+'" data-delay="'+(shown?.[i]?.after??"")+'" data-polarity="'+(shown?.[i]?shown[i].up?"up":"down":"")+'">'+imprint(i,shown?.[i])+'</g>';
   }
   return body;
 }
 function draw(id,s,e,q,hs,shown=null,preview=false){
  const ref=id===D.end,hot=(id,x,y,w,h,d)=>hs("st-"+id,x,y,w,h,d,"v_st-"+id);
  let art=portal("st-back",ref?D.room:D.parent,left,preview)+
    (!ref?portal("st-end",D.end,right,preview):ThirdLandingRoom.enabled()?portal("tl-entry",ThirdLanding.office,right,preview):"")+
    '<g data-st-manifold="">'+speaker(ref,s,e,shown)+'</g>',h=preview?"":hot("back",...left,"Return through the ordinary doorway");
  if(!preview&&!ref)h+=hot("end",...right,"Walk to the other end of the pipes");
  if(!preview&&ref&&ThirdLandingRoom.enabled())h+=hs("tl-entry",...right,"Visit the third landing","v_tl-entry");
  // The controls are screwed to the same bench and cast one floor shadow.
  art+='<ellipse cx="694" cy="654" rx="238" ry="19" fill="#201c17" opacity=".72"/>'+
    path("M498 551h384l39 56H460Z","url(#st-metal)","#28221b",5)+
    path("M460 605h461v20H460Z","#584738","#312820",4)+
    path("M480 626h22l-4 27h-18Zm399 0h22v27h-18Z","#685442","#362b23",3)+
    path("M467 608h443m-394-52h346","none","#927554",2);

  if(ref){
   art+=group("st-local",path("M490 571h105l22 37H473Z","url(#st-metal)",palette.edge,4)+
    circle(548,563,17,"url(#st-copper)","#302722",4)+path("M548 563v-21","none",palette.gold,7));
   if(!s.collected)art+=group("st-take",path("M712 565 772 541v43l-60-4Z","url(#st-copper)",palette.edge,4)+mouth(773,561,13)+path("M739 585h37","none","#44352c",6));
   if(!preview){h+=hot("local",476,540,139,68,"Tap both witness pipes");
    if(!s.collected)h+=hot("take",704,532,90,56,"Take the brass sound cone");}
  }else{
   art+=group("st-send",path("M490 570h106l18 34H474Z","url(#st-metal)",palette.edge,4)+
    path("M518 562v-17h58v17","none","#ad8253",9)+path("M524 552h46","none","#524539",3));
   art+=mouth(661,578,s.cone?21:12);
   if(!s.cone&&s.collected)art+=group("st-cone",path("M649 550h26m-26 44h26","none","#b2986c",2.5));
   if(!preview){
    h+=hot("send",468,535,150,72,"Send a test knock through both pipes");
    if(!s.latched)h+=hot("first",399,223,89,103,"Turn the upper pipe cock")+hot("second",399,379,89,103,"Turn the lower pipe cock");
    if(!s.cone&&s.collected)h+=hot("cone",633,547,61,63,"Seat the brass sound cone");
   }
  }
  art+=path("M753 567h143l17 37H743Z","url(#st-metal)",palette.edge,4);
  if(ref)art+=rect(782,572,101,17,"#292624","#6d614e",1);
  else{
   art+=rect(782,572,101,17,s.latched?"#242524":"#514636","#9d896a",2);
   if(s.latched&&!s.kept){
    art+=group("st-order",path("M809 564l68 3 4 32-77-2Z","#c3af8c","#7b654b",2)+path("M817 574l52 2m-53 5 35 2m-36 5 52 3","none","#625240",1.4));
    if(!preview)h+=hot("order",800,557,82,56,"Take the order from the pneumatic carrier");
   }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-speaking-tube="'+id+'" data-door-wall="90,50,1190,514"><g id="layer-back">'+
    shell(q,ref)+'</g><g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+h+'</g></svg>';
 }
 return Object.freeze({draw,paintReed});
})(SpeakingTube);
