/* Collagraph plans and physically legible arches use the same three banks. */
"use strict";
const PrintmakerArt=(()=>{
 const source="art/printmaker-survey/plaster.webp";
 const stops=["dry","wet","hold"],shapes=["notched square","double arch","split circle"];
 const glyphs=["M-13-13h26v10H5v16h-18Z","M-15 12V-1q7-14 14 0v13m2 0V-1q7-14 14 0v13","M-4-11a12 12 0 1 0 0 22m8 0a12 12 0 1 0 0-22"];
 const ink=(i,x,y,k=1)=>'<path d="'+glyphs[i]+'" transform="translate('+x+' '+y+') scale('+k+')" fill="'+(i===0?"#a98a67":"none")+'" stroke="#be9f73" stroke-width="3"/>';
 const links={
  stair:[["home",77],["atelier",362],["ledger",1010]],atelier:[["stair",82],["gantry",1010]],
  ledger:[["stair",88],["plate",1010]],gantry:[["atelier",83],["plate",304],["hold",752],["dry",1009],["wet",1009]],
  plate:[["ledger",83],["gantry",261],["archive",1050],["hold",805],["dry",805],["wet",805]],
  hold:[["gantry",84],["plate",1009]],dry:[["hold",82],["gantry",253],["plate",982]],
  wet:[["hold",84],["gantry",252],["plate",997]],archive:[["plate",83]]
 };
 const captions={home:"Return to the caller’s proof",stair:"Go back to the fixed stair",atelier:"Enter the printing room",ledger:"Enter the survey cabinet",gantry:"Follow the upper track",plate:"Reach the lower tracing table",hold:"Cross onto the fixed platform",dry:"Walk into the dry relief",wet:"Walk into the flooded relief",archive:"Reach the uncopied plan"};
 const frame=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#pm-oak)" stroke="#403231" stroke-width="6"/>';
 function opening(x,y,w,h,n){
   return '<path d="M'+(x-8)+' '+(y+h)+'h'+(w+16)+'l21 13h-'+(w+58)+'Z" fill="#22191d" opacity=".82"/>'+
     '<path d="M'+x+' '+(y+h)+'V'+(y+39)+'l28-39h'+(w-56)+'l28 39v'+(h-39)+'Z" fill="url(#pm-oak)" stroke="#402f2b" stroke-width="7"/>'+
     '<path d="M'+(x+13)+' '+(y+h-7)+'V'+(y+46)+'l23-33h'+(w-72)+'l23 33v'+(h-48)+'Z" fill="url(#pm-shadow)"/>'+
     '<path d="M'+(x+15)+' '+(y+h-7)+'h'+(w-30)+'" stroke="#9a7d5b" stroke-width="6"/>'+
     (n>=0?ink(n,x+w/2,y+23,.63):"");
 }
 function sheet(n1,mode){
   const board='<rect width="290" height="165" fill="#352e28"/><path d="M11 13l265-7 8 149-267 4Z" fill="#8c805f"/>'+
   '<path d="M28 56h231m-231 14h231m-231 14h231m-231 14h231" fill="none" opacity=".59" stroke="#57453c"/>';
   const block=mode==="pin"?'<path d="M'+(52+n1.row*92)+' 33v83" stroke="#dfc08a" stroke-width="5"/>'+
    '<path d="M'+(n1.inward?'252 131H43l19-12m-19 12 21 10':'44 131h208l-19-12m19 12-21 10')+'" stroke="#40312b" stroke-width="5" fill="none"/>':
    '<path d="M44 132h207" fill="none" stroke="#362927" stroke-width="6"/>'+
    Array.from({length:n1.notches},(_,i)=>'<path d="M'+(104+i*61)+' 114l-12 17 12 16" fill="none" stroke="#b4a477" stroke-width="5"/>').join("")+
    Array.from({length:n1.lowerTurns},(_,i)=>'<circle cx="'+(133+i*22)+'" cy="40" r="7" fill="#40332b" stroke="#ae956b" stroke-width="3"/>').join("");
   return '<svg viewBox="0 0 290 165" aria-hidden="true">'+board+stops.map((_,i)=>ink(i,51+i*92,80)).join("")+block+'</svg>';
 }
 const worktable=frame(466,381,358,112)+'<path d="M448 366h393l-18 43H469Z" fill="#9e8566" stroke="#624e3c" stroke-width="7"/>'+
   '<path d="M483 484v57m316-57v57" stroke="#69503c" stroke-width="16"/>';
 const cutter='<path d="M533 411v-91q0-26 28-26h179q27 0 26 26v91Z" fill="#685247" stroke="#432e2d" stroke-width="9"/>'
   +'<path d="M553 361h194l-9 29H563Z" fill="#c2ae87"/><path d="M582 327h126" stroke="#ab8e6c" stroke-width="14"/><path d="M607 302v-75h75v77" stroke="#886b55" stroke-width="9" fill="none"/>';
 const homeArt=()=>'<g id="v-pm-enter"><path d="M867 495l24-134h266l20 134Z" fill="#393134" stroke="#5c4734" stroke-width="8"/><path d="M902 477l20-91h208l20 91Z" fill="#211a20"/><path d="M895 494h269" stroke="#b28e60" stroke-width="6"/></g>';
 function scene(r,s,hs,o){
  let a="",h="";
  const tap=(id,x,y,w,q,label,form)=>{
    a+='<g id="v-pm-'+id+'">'+form+'</g>';
    if(o.enabled)h+=hs("pm-"+id,x,y,w,q,label,"v-pm-"+id);
  };
  const panel=(x)=>frame(x,250,148,256)+'<path d="M'+(x+13)+' 272h122v222h-122Z" fill="#51433a"/>';
  if((r==="gantry"&&!["dry","wet"].some(o.link))||(r==="plate"&&!stops.some(o.link))){
    a+=panel(r==="gantry"?1009:805);
  }
  for(const [to,x] of links[r]){
   if(!o.link(to)){
    if(to==="archive")a+=panel(x);
    continue;
   }
   const w=153;
   tap("to-"+to,x,245,w,265,captions[to],'<g data-pm-width="'+w+'" data-pm-height="260">'+opening(x,251,w,260,stops.indexOf(to))+'</g>');
  }
  if(r==="atelier"){
   a+=worktable+cutter;
   if(s.items.roller===r&&!s.joined)tap("roller",607,285,148,78,"Keep the inked roller",'<path d="M605 310h139v29H605Z" fill="#503942" stroke="#8a664d" stroke-width="7"/>');
   if(!s.joined&&s.items.roller==="inventory"&&s.items.linen==="inventory")tap("join",550,416,179,91,"Roll the linen onto the plate",frame(552,421,174,73));
   if(s.held)tap("unjam",448,538,374,107,"Release the clamped press",frame(533,553,205,75));
  }
  if(r==="ledger")tap("pin",452,208,356,283,"Inspect the thumbprint on the old plan",frame(469,228,327,251)+'<path d="M489 244h289v201H489Z" fill="#9e8f69"/><path d="M525 286l209-13m-189 40 180-11m-178 41 188-14" stroke="#65523f" stroke-width="5"/>');
  if(r==="plate"){
   tap("drain",377,279,145,148,"Inspect the little drainage cuts",frame(381,291,134,124)+'<path d="M401 317v69m24-63v59m31-65v68m31-63v42" stroke="#b29874" stroke-width="6"/>');
   if(s.items.linen===r&&!s.joined)tap("linen",795,481,151,99,"Lift the pressed linen",'<path d="M802 511l106-33 34 38-119 53Z" fill="#b09f82" stroke="#675745" stroke-width="6"/>');
  }
  if((r==="gantry"||r==="plate")&&s.joined&&(s.opened?r==="plate":r===(s.records.length?"plate":"gantry")))
   tap("bench",477,484,251,117,"Work the alignment table",frame(482,495,247,94)+'<path d="M505 538h196" stroke="#a58a61" stroke-width="8"/>'+stops.map((_,i)=>ink(i,527+i*69,542,.72)).join(""));
  if(stops.includes(r)&&s.visible===r&&!s.records.includes(r))
   tap("imprint",421,264,414,236,"Lift the proof this crossing left",frame(455,301,373,162)+'<path d="M469 324l334-4 11 121-333 9Z" fill="#a49a7d"/>'+ink(stops.indexOf(r),647,386,1.7));
  if(r==="archive"&&!s.sealed)tap(s.items.record==="inventory"?"seal":"record",454,279,357,219,
    s.items.record==="inventory"?"File both sides of the print":"Take the uncropped plan",frame(479,304,318,173)+'<path d="M495 321l281-13 9 131-283 21Z" fill="#a29675"/><path d="M534 360l174-27m-162 49 213-25m-181 60 160-30" stroke="#675641" stroke-width="5"/>');
  return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-pm-room="'+r+'"><defs>'+
   '<pattern id="pm-plaster" width="480" height="480" patternUnits="userSpaceOnUse"><image href="'+source+'" width="480" height="480" style="image-rendering:pixelated"/></pattern>'+
   '<linearGradient id="pm-oak" x2=".23" y2="1"><stop stop-color="#856d54"/><stop offset=".13" stop-color="#937b5e"/><stop offset=".78" stop-color="#524036"/><stop offset="1" stop-color="#322b31"/></linearGradient>'+
   '<linearGradient id="pm-shadow" x2=".31" y2="1"><stop stop-color="#19171e"/><stop offset="1" stop-color="#453939"/></linearGradient>'+
   '<radialGradient id="pm-wash"><stop stop-color="#d9bc82" stop-opacity=".36"/><stop offset="1" stop-color="#d3b389" stop-opacity="0"/></radialGradient>'+
   '</defs><g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#29252b"/><path d="M0 127h1280v384H0Z" fill="url(#pm-plaster)" opacity=".73"/>'+
   '<path d="M0 511h1280v209H0Z" fill="#48413b"/><path d="M0 511h1280v209H0Z" fill="url(#pm-plaster)" opacity=".29"/>'+
   '<path d="M0 514h1280m-1280 78h1280m-1280 84h1280M215 720l177-206m234 206 14-209m386 209-182-206" stroke="#342b2d" stroke-width="7"/>'+
   '<ellipse cx="644" cy="354" rx="509" ry="268" fill="url(#pm-wash)"/><path d="M0 191h1280" stroke="#514136" stroke-width="19"/>'+
   '</g><g id="layer-mid">'+a+'</g><g id="layer-front"></g><g id="hotspots">'+h+'</g></svg>';
 }
 return {scene,homeArt,sheet,ink,stops,shapes};
})();
