/* Outdoor depth and water state use the same authored ledges as the graph. */
"use strict";
const RainArt=(()=>{
 const tint=["#ad9d66","#70a59d","#968098"];
 const mark=(x,y,n,fill=tint[n])=>n===0?'<path d="M'+x+' '+(y-13)+'l13 26h-26Z" fill="'+fill+'"/>':
   n===1?'<path d="M'+(x-13)+' '+(y-11)+'h26v22h-26Z" fill="'+fill+'"/>':
   '<path d="M'+x+' '+(y-15)+'l15 15-15 15-15-15Z" fill="'+fill+'"/>';
 function shed(s,enabled,hs){
   const Q=Settings.get("quality"), A=ServiceRoomArt;
   let doors="", spots=enabled?ServiceTraces.spot("shed",hs):"";
   const rack=RainRoom.proofDisplay();
   const door=(name,id,target,x,label,active)=>{
     const y=245,w=160,h=293;
     doors+=A.shedDoor(id,target,x,y,w,h);
     if(active)spots+=hs(name,x-4,y-4,w+8,h+6,label,id);
   };
   door("rain-basin","v-rain-basin","rainbasin",79,"Return to the basin",enabled);
   if(ButtonLedgerRoom.enabled())door("button-entry","v_button-entry","buttonhooks",311,"Walk into the old coat-check",true);
   if(TransomRoom.enabled())door("transom-enter","v-transom-enter","transomcross",1034,"Follow the open passage to the transom",true);
   const drawer=RainRoom.drawer();
   if(enabled)spots+=hs("rain-drawer",609,drawer.open?532:482,262,47,
     drawer.open?"Shut the sorting drawer":"Pull the sorting drawer","v-rain-drawer");
   if(enabled)spots+=hs("rain-rack",785,271,219,122,rack.raised?"Lower the hanging proof":"Lift the hanging proof","v-rain-rack");
   if(enabled&&!s.proof)spots+=hs("rain-proof",578,396,253,83,"Keep the inward rain mark on the original record","v-rain-proof");
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-rain-room="archive" data-rain-gate="${s.gate}" data-rain-view="${s.view}" data-door-wall="${A.wall(false)}">
     <g id="layer-back">${A.backdrop(false,Q)}${ShedWeather.wall(Q,rack)}</g>
     <g id="layer-mid">${doors}${ShedWeather.rack(Q,rack)}<g id="v-rain-proof">${A.shedDesk(Q,drawer)}</g></g>
     <g id="layer-front">${ServiceTraces.art("shed",Q)}</g><g id="hotspots">${spots}</g></svg>`;
 }
 function scene(room,s,e,enabled,hs){
   if(room==="archive")return shed(s,enabled,hs);
   let art="",spots="";
   const motion=enabled&&!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   const paused=!motion?" data-rain-still":"";
   const tap=(r,x,y,w,h,n,body)=>{
     art+='<g id="v-rain-'+r+'">'+body+'</g>';if(enabled)spots+=hs("rain-"+r,x,y,w,h,n,"v-rain-"+r);
   };
   const hatch=(r,x,y,w,h,n)=>{
     const a=Math.round(.14*w),b=Math.round(.76*w),yy=y+h;
     return tap(r,x,y,w,h,n,
       '<path d="M'+(x-9)+' '+yy+'v-'+(h-32)+'l31-38h'+(w-48)+'l35 38v'+(h-32)+'Z" fill="url(#rain-stone)" stroke="#59645f" stroke-width="9"/>'+
       '<path d="M'+(x+8)+' '+(yy-3)+'V'+(y+34)+'l25-28h'+(w-70)+'l29 28v'+(h-36)+'Z" fill="url(#rain-opening)"/>'+
       '<path d="M'+(x+15)+' '+(yy-12)+'l'+a+'-37h'+Math.max(20,w-a*3)+'l'+a+' 37Z" fill="#66665b" stroke="#333b3e" stroke-width="6"/>'+
       '<path d="M'+(x+27)+' '+(yy-28)+'h'+Math.round(w*.66)+'m-'+Math.round(w*.52)+'-12h'+Math.round(w*.39)+'" stroke="#a39c85" opacity=".51" stroke-width="4"/>'+
       '<path d="M'+(x+11)+' '+(yy-47)+'V'+(y+36)+'l27-24m'+(b-24)+' 0 29 24v'+(h-78)+'" fill="none" stroke="#b1aa8e" opacity=".43" stroke-width="3"/>');
   };
   const panel=(x,y,w,h)=>'<path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z" fill="url(#rain-bronze)" stroke="#3c3a39" stroke-width="8"/><path d="M'+(x+13)+' '+(y+13)+'h'+(w-26)+'m-'+(w-26)+' '+(h-26)+'h'+(w-26)+'" stroke="#a9997c" stroke-width="3" opacity=".56"/>';
   const exposed=s.gate==="held",flood=s.gate==="surged",dry=s.gate==="drained";
   if(room==="gallery"){
     if(s.view==="court"){
       hatch("home",22,315,160,237,"Return to the storage slip");
       hatch("workshop",214,251,160,224,"Enter the dry workshop");
       hatch("gutter",1026,211,201,254,"Walk up to the sheltered gutter");
       const a=[["west",426],["east",772]];
       for(const [side,x] of a){
         const supported=exposed&&s.branch===side;
         const mid=x+96,foot=mid+(side==="west"?-71:60);
         const top='M'+(mid-36)+' 384h70l105 150H'+(foot-87)+'Z';
         const footY=544;
         tap(side,x,356,185,153,"Step to the "+side+" approach ledge",
           '<path d="M'+(foot-95)+' '+footY+'l152-4 92 68-181 19Z" fill="#29363d" opacity=".63"/>'+
           '<path d="'+top+'" fill="'+(supported?"#929384":"#575f5d")+'" stroke="#303b40" stroke-width="8"/><path d="'+top+'" fill="url(#rain-stone)" opacity="'+(supported?".62":".37")+'"/>'+
           '<path d="M'+(foot-87)+' 534h'+(mid+139-(foot-87))+'v22H'+(foot-87)+'Z" fill="#464c49" stroke="#364344" stroke-width="6"/>'+
           '<path d="M'+(mid-36)+' 389h70m-58 26h67m-83 28h108m-141 35h168m-188 38h207" fill="none" stroke="#afb5a0" opacity="'+(supported?".6":".31")+'" stroke-width="4"/>'+
           (supported?'<path data-rain-supported="'+side+'" d="M'+(mid-27)+' 394h57l65 78m-99-47h62" stroke="#dad1ad" fill="none" stroke-width="6"/>':''));
       }
       tap("look",589,500,199,150,"Examine the trough and control board",
         panel(594,517,184,104)+'<path d="M625 581l40-37 58 3 27 32m-100-17 56-4" stroke="#b2a286" fill="none" stroke-width="6"/>');
     }else{
       tap("look",61,370,191,154,"Return to the full court view",panel(75,389,161,109)+'<path d="M110 447h93l-37-27" stroke="#c0ab89" fill="none" stroke-width="7"/>');
       art+=panel(326,147,658,312)+'<path d="M372 265h566l-50 122H420Z" fill="#293c40" stroke="#4a5754" stroke-width="9"/>';
       if(s.drop){
         const ty=300+(3-e.height)*25;
         art+='<path data-rain-notch="'+e.height+'" d="M447 '+ty+'h440" stroke="#c9b18a" opacity=".64" stroke-width="4"/>'+mark(438,ty,e.height-1);
       }
       if(s.height){
         const y=300+(3-s.height)*25;
         art+='<path data-rain-waterline="'+s.height+'" d="M450 '+(y+7)+'q54-17 110 0t110 0 110 0 110 0" fill="none" stroke="#9bc2b7" stroke-width="7"/>'+mark(903,y,s.height-1);
       }
       if(s.fitted&&!exposed&&!flood&&!dry){
         for(let n=1;n<=3;n++){
           const x=448+(n-1)*136;
           tap("height-"+n,x,476,121,103,"Set the float to the "+["low triangle","middle square","high diamond"][n-1],panel(x+3,486,111,73)+mark(x+56,522,n-1));
         }
         for(const [side,x,o] of [["west",290,-1],["east",1001,1]])
           tap("pour-"+side,x,532,197,126,"Pour into the "+side+" gutter",panel(x+12,560,167,76)+
             '<path d="M'+(x+93)+' 609l'+(43*o)+'-19m0 0 '+(-11*o)+' 31" stroke="#a5ab93" fill="none" stroke-width="8"/>');
       }
     }
   }else if(room==="workshop"){
     hatch("gallery",50,211,204,279,"Return to the rain gallery");
     if(dry)hatch("basin",978,190,208,200,"Use the open dry intake to the basin");
     art+=panel(304,319,588,239)+'<path d="M327 417h540l-48 114H363Z" fill="#4d4b43" stroke="#8b7e65" stroke-width="7"/>';
     if(!s.scoop)tap("scoop",377,375,189,138,"Take the copper scoop",
       '<path d="M398 460l65-78 82 25-11 73-107 18Z" fill="url(#rain-bronze)" stroke="#b5a074" stroke-width="7"/><path d="M447 459l29-42 62 8" stroke="#635546" stroke-width="7" fill="none"/>');
     if(!s.fitted)tap("fit",617,346,223,178,"Fit the cracked float to the scoop’s rim",panel(631,369,196,117)+'<path d="M668 444h122m-98-24h72l15 18" fill="none" stroke="#c9ad80" stroke-width="7"/>');
     tap("cover",279,539,270,131,"Shelter behind the dry hanging apron",panel(297,553,226,91)+'<path d="M317 579h182l-17 48H331Z" fill="'+(s.covered?"#343b39":"#695c48")+'" stroke="#9a8a70" stroke-width="6"/>');
     tap("drain",954,470,256,179,"Open the fixed drain and clear the surge",panel(975,497,205,126)+
       '<path d="M1024 603l91-61m-22-12 35-1-5 36" stroke="#b68b65" stroke-width="10" fill="none"/>');
   }else if(room==="gutter"){
     hatch("gallery",74,239,191,252,"Return to the rain gallery");
     art+='<path d="M297 307h667l224 115-59 120H409Z" fill="#435757" stroke="#344343" stroke-width="7"/>';
     if(!s.float)tap("float",390,374,213,152,"Pick the cracked float out of the gutter",
       '<path d="M412 461l45-58 105 17-12 55-106 16Z" fill="#a3936d" stroke="#463f3d" stroke-width="8"/><path d="M450 429l58 7-17 19 50 8" stroke="#6c5945" stroke-width="5" fill="none"/>');
     tap("crest",741,235,257,182,"Read the spray’s "+(e.cross?"rightward":"leftward")+" lean at the sheltered crest",
       panel(759,253,225,137)+'<path data-rain-drift="'+Number(e.cross)+'" d="M'+(e.cross?"789 357q50-62 154-74":"949 357q-50-62-154-74")+'" fill="none" stroke="#b5cbc1" stroke-width="8"/>');
     if(s.crossed&&!s.watermark)tap("watermark",762,485,271,143,"Keep the old watermark from the canopy",panel(785,506,222,101)+'<path d="M827 558q33-40 61-13t75 9" stroke="#c6ae89" fill="none" stroke-width="7"/>');
   }else if(room==="west"||room==="east"){
     hatch("gallery",65,260,194,242,"Back to the rain gallery");
     const flat=!e.high,platform='<path d="M443 472l102-158h213l113 158v58H443Z" fill="#676d61" stroke="#363c40" stroke-width="9"/>';
     tap("drop",436,301,433,228,"Inspect the "+(flat?"level":"upturned")+" wet tread’s "+["triangular","square","diamond"][e.mound]+" mark",
       platform+'<path data-rain-turn="'+Number(e.high)+'" data-rain-notch="'+e.height+'" d="'+(flat?"M546 417h262":"M538 436l93-75h168")+'" fill="none" stroke="#c7d2bd" stroke-width="7"/>'+mark(688,450,e.mound));
     if(exposed&&room===s.branch)hatch("basin",1007,196,181,284,"Step across the load-bearing wet tread");
     else art+='<path d="M1007 480V235l33-37h115l33 37v245Z" fill="#252d36" stroke="#555d62" stroke-width="8"/><path d="M1015 437h163" stroke="#425458" stroke-width="8"/>';
   }else if(room==="basin"){
     if(exposed&&s.branch)hatch(s.branch,73,239,202,268,"Cross back to the supported approach");
     if(dry)hatch("workshop",318,266,194,221,"Take the dry intake to the workshop");
     hatch("archive",751,168,298,331,"Enter the washed record shed");
     const water="M370 555l75-24 66-12 73-26 109-26q25 11 59 20l-73 47-56 27-77 47q-79-22-176-53Z";
     const q=Settings.get("quality");
     art+=`<g data-basin-seep><defs><clipPath id="basin-seep-cut"><path d="${water}"/></clipPath>
       <linearGradient id="basin-water-tint" x2="33%" y2="100%"><stop stop-color="#4c6463"/><stop offset=".6" stop-color="#3f5453"/><stop offset="1" stop-color="#293d3e"/></linearGradient></defs>
       <path d="${water}" fill="url(#basin-water-tint)" stroke="#354747" stroke-width="3"/>
       <g clip-path="url(#basin-seep-cut)">
         <path d="M369 570q112-7 185-61t196-29m-259 86q128-29 266-95m-263 129q125-52 266-111" fill="none" stroke="#819c8f" stroke-width="4" opacity=".38"/>
         ${q==="low"?"":'<path d="M438 562l55-13m15-3 79-22m-87 62 64-24 23-8m53-30 31-13 51-23" stroke="#acc0a5" stroke-width="2" fill="none" opacity=".58"/>'}
         ${q==="high"?`<path d="${water}" fill="url(#rain-stone)" opacity=".18" style="mix-blend-mode:soft-light"/>
             <path d="M522 560q41-7 74-22m-104 39 38-11m79-19 23-10m-14-17 51-19" stroke="#c6c7ab" fill="none" stroke-width="1.3" opacity=".54"/>`:""}
       </g></g>`;
   }
   if(["gallery","workshop","gutter","west","east","basin"].includes(room)&&s.view!=="bench"){
     tap("world",1116,604,104,75,"Walk through this part of the courtyard in first person",
       panel(1132,620,72,45)+'<path d="M1150 635l16-8 17 8v15l-17 8-16-8Zm0 0 16 8 17-8m-17 8v15" fill="none" stroke="#bfa685" stroke-width="3"/>');
   }
   const shade=flood&&room==="gallery"?'<path data-rain-silhouette="true" d="M1067 246l29-38 24 15 13 40 50 50-36 15-42-33-27 16-24-18Z" fill="#22252e" opacity=".78"/>':"";
   const runoff=exposed&&room==="gallery"?
     '<path d="M'+(s.branch==="west"?'523 383q-11 159-251 254v83h163q96-137 127-330Z':'871 386q0 116 214 269v65h-184q-89-123-69-331Z')+'" fill="url(#rain-glass)" stroke="#637c76" stroke-width="6" opacity=".69"/>'+
     '<path d="M'+(s.branch==="west"?'538 409q-8 154-209 236m43-24-54 35':'856 410q13 124 165 218m-39-33 45 38')+'" fill="none" stroke="#bdcfc6" stroke-width="3" opacity=".49"/>':"";
   const outside=["gallery","gutter","west","east","basin"].includes(room);
   const lines=Array.from({length:64},(_,n)=>'<path d="m'+(31+n*131%1223)+' '+(25+n*73%653)+' -12 40"/>').join("");
   return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-rain-room="'+room+'" data-rain-gate="'+s.gate+'" data-rain-view="'+s.view+'">'+
     '<defs><pattern id="rain-stone" width="320" height="320" patternUnits="userSpaceOnUse" patternTransform="scale(1 .66)"><image href="art/mile-of-rain/cobble.webp" width="320" height="320"/></pattern>'+
     '<linearGradient id="rain-sky" x2="0" y2="1"><stop stop-color="#303d4b"/><stop offset=".62" stop-color="#6c7b80"/><stop offset="1" stop-color="#4c4c5a"/></linearGradient>'+
     '<linearGradient id="rain-bronze" x2=".12" y2="1"><stop stop-color="#86765b"/><stop offset=".39" stop-color="#68644e"/><stop offset="1" stop-color="#45493f"/></linearGradient>'+
     '<radialGradient id="rain-opening" cx=".42" cy=".7" r=".8"><stop stop-color="#4c5049"/><stop offset=".68" stop-color="#273239"/><stop offset="1" stop-color="#182329"/></radialGradient><linearGradient id="rain-glass" x2=".2" y2="1"><stop stop-color="#93b1a7" stop-opacity=".43"/><stop offset="1" stop-color="#465c66" stop-opacity=".05"/></linearGradient>'+
     '<style>@keyframes rain-run{from{transform:translate(8px,-31px)}to{transform:translate(-9px,32px)}}[data-rain-weather]:not([data-rain-still]){animation:rain-run .52s linear infinite}</style></defs>'+
     '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="url(#rain-sky)"/>'+
     (outside?'<path d="M0 253l56-120 25 50 59-122 97 151 48-63 45 62 71-67 99 98-10 90H0Zm1280 11-88-166-61 124-48-77-74 91-91-65-94 68v118h456Z" fill="#35474f" opacity=".8"/>':'')+
     '<path d="M0 720l140-237h1000l140 237Z" fill="#5a635d"/><path d="M0 720l140-237h1000l140 237Z" fill="url(#rain-stone)" opacity=".68"/>'+
     '<path d="M140 135h1000v348H140Z" fill="#4a5558"/><path d="M140 135h1000v348H140Z" fill="url(#rain-stone)" opacity=".34" style="mix-blend-mode:soft-light"/>'+
     '<path d="M0 181l141-46h999l140 46m-1151 31h998m-991 34h992" stroke="#313c46" stroke-width="12" fill="none"/>'+
     '<path d="M207 719l268-236h308l291 236Z" fill="url(#rain-glass)" opacity="'+(flood?".76":exposed?".58":".32")+'"/>'+
     runoff+
     (flood?'<path data-rain-flood="true" d="M104 719l207-202h744l189 202Z" fill="#50797c" opacity=".43"/>':'')+
     '<path d="M88 672h1111M171 604h949M224 555h833" stroke="#323d46" stroke-width="5" opacity=".65"/>'+
     (outside?'<g data-rain-weather="true"'+paused+' stroke="#c9d9d4" opacity=".18">'+lines+'</g>':'')+
     '</g><g id="layer-mid">'+art+shade+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 return {scene};
})();
