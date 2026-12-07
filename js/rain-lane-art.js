"use strict";
const RainLaneArt=(D=>{
 const doors={entry:[984,169,163,364],back:[137,169,166,364]};
 const cells=[[641,606,119,51],[484,543,119,61],[796,543,119,61],[530,460,113,52],[758,460,113,52],[644,383,98,49]];
 const R=(x,y,w,h,f,c="none",sw=1,rr=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rr+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+sw+'"/>';
 const P=(d,f="none",c="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const E=(x,y,rx,ry,f,c="none",w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const G=(id,art)=>'<g id="v_rl-'+id+'">'+art+'</g>';
 const trans=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
 const hot=(x,y,w,h)=>[x-w/2,y-h/2,w,h];
 function door(id,target,preview){
  const [x,y,w,h]=doors[id],k="rl-opening-"+id,body={x:x+11,y:y+11,width:w-22,height:h-13};
  return G(id,'<g data-wall-frame="'+doors[id]+'"><defs><clipPath id="'+k+'">'+R(body.x,body.y,body.width,body.height,"white")+'</clipPath></defs>'+
   R(x,y,w,h,"#665e52","#232625",5)+R(body.x,body.y,body.width,body.height,"#20282f","#9a8469",1.5)+
   (preview?"":DoorwayView.slot(target,body,{cut:k}))+P("M"+(x+11)+" "+(y+11)+"l24 24v"+(h-68)+"l-24 26Z","#484039","#272522",2)+
   P("M"+(x+14)+" "+(y+190)+"h15","none","#947751",2.8)+P("M"+(x-3)+" "+(y+h)+"h"+(w+6),"none","#8a7b67",1.8)+'</g>');
 }
 function backdrop(q){
  const grad=(name,a,b)=>'<linearGradient id="rl-'+name+'" x2="14%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  const defs=grad("wet","#59646a","#2d3c44")+grad("pipe","#92968c","#494d4a")+grad("iron","#797569","#343535")+
   grad("wall","#413d3c","#3a4144")+grad("sky","#22303e","#526370")+
   '<radialGradient id="rl-light"><stop stop-color="#efcc9e" stop-opacity=".33"/><stop offset="1" stop-color="#d8a979" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="rl-contact"><stop stop-color="#131b1d" stop-opacity=".84"/><stop offset="1" stop-color="#131b1d" stop-opacity="0"/></radialGradient>'+
   '<clipPath id="rl-floor"><path d="M99 533l324-189h471l285 189 101 187H0Z"/></clipPath>'+
   (q==="low"?"":'<pattern id="rl-cobble" width="254" height="115" patternUnits="userSpaceOnUse"><image href="art/mile-of-rain/cobble.webp" width="254" height="115" preserveAspectRatio="none"/></pattern>'+
   '<pattern id="rl-far-cobble" href="#rl-cobble" patternTransform="scale(.58 .62)"/>')+'</defs>';
  return '<defs>'+defs+R(0,0,1280,720,"#202627")+R(100,54,1077,479,"url(#rl-wall)")+
   (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="100" y="54" width="1077" height="479" preserveAspectRatio="none" opacity=".19"/>')+
   P("M308 94h680l-92 258H422Z","url(#rl-sky)","#2a2d2d",4)+
   P("M329 110h636l-65 194-56-17-34-54-95 29-32-63-51-8-27 44-75-23-48 32-58-20-29 45Z","#333f4b")+
   P("M614 203q25-19 51-2","none","#748082",2)+E(797,140,19,19,"#aeb4b1","#8c9c9d",1.4)+
   P("M350 266l66-48h62l46 34v94H435Zm385 79v-92l63-26 74 18 56 66-40 37Z","#373d40","#292d32",3)+
   P("M447 259v72h53v-53h-23m326-20v63m20-58h42v59","none","#566066",2)+
   P("M427 282h16v27h-16Zm34-31h18v24h-18Zm298 36h19v26h-19Zm75-17h20v22h-20Z","#4b575f","#30373b",1.5)+
   P("M435 286v19m34-49v16m299 19v18m75-34v15m-413-36 44-16 48 18m224-5 51-19 47 19","none","#73736a",1)+
   P("M99 533l324-189h471l285 189 101 187H0Z","url(#rl-wet)","#292c2e",2)+
   (q==="low"?"":'<g clip-path="url(#rl-floor)"><rect x="0" y="345" width="1280" height="150" fill="url(#rl-far-cobble)" opacity=".17"/><rect x="0" y="495" width="1280" height="229" fill="url(#rl-cobble)" opacity=".22"/></g>')+
   P("M424 352h472M315 410h678M177 485h919M76 575h1130m-1202 88h1278","none","#293437",1.8)+
   P("M594 356h93l34 317H553Z","#344146","#283134",1.7)+
   P("M598 360l-35 306m118-305 31 307m-132-118m-258-79q26-8 80-4m529-3q31-10 70-1","none","#657279",1.4)+
   P("M98 533H0V0l100 54Zm1080 0h102V0l-104 54Z","#292d2d")+
   P("M0 67h1280l-74 68H80Z","#342d26","#282423",4)+P("M85 130h1110m-1150-48h1186","none","#615044",2)+
   E(321,364,349,296,"url(#rl-light)")+
   P("M289 123v76m-11 2h21l18 20h-57Z","url(#rl-iron)","#312a25",2.2)+E(289,222,27,5,"#cead7c","#76614a",.8);
 }
 function pipe(lane){
  const wide=lane===0?1:-1,head=644-136*wide;
  return G("spout",P("M639 132v140","none","#2c3030",19)+P("M638 137v134","none","url(#rl-pipe)",14)+
   P("M635 147v106","none","#a6aa9b",1.7)+E(638,268,20,13,"#4a514d","#2d302d",2)+
   P("M639 269q"+(-83*wide)+" 10 "+(-130*wide)+" 31v18","none","#272a2a",18)+
   P("M639 268q"+(-83*wide)+" 10 "+(-130*wide)+" 31v18","none","url(#rl-pipe)",13)+
   P("M"+(head-6)+" 317h20","none","#adad9c",4)+
   E(655,277,9,8,"#9e8060","#2d2925",1.4));
 }
 function rain(lane,q,steady){
  const x=lane===0?510:770;
  const layers=[20,40,69][q==="high"?2:q==="low"?0:1];
  let drive=["",""];
  for(let i=0;i<layers;i++){
   const dx=(i*43)%142-71,y=317+(i*31)%192,slant=y>425?6:4;
   drive[i%2]+=P("M"+(x+dx)+" "+y+"l-"+slant+" "+(6+(i%7)),"none",i%5?"#81949b":"#b1bec0",i%5?.9:1.5);
  }
  const pulse=(i,shapes)=>'<g opacity="'+(i?.66:.91)+'">'+
   (steady||q==="low"?"":'<animate attributeName="opacity" values="'+(i?".60;.82;.60":".90;.63;.90")+'" dur="'+(i?"1.87":"1.32")+'s" repeatCount="indefinite"/>')+
   shapes+'</g>';
  return '<g data-rl-rain="'+lane+'">'+drive.map((v,i)=>pulse(i,v)).join("")+
   P("M"+(x-53)+" 423q48 10 116-4l21 100q-95 23-182 7Z","#75888b","none").replace('<path','<path opacity=".16"')+
   [424,454,487,522].map((y,i)=>E(x+(i%2?15:-17),y,23+i*4,5+i*.7,"none","#83989f",1.15)).join("")+'</g>';
 }
 function footing(s,i,q){
  const [x,y]=cells[i];
  if([1,2].includes(i)){
   const w=122,h=50;
   return trans(x,y,P("M-"+(w/2-8)+" -25h"+(w-16)+"l15 "+h+"h-"+(w+14)+"Z","url(#rl-iron)","#242c2e",3.1)+
    Array.from({length:8},(_,j)=>P("M"+(-47+j*13)+" -17l"+(j<4?-5:6)+" 34","none","#343a3a",3)).join("")+
    P("M-48 -18h96m-107 40H59","none","#8a8577",1.5));
  }
  if([3,4].includes(i)){
   return trans(x,y,P("M-49-23h98l12 39H-60Z","#616663","#3b4648",2.5)+
    P("M-37 -13h63m-65 9 18-2m27 1 20 6m-84 5 44-3","none","#929b96",1.6)+
    (q==="low"?"":P("M-53 11q31-6 52-6m12 3h41","none","#798684",1)));
  }
  if(i===5)return trans(x,y,P("M-58 5-50-15h100l9 20Z","#575c58","#303638",2)+P("M-51 2h104","none","#969083",1.4));
  return trans(x,y,P("M-83 -13h165l11 27H-93Z","#464238","#2b2d2b",3)+P("M-68 -8h134m-145 17h158","none","#6d6459",1.9));
 }
 function watcher(s){
  if(s.kept)return "";
  const x=s.alert?(s.at===1?531:753):644,y=s.alert?478:359;
  const z=s.alert?1:.62;
  return '<g data-rl-listener="'+s.alert+'" transform="translate('+x+' '+y+') scale('+z+')">'+
   E(0,8,35,10,"url(#rl-contact)")+
   P("M-22 1-19-72-34-49l-10-2 8-65q-5-15 4-28 9-12 27-13 18-12 31 5l12 28 14 65-10 9-17-36L19 1Z","#282e33","#172125",2.7)+
   P("M-18-86q6-22 0-42m2 102 5-37m10-64q13 22 15 36l2 73m-23-90 4 63","none","#454e52",1.7)+
   P("M-15-144q-15-6-17-18 0-26 21-27 20-5 30 18l6 29-16-10Z","#343d42","#1e272c",3)+
   P("M-17-167q15-4 27 12l-3 12-14 4-11-11Z","#1f272c","#4d5658",1.25)+
   (s.alert?P("M-11-157l12 3","none","#aca183",1.6):"")+
   P("M-36-57l-5 17m83-19 9 14m-16-92 4 21","none","#626e71",2.5)+'</g>';
 }
 function draw(q,s,hs,preview=false,steady=preview){
  const h=(i,b,label)=>hs("rl-step-"+i,...b,label,"v_rl-step-"+i);
  const [x,y]=cells[s.at],wet=s.lane===0?"Left":"Right";
  const listen=s.alert?" The listener has turned toward the dry grate.":"";
  const quiet=watcher(s),back=door("back",D.parent,preview);
  const surface=cells.map(([_,__,w,k],i)=>G("step-"+i,footing(s,i,q))).join("");
  const alcove=pocket(s);
  const machine=G("world",R(1129,624,61,50,"#282925","#70644d",1.7,4)+
   P("M1146 642l13-7 13 7v15l-13 7-13-7Zm13 7 13-7m-13 7-13-7m13 7v15","none","#a39171",1.6));
  const receipt=s.kept?P("M672 359l19-2 4 5-20 6Z","#b7a686","#58483b",1.1):"";
  const info=preview?"":'<g tabindex="0" role="img" aria-label="'+wet+' lane under rushing water.'+listen+'"><rect x="710" y="127" width="1" height="1" fill="transparent"/></g>';
  const hits=preview?"":hs("rl-back",...doors.back,"Return to the street viewer","v_rl-back")+
   (s.at===0?hs("rl-spout",590,242,124,68,"Turn the downspout toward the "+(s.lane===0?"right":"left")+" lane","v_rl-spout"):"")+
   D.adjacent[s.at].map(i=>h(i,hot(...cells[i]),"Step onto the "+D.labels[i].toLowerCase()+
     (D.sound(i,s.lane)==="rain"?", under the rushing water":""))).join("")+
   hs("rl-world",1129,624,61,50,"Walk the lane in first person","v_rl-world")+
   (s.at===5&&!s.kept?hs("rl-letter",608,301,73,55,"Take the original outside delivery slip","v_rl-letter"):"")+info;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-rain-lane="" data-door-wall="100,54,1177,533"><g id="layer-back">'+backdrop(q)+'</g><g id="layer-mid">'+back+'<g id="rl-shadow">'+alcove+'<g data-rl-watcher-motion="">'+quiet+'</g></g>'+
   '<g id="rl-live">'+surface+rain(s.lane,q,steady)+pipe(s.lane)+receipt+(preview?"":machine)+
   '<g data-rl-pawn="'+s.at+'">'+E(x,y+9,41,17,"url(#rl-light)")+
   P("M"+(x-11)+" "+(y+8)+"l-4 5m20-5 4 5","none","#c5b294",1.6)+'</g>'+
   '</g></g><g id="layer-front"></g><g id="hotspots">'+hits+'</g></svg>';
 }
 function pocket(s){
  return G("letter",P("M598 377v-70q43-50 91 0v70Z","#514e46","#303435",3)+
   P("M607 372v-65q38-38 73 0v65Z","#2b3132","#777065",1.2)+R(617,322,50,25,"url(#rl-iron)","#272829",2)+
   P("M622 332h40","none","#bda57d",1.7)+(s.kept?"":P("M638 335h17l4-10-23 2Z","#d6be91","#5f5447",1.1)));
 }
 return Object.freeze({doors,door,draw});
})(RainLane);
