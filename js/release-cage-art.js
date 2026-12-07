"use strict";
const ReleaseCageArt=(D=>{
 const bounds={entry:[986,169,158,364],back:[139,169,163,364]};
 const path=(d,fill="none",line="none",w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const rect=(x,y,w,h,fill,stroke="none",sw=1,rx=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const disc=(x,y,r,f,stroke="none",sw=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const group=(id,s)=>'<g id="v_rc-'+id+'">'+s+'</g>';
 const trayY=467,cx=719,landing=e=>trayY-e.landing;
 function door(id,room,preview){
  const [x,y,w,h]=bounds[id],ap={x:x+12,y:y+10,width:w-24,height:h-13},c="rc-cut-"+id;
  return group(id,'<g data-wall-frame="'+bounds[id]+'"><defs><clipPath id="'+c+'">'+rect(ap.x,ap.y,ap.width,ap.height,"white")+'</clipPath></defs>'+
   rect(x,y,w,h,"#554f43","#282723",5)+rect(ap.x,ap.y,ap.width,ap.height,"#252934","#7e725b",1.6)+
   (preview?"":DoorwayView.slot(room,ap,{cut:c}))+
   path("M"+(x+11)+" "+(y+12)+"l30 26v"+(h-75)+"l-30 34Z","#413a32","#26221e",2.5)+
   path("M"+(x+18)+" "+(y+37)+"l15 12v"+(h-114),"none","#6c5e4a",1.5)+
   rect(x+31,y+182,7,12,"#66513b","#a58d60",1)+path("M"+(x+33)+" "+(y+187)+"h-8","none","#c9a676",2)+
   path("M"+(x-3)+" "+(y+h-1)+"h"+(w+6),"none","#99866b",1.5)+'</g>');
 }
 function background(q){
  const grad=(id,col)=>'<linearGradient id="rc-'+id+'" x2="20%" y2="100%">'+col.map(([c,o])=>'<stop offset="'+o+'" stop-color="'+c+'"/>').join("")+'</linearGradient>';
  const wallpaper=grad("wall",[["#333531",0],["#514638",.56],["#353333",1]])+
   grad("iron",[["#786d59",0],["#4b423a",.23],["#2d3030",.67],["#201e1d",1]])+
   grad("brass",[["#b9996a",0],["#866342",.32],["#554735",.63],["#3b2e24",1]])+
   grad("wood",[["#796248",0],["#5b4635",.42],["#332a26",1]])+
   '<radialGradient id="rc-glow"><stop stop-color="#bf8a51" stop-opacity=".32"/><stop offset="1" stop-color="#c49567" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="rc-cutlight"><stop stop-color="#f1bc7a" stop-opacity=".20"/><stop offset=".44" stop-color="#a77b52" stop-opacity=".08"/><stop offset="1" stop-color="#68462a" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="rc-contact"><stop stop-color="#130f0c" stop-opacity=".77"/><stop offset="1" stop-color="#171413" stop-opacity="0"/></radialGradient>'+
   '<clipPath id="rc-floor"><path d="M104 533h1072l104 187H0Z"/></clipPath>';
  return '<defs>'+wallpaper+'</defs>'+rect(0,0,1280,720,"#242725")+
    rect(103,54,1073,479,"url(#rc-wall)")+
    (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="103" y="54" width="1073" height="479" preserveAspectRatio="none" opacity=".21"/>')+
    path("M103 54 0 0v720l104-187Zm1073 0 104-54v720l-104-187Z","#262829")+
    path("M104 533h1072l104 187H0Z","#423930")+
    (q==="low"?"":'<image href="art/north-clock/plank-'+q+'.webp" x="0" y="533" width="1280" height="187" preserveAspectRatio="none" clip-path="url(#rc-floor)" opacity=".33"/>')+
    path("M104 535h1072m-1101 59h1130m-1175 62h1222M443 534l-122 186m312-186v186m242-186 98 186","none","#292624",3)+
    path("M104 102h1072m-1072 9h1072M104 522h1072m-882-112h77m-14 0v28m718-315h78","none","#776455",2)+
    '<ellipse cx="673" cy="311" rx="562" ry="370" fill="url(#rc-glow)"/>'+
    '<path d="M665 112h66l187 469H502Z" fill="url(#rc-cutlight)" opacity=".48"/>'+
    path("M698 56v37m-19 1h38l18 18h-73Z","url(#rc-iron)","#2a2823",3)+
    '<ellipse cx="698" cy="112" rx="34" ry="5" fill="#cfac76"/>';
 }
 function ropePath(r,y){
  const top=165,block=trayY-95-y,first=r===3?675:r===2?693:711,spacing=18;
  let x=first,down=r%2===0,live="M"+x+" "+(down?top:block);
  for(let step=0;step<r;step++){
   const at=down?block:top;
   live+="V"+at;
   if(step===r-1)break;
   const turn=down?at+13:at-13;
   live+="C"+x+" "+turn+" "+(x+spacing)+" "+turn+" "+(x+spacing)+" "+at;
   x+=spacing;down=!down;
  }
  // The loaded end always leaves the upper block for the side crank.
  return live+"Q"+x+" 153 "+(x+12)+" 153H789Q810 153 810 181V421";
 }
 const roll=(x,y)=>disc(x,y,12,"url(#rc-iron)","#231f1c",2)+disc(x,y,8,"url(#rc-brass)","#8b7654",1)+
  disc(x,y,4,"#2f2924","#897454",.8)+path("M"+(x-5)+" "+(y-4)+"q4-4 8-1","none","#b2a283",.7)+disc(x,y,1.7,"#ada07d");
 const pebble=(x,y)=>path("M"+x+" "+y+"q6-6 12 0v8H"+x+"Z","url(#rc-brass)","#291f1c",1.3);
 function markers(e,s){
  const rows=D.runs.map((n,i)=>{
   const x=360+i*79,y=349,selected=n===s.ratio;
   return group("route-"+n,rect(x,y,65,104,selected?"#756041":"#443d33","#26241f",2.6,3)+
    rect(x+4,y+4,57,95,"none",selected?"#bb9d69":"#806e55",1)+
    Array.from({length:n},(_,j)=>path("M"+(x+21+j*11)+" "+(y+12)+"v27","none",selected?"#d7ba85":"#9d8a6a",2.3)).join("")+
    Array.from({length:n},(_,j)=>pebble(x+10+j*15,y+53)).join("")+
    // The lowest tick is the cradle; the highest is the longest stroke.
    path("M"+(x+13)+" "+(y+87)+"h38","none","#292824",2)+
    path("M"+(x+14)+" "+(y+87)+"h"+(35/n),"none",selected?"#d7b381":"#a28a66",2));
  }).join("");
  const scale=path("M585 467h48m-24 0V251","none","#a28c6b",2);
  const ticks=D.runs.map(r=>path("M"+(r===s.ratio?591:604)+" "+(trayY-D.throwHeight(r))+"h"+(r===s.ratio?29:16),"none",r===s.ratio?"#dfc190":"#8d8068",r===s.ratio?2.4:1.4)).join("");
  return rows+scale+ticks+path("M621 "+landing(e)+"h42","none","#c29556",3);
 }
 function lift(s,e){
  const y=s.y,l=landing(e),dead=s.kept||!s.held||s.y!==e.landing;
  const lower=roll(699,375)+roll(728,375)+path("M714 385v12","none","#9d7750",4);
  const carrier=path("M653 417 678 395H765l25 22v65H653Z","url(#rc-iron)","#231f1d",3.3)+
   rect(662,421,120,51,"#302823","#927552",1.8)+
   path("M664 422h114v7H666Zm0 43h115l-3 7H665Z","url(#rc-iron)")+
   path("M655 418h135m-123 4 12-17h81l14 12m-37 49 21-1m22-24 2 16","none","#9c876b",.8)+
   [666,776].map(x=>disc(x,426,2,"#5d4b38","#9b8263",.65)+disc(x,469,2,"#544636","#9b8263",.65)).join("")+
   path("M666 430h111m-108 34h104M677 406h86","none","#7f694f",1.3)+
   Array.from({length:e.load},(_,i)=>pebble(679+i*21,441)).join("")+
   (s.kept?"":path("M744 442l19-4 9 7-1 13-22 2Z","#c4aa7b","#62513b",1.7))+
   path("M654 478h135","none","#9a7950",2);
  const stop=path("M794 "+l+"h130l15 9-16 10H794Z","url(#rc-brass)","#3c3127",2.5)+
   path("M902 "+(l+17)+"l16 23h11l-5-26","none","#8c6a46",3);
  return '<ellipse cx="727" cy="560" rx="168" ry="23" fill="url(#rc-contact)"/>'+
   rect(639,145,16,379,"url(#rc-iron)","#292724",2)+rect(786,145,16,379,"url(#rc-iron)","#292724",2)+
   rect(625,138,191,24,"url(#rc-iron)","#292724",3)+path("M634 144h171m-161 17v344m149-344v344","none","#90806a",1.2)+
   roll(678,167)+roll(710,165)+roll(742,166)+roll(798,166)+
   path(''+ropePath(s.ratio,y),"none","#2c241b",4.2).replace("<path","<path data-rc-rope-edge")+path(ropePath(s.ratio,y),"none","#b3976e",2).replace("<path","<path data-rc-rope")+
   '<g data-rc-cage="" transform="translate(0 '+(-y)+')">'+lower+carrier+'</g>'+stop+
   group("tray",rect(893,l-21,67,26,"url(#rc-iron)","#372b22",2.5)+
    (s.kept?path("M896 "+l+"h61l18 15h-90Z","url(#rc-brass)","#3c3127",2)+path("M891 "+(l+10)+"h70","none","#c5a374",1.5):"")+
    path("M898 "+(l-14)+"h55","none",dead?"#655c4e":"#e1bd81",2)+disc(946,l-8,4,dead?"#58493b":"#bd9362","#3c3124"))+
   path("M637 521h164l26 29H608Z","url(#rc-wood)","#2f2821",3.5)+path("M625 541h185","none","#94785b",2)+
   group("wind",rect(798,394,68,58,"url(#rc-iron)","#30271e",3)+
    '<g data-rc-crank="">'+disc(829,423,14,"url(#rc-brass)","#3d3022",2)+
    path("M831 423l23-3 15 13","none","#b69a69",5)+disc(870,433,6,"#756046","#31251d",2)+'</g>')+
   group("brake",rect(885,437,28,53,"url(#rc-iron)","#2e2720",2)+
    path(s.held?"M900 464l41-9":"M900 464l33-35","none","#a78860",5)+
    disc(s.held?941:933,s.held?455:429,7,"#8d5e4a","#382a23",2));
 }
 function draw(q,s,e,hs,preview=false){
  const k=(n,b,label)=>hs("rc-"+n,...b,label,"v_rc-"+n), l=landing(e);
  const fixes=rect(343,271,254,207,"url(#rc-iron)","#26221f",4)+
   path("M346 277h243v8H349Zm0 190h246v6H349Z","url(#rc-wood)")+
   [351,589].flatMap(x=>[279,469].map(y=>disc(x,y,2.8,"url(#rc-brass)","#2e2720",1)+path("M"+(x-1.5)+" "+y+"h3","none","#37291e",.6))).join("")+
   path("M350 280h240m-240 188h239M351 291v158","none","#857258",2)+
   rect(366,289,204,40,"#3c342a","#7e674d",1.6)+
   path("M380 312h56m6-6h53m5 6h54","none","#a58f71",2)+
   path("M955 523l-11-16 13-9 39 13 47 7 24 20Z","#332c27")+
   path("M949 526l43-6 41 13m-120 67q61-18 94 9","none","#5c4236",2);
  const reading='<g class="rc-evidence" tabindex="0" role="img" aria-label="Iron discs in the cage: '+e.load+'. Rope choices lift one, two, or three discs. More supporting ropes rise less. The brass landing stop is '+e.landing+' marks above the bottom, and one, two, or three parts rise up to '+D.runs.map(D.throwHeight).join(", ")+' marks."><rect x="352" y="274" width="251" height="64" fill="transparent" pointer-events="none"/></g>';
  const hit=preview?"":k("back",bounds.back,"Return to the cylinder room")+PaintedStreetRoom.anchor(hs,preview)+(!s.kept?
   D.runs.map((n,i)=>k("route-"+n,[360+i*79,349,65,104],"Thread "+["one supporting rope","two supporting ropes","three supporting ropes"][i]+(n===s.ratio?", set":""))).join("")+
   k("wind",[795,384,85,70],"Wind the cage up")+
   (s.held?k("brake",[881,417,70,75],"Release the brake to lower the cage"):"")+
   k("tray",[892,l-26,70,34],"Pull the delivery tray")+reading:"");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-release-cage="" data-door-wall="103,54,1176,533">'+
   '<g id="layer-back">'+background(q)+'</g><g id="layer-mid">'+door("back",D.parent,preview)+PaintedStreetRoom.entry(preview)+fixes+
   '<g id="rc-live">'+markers(e,s)+lift(s,e)+'</g></g><g id="layer-front"></g><g id="hotspots">'+hit+'</g></svg>';
 }
 return Object.freeze({bounds,door,draw,ropePath});
})(ReleaseCage);
