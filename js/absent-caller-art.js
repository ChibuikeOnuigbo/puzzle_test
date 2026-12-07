/* A muted steel exchange with one physical approach, not a replicated feed. */
"use strict";
const AbsentCallerArt=(()=>{
 const title={home:"Climb to the uncopied shutter",stair:"Return to the relay stair",office:"Enter the Exchange Office",vent:"Take the sheltered service vent",booth:"Enter the observation booth",switch:"Reach the switchboard",sump:"Walk behind the dampened panel",echo:"Enter the copied relay"};
 const layout={stair:[["home",91],["office",335],["vent",963]],
  office:[["stair",89],["switch",1028]],vent:[["stair",89],["booth",1028]],
  booth:[["vent",89],["switch",1028]],switch:[["office",89],["booth",288],["sump",841],["echo",1036]],
  sump:[["switch",89]],echo:[["switch",89]]};
 const feet=(x,y,w)=>'<path d="M'+x+' '+y+'h'+w+'l31 15H'+(x-21)+'Z" fill="#181516" opacity=".7"/>';
 const steel=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#ab-metal)" stroke="#35282b" stroke-width="6"/>';
 const threshold=(x,y,w,h)=>feet(x,y+h,w)+steel(x,y,w,h)+'<path d="M'+(x+14)+' '+(y+13)+'h'+(w-28)+'v'+(h-17)+'h-'+(w-28)+'Z" fill="url(#ab-opening)"/><path d="M'+(x+15)+' '+(y+15)+'l22 26v'+(h-80)+'l-22 27Z" fill="#6b5141" opacity=".53"/><path d="M'+(x+14)+' '+(y+h-8)+'h'+(w-28)+'" stroke="#886e55" stroke-width="6"/>';
 const table=steel(498,322,284,143)+'<path d="M508 310h263l26 24H485Z" fill="#92785b" stroke="#473c35" stroke-width="5"/><path d="M510 454v69m264-69v69" stroke="#534037" stroke-width="17"/>';
 const coils='<path d="M555 311c18-83 108-107 133-19v24m-104-18c15-49 64-60 78-15" fill="none" stroke="#72553f" stroke-width="16"/><path d="M548 307c17-84 113-107 140-20" fill="none" stroke="#b08b65" stroke-width="3"/>';
 const markers=["single nick","split nick","loop notch"];
 const wave=["M20 70h45q75-70 142 0h49","M20 70h30q37-36 73 0h18q42-37 80 0h35","M20 70h67q24-40 48 0h121"];
 const waveSVG=i=>'<svg viewBox="0 0 276 120" width="276" role="img" aria-label="'+["Long wave","Broken wave","Short wave"][i]+'"><rect width="276" height="120" fill="#29271f"/><path d="M21 70h235" stroke="#584e38"/><path d="'+wave[i]+'" fill="none" stroke="#cbb599" stroke-width="4"/></svg>';
 const fixture=(reflected,index,mirror)=>'<svg viewBox="0 0 285 170" width="285" aria-hidden="true"><rect width="285" height="170" fill="#343027"/><path d="M30 95h225l-29 45H59Z" fill="#4a4032"/>'+
    '<path d="M'+(reflected?243:42)+' 30v104" stroke="#b69672" stroke-width="5"/>'+
    '<path d="M80 104h123m-124-65h124v51H79Z" fill="none" stroke="#685e49" stroke-width="4"/>'+
    '<path d="M'+(91+(mirror?2-index:index)*49)+' 91l17-16V49" fill="none" stroke="#b9986e" stroke-width="5"/></svg>';
 const figure='<image href="art/absent-caller/caller.webp" x="-44" y="-266" width="88" height="269" style="image-rendering:pixelated"/>';
 const watcher='<ellipse cx="0" cy="-1" rx="44" ry="7" fill="#120d13" opacity=".56"/>'+
    '<g data-ab-foot="left" clip-path="url(#ab-left-boot)">'+figure+'</g>'+
    '<g data-ab-foot="right" clip-path="url(#ab-right-boot)">'+figure+'</g>'+
    '<g data-ab-coat clip-path="url(#ab-upper-body)">'+figure+'</g>';
 const homeArt=()=>'<g id="v-ab-enter"><path d="M964 481l15-128h164l25 128Z" fill="#30262a" stroke="#584335" stroke-width="7"/><path d="M988 473l20-91h108l27 91Z" fill="#171418"/><path d="M993 474h145" stroke="#997250" stroke-width="6"/></g>';
 function scene(r,s,hs,o){
  let art="",hit="";
  const tap=(id,x,y,w,h,word,svg)=>{
    art+='<g id="v-ab-'+id+'">'+svg+'</g>';
    if(o.enabled)hit+=hs("ab-"+id,x,y,w,h,word,"v-ab-"+id);
  };
  for(const [to,x] of layout[r]){
   const y=249,visible=o.link(to);
   if(visible)tap("to-"+to,x,y,151,273,title[to],threshold(x,y,151,267));
   else if(r==="switch"&&to==="sump")art+=steel(x,y,151,267)+'<path d="M'+(x+17)+' '+(y+29)+'h117v211h-117Z" fill="#514135"/>';
   else if(r==="switch"&&to==="echo"&&s.missing)art+='<path d="M1038 249h143v262h-143Z" fill="#110c13"/><path d="M1034 249l66-34m-61 117 140-43m-142 158 139-26" stroke="#514039" stroke-width="4"/>';
  }
  if(r==="office"){
   tap("foil",505,223,267,218,"Compare two recordings at the physical monitor",steel(511,238,251,177)+'<rect x="524" y="252" width="225" height="145" fill="url(#ab-opening)"/><path d="M537 279h184m-185 14h181m-108 69h83" stroke="#a39777" stroke-width="2" opacity=".61"/>');
   if(s.items.reed===r)tap("take-reed",512,421,251,113,"Lift the cut brass reed",table+'<path d="M582 421h84l-26 20h-45Z" fill="#b39364"/>');
  }
  if(r==="booth"){
   tap("thread",510,200,262,146,"Inspect the dust caught on the carrier thread",steel(530,213,231,114)+'<path d="M538 263q101 13 209-14" fill="none" stroke="#b7a485" stroke-width="4"/>');
   if(s.items.lug===r&&!s.assembled)tap("take-lug",478,430,119,104,"Take the cracked earpiece",'<path d="M479 478l17-43 48-2 37 38-18 38h-56Z" fill="#81705f" stroke="#483437" stroke-width="8"/>');
   if(s.assembled)tap("relay",601,406,224,137,"Ring a tone through the repaired earpiece",table+coils);
   else if(s.items.reed==="inventory"&&s.items.lug==="inventory")tap("join",601,412,224,126,"Seat the cut reed in the earpiece",table+coils);
  }
  if(r==="stair"||r==="vent"){
   tap("cover",430,320,334,174,"Duck behind the fixed vent screen",steel(454,342,292,141)+
     '<path d="M459 357l89 113m-33-113 89 113m-34-113 89 113m-35-113 89 113" stroke="#9a7d63" stroke-width="5"/>');
   if(s.covered&&(s.actor.at==="echo"||s.missing))tap(s.missing?"restore":"hold",776,385,168,144,
     s.missing?"Return the copied relay":"Hold the copied relay",steel(785,395,147,126)+
     '<path d="M803 461q40-46 107 1" fill="none" stroke="#ba986d" stroke-width="5"/>');
  }
  if(r==="switch"&&!s.latched)tap("seal",517,368,237,134,"Close the return damper",steel(521,383,232,110)+
    '<path d="M544 442h177m-91-46v82" stroke="#8e7662" stroke-width="9"/>');
  if(r==="sump"&&!s.recorded)tap(s.items.log==="inventory"?"record":"take-log",469,230,316,232,
    s.items.log==="inventory"?"File the uncopied telephone record":"Keep the original telephone sheet",steel(480,245,294,192)+
     '<path d="M496 270l209-14 36 134-226 25Z" fill="#a69979"/><path d="M528 315l179-22m-166 49 171-19m-177 51 120-13" stroke="#78604b" stroke-width="6"/>');
  return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-ab-room="'+r+'"><defs>'+
    '<pattern id="ab-cloth" width="384" height="384" patternUnits="userSpaceOnUse"><image href="assets/textures/aperture-ward-horsehair.webp" width="384" height="384"/></pattern>'+
    '<linearGradient id="ab-metal" x2=".2" y2="1"><stop stop-color="#786353"/><stop offset=".55" stop-color="#534741"/><stop offset="1" stop-color="#322832"/></linearGradient>'+
    '<linearGradient id="ab-opening" x2=".2" y2=".8"><stop stop-color="#1a1720"/><stop offset="1" stop-color="#3d3032"/></linearGradient>'+
    '<clipPath id="ab-upper-body"><rect x="-48" y="-272" width="96" height="240"/></clipPath>'+
    '<clipPath id="ab-left-boot"><rect x="-48" y="-35" width="48" height="41"/></clipPath>'+
    '<clipPath id="ab-right-boot"><rect x="0" y="-35" width="48" height="41"/></clipPath>'+
    '<pattern id="ab-planks" width="384" height="384" patternUnits="userSpaceOnUse" patternTransform="scale(1.6 .36) skewX(-13)"><image href="assets/textures/aperture-ward-horsehair.webp" width="384" height="384"/></pattern>'+
    '<radialGradient id="ab-lamp"><stop stop-color="#d4bc8a" stop-opacity=".26"/><stop offset="1" stop-color="#d0a46d" stop-opacity="0"/></radialGradient>'+
    '</defs><g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#242128"/><path d="M0 123h1280v382H0Z" fill="url(#ab-cloth)" opacity=".58"/>'+
     '<path d="M0 505h1280v215H0Z" fill="#423b3c"/><path d="M0 505h1280v215H0Z" fill="url(#ab-planks)" opacity=".46"/><ellipse cx="635" cy="363" rx="435" ry="250" fill="url(#ab-lamp)"/>'+
    '<path d="M0 503h1280m-1280 86h1280m-1280 79h1280M190 720l202-216m201 216 25-216m248 216-151-216" stroke="#29252a" stroke-width="7"/>'+
    '<path d="M0 191h1280" stroke="#29262b" stroke-width="23"/><path d="M0 184h1280" stroke="#887057" stroke-width="3" opacity=".55"/>'+
    '</g><g id="layer-mid">'+art+'</g><g id="layer-front"><g data-ab-actor pointer-events="none" visibility="hidden">'+watcher+'</g></g><g id="hotspots">'+hit+'</g></svg>';
 }
 return {scene,homeArt,fixture,waveSVG,markers};
})();
