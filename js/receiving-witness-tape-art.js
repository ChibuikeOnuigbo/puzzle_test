/* Two original recorder views. Each snapshot preserves the architecture,
 * one relay pose and the recorded door location at this exact instant. */
"use strict";
const ReceivingWitnessTapeArt=(T=>{
 const P=(d,fill,stroke="none",w=1,attrs="")=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${attrs}/>`;
 const E=(x,y,rx,ry,fill,stroke="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const R=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
 const casing="M-212 39Q-222-111-192-151Q0-165 192-150Q216-135 217 35Q218 72 187 79Q0 90-190 80Q-215 74-212 39Z";
 const glass="M-174 26Q-183-93-155-113Q0-127 155-112Q176-101 175 30Q173 54 151 56Q0 66-155 56Q-173 51-174 26Z";
 const knobs=Object.freeze({columns:[487,897],seek:[427,483,834,891],sync:[542,950],mark:[596,1003],report:[654,627],switch:[369,777]});
 function doorway(x,y){
   return `<g transform="translate(${x} ${y})">${P("M-21 27v-65h45v65Z","#333632","#7e8a6d",3)}
     ${P("M-16 24v-57H19v57Z","#272e2d","#535d52",1.8)}
     ${P("M-11 20l8-11h10l8 12Z","#4a564d")}
     ${P("M15-10h3","none","#9e9271",2)}`
     +"</g>";
 }
 function recorded(e,feed,local,q){
   const f=T.frame(e,feed,local);if(!f)return "";
   const side=[-23,14,32][feed],floor=[43,46,44][feed], x=f.door==="moved"?side+60:side-60;
   const bolt=f.relay?19:-4,gauge=f.needle?0:[-12,-8,8,12][f.cord];
   return `<g data-tape-recording="${feed}" data-tape-frame="${local}">
     ${R(-188,-125,376,204,"#222b29")}${P("M-174-110h348V36H-174Z","#414e43")}
     ${P(`M-176 35H176l24 ${floor}H-193Z`,"#2d3934")}
     ${P("M-162-78h337m-310 12h305m-234 102-78 82m134-82-23 82m71-82 40 82","none","#2d3b36",2.4)}
     ${P("M-95-107v145m201-145v144","none","#323e35",7)}
     ${P("M-81-105v143m186-145v144","none","#77806a",1.1)}
     <g data-tape-door="${f.door}">${doorway(x,11)}</g>
     ${P(`M${side-30} -80h60v22h-60Z`,"#283832","#66725e",2)}
     ${P(`M${side-16} -67h32m-28 6h24`,"none","#839681",1.25)}
     ${P(`M${side+gauge} -60v-13`,"none","#c4b891",2.2,`data-tape-needle="${f.needle?"seated":"clear"}"`)}
     ${P("M111-82h38v42h-38Z","#2f392e","#697461",2)}
     ${P(`M115 ${-73+bolt}h28v7h-28Z`,f.relay?"#828b6e":"#a59574","#394034",1.6,`data-tape-relay="${f.relay?"released":"held"}"`)}
     ${P(`M-134-94q${f.cord*2} 12 ${-4+f.cord*4} 30l-1 18`,"none","#6d745f",1.4)}
     ${f.steam&&q!=="low"?P("M56 32q17-14 6-27m8 34q11-9 11-21","none","#b2c7aa",1.45,'opacity=".22"'):""}
     ${f.serial?P(`M${x+9} 15l-${5+f.serial*3} 4m4-7-4 5`,"none","#847558",1.6):""}
    </g>`;
 }
 function def(q){
   return `<defs>
   <linearGradient id="rwt-housing" x2=".19" y2="1"><stop stop-color="#685c53"/><stop offset=".34" stop-color="#403a37"/><stop offset=".81" stop-color="#27282a"/><stop offset="1" stop-color="#333338"/></linearGradient>
   <linearGradient id="rwt-bead" x2=".65" y2=".92"><stop stop-color="#1a1d1d"/><stop offset=".51" stop-color="#514e42"/><stop offset="1" stop-color="#252524"/></linearGradient>
   <radialGradient id="rwt-emission" cx=".32" cy=".40" r=".73"><stop stop-color="#b4c6a5" stop-opacity=".19"/><stop offset=".68" stop-color="#696e58" stop-opacity=".09"/><stop offset="1" stop-color="#1b2420" stop-opacity=".62"/></radialGradient>
   <linearGradient id="rwt-bench" x2=".36" y2="1"><stop stop-color="#715a46"/><stop offset=".47" stop-color="#5a4637"/><stop offset="1" stop-color="#362f28"/></linearGradient>
   <radialGradient id="rwt-lamp" cx=".47" cy=".38" r=".47"><stop stop-color="#d1ac75" stop-opacity=".27"/><stop offset=".64" stop-color="#b69a6f" stop-opacity=".085"/><stop offset="1" stop-color="#251f21" stop-opacity="0"/></radialGradient>
   <pattern id="rwt-lines" width="4" height="3" patternUnits="userSpaceOnUse"><path d="M0 2h4" stroke="#131a17" opacity=".37" stroke-width=".65"/></pattern>
   ${q==="low"?"":`<pattern id="rwt-material" width="930" height="190" patternUnits="userSpaceOnUse" x="158" y="405"><image href="art/service-interiors/wood-${q}.webp" width="930" height="190" preserveAspectRatio="none"/></pattern>
     <pattern id="rwt-wall" x="98" y="87" width="1084" height="433" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="1084" height="433" preserveAspectRatio="none"/></pattern>`}
   </defs>`;
 }
 function monitor(e,q,x,feed,t,slot,synced,mark){
   const clip="rwt-tube-"+slot,clipped=Number.isInteger(mark);
   const retained=clipped?T.frame(e,feed,mark):null;
   const paper=clipped?P("M32 82l46 2 7 29-51-2Z","#aa9776","#514740",2.26)+
      P(retained.door==="moved"?"M60 91h9v14h-9Z":"M46 91h9v14h-9Z","#4a4540")+
      P(retained.relay?"M39 104h8":"M39 93h8","none","#554b42",1.4)+
      P("M32 84l8-4 6 6-11 3Z","#827461","#463b35",1.55):"";

   return `<g data-tape-monitor="${slot}" transform="translate(${x} 365) scale(.82)">
    <defs><clipPath id="${clip}">${P(glass,"white")}</clipPath></defs>
    ${E(2,121,188,23,"#1e1c1e")}
    ${q==="low"?"":P("M-156 65q-16 9 12 17m196-17 13 12m66-15 20 5m-317-14 21-2","none","#8c7970",1.4,'opacity=".39"')}
    ${P("M-79 82h158l23 28H-103Z","url(#rwt-housing)","#212020",4)}
    ${P("M-215-82l18-62 14-9 373-2 20 16 15 47v123l-18 40Z","#2a2529","#262124",3.6)}
    ${P(casing,"url(#rwt-housing)","#252324",5.3)}
    ${P("M-197 34Q-204-104-178-134Q0-145 177-135Q200-116 199 31Q195 61 171 65Q0 75-177 66Q-195 63-197 34Z","url(#rwt-bead)","#222524",3.6)}
    <g clip-path="url(#${clip})"><g data-tape-preview="">${recorded(e,feed,t,q)}</g>
     ${R(-180,-123,360,195,"url(#rwt-emission)")}
     ${q==="low"?"":R(-180,-123,360,195,"url(#rwt-lines)")}
     ${q==="high"?P("M-169-80q68-47 198-37m-177 9 90-6","none","#a9aa94",1.2,'opacity=".24"'):""}
    </g>
    ${E(188,56,3.5,3.2,synced?"#b3a06a":"#5a4e40","#282221",1.5)}
    <g data-tape-clipped="${Number(clipped)}">${paper}</g>
    ${P(glass,"transparent","none",0,`data-tape-scrub="${slot}" style="touch-action:none;cursor:ew-resize" pointer-events="all" aria-hidden="true"`)}
    ${P("M-194 49h-14m4 6h12m-3 7h-9","none","#766c5a",1.35)}
   </g>`;
 }
 function stage(e,s,slots=[0,1],q="high",{door="",hot=""}={}){
   const pipes=P("M137 53v77h1006m-69 0v165m-867-14v130","none","#48413a",8.3)+P("M139 57v71h1003m-69 2v161","none","#74624e",1.25);
   const plaster=q==="low"?"":P("M98 87h1084v432H98Z","url(#rwt-wall)","none",1,'opacity=".60" style="mix-blend-mode:soft-light"');
   const deck=P("M331 450h735l89 110H291Z","url(#rwt-bench)","#302720",5.4)+P("M291 559h865v37H291Z","url(#rwt-bench)","#2f261f",5);
   const grain=q==="low"?"":P("M299 562h847v30H299Z","url(#rwt-material)","none",1,'opacity=".55" style="mix-blend-mode:soft-light"');
   const knob=(x,key)=>`<g id="v_tape-${key}" transform="translate(${x} 526)">${P("M-34 5h61l17 19h-90Z","url(#rwt-bead)","#302723",2.5)}${E(0,2,24,12,"#514c40","#282721",3)}
       ${E(0,-2,17,8.7,"#7e6b55","#37332d",1.7)}${P("M-3-8l4 9","none","#b59e79",2)}</g>`;
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="98,87,1182,516">${def(q)}
      <g id="layer-back">${R(0,0,1280,720,"#242423")}${P("M98 87h1084v432H98Z","#4b443b")}${plaster}
      ${P("M108 191h1061m-1061 189h1066m-1066 30h1066","none","#35302b",2.7)}
      ${R(98,87,1084,433,"url(#rwt-lamp)")}
      ${P("M633 34v94m-22 0h44l20 25h-84Z","url(#rwt-bead)","#2b2622",3.8)}
      ${E(633,153,35,6,"#b19a6c","#4d3f2d",2.2)}${E(633,153,13,3.15,"#d5b378")}
      ${q==="high"?P("M716 160q18-18 25-4m56-17l20 4m131 80 18-6m-685-59 24-3m12 224 21-8","none","#807460",1.5,'opacity=".43"'):""}
      ${P("M98 516h1084l98 204H0Z","#342e2d")}${pipes}
      ${P("M99 517h1076m-1108 84h1150m-1174 58h1198","none","#262422",3)}
      ${P("M919 610q31-6 42 1t90 2m-103 14q43 16 86 4","none","#241f20",5.2,'opacity=".80"')}
      ${P("M299 590h39l-9 83h-31Zm788 0h36l12 83h-35Z","url(#rwt-bench)","#26221f",4)}${deck}${grain}
      ${door}${monitor(e,q,knobs.columns[0],slots[0],s.local[slots[0]],"left",s.aligned[slots[0]]!==null,s.strips[slots[0]])}
      ${monitor(e,q,knobs.columns[1],slots[1],s.local[slots[1]],"right",s.aligned[slots[1]]!==null,s.strips[slots[1]])}
      ${[0,1].map(i=>{
        const x=knobs.columns[i],wind=knobs.seek.slice(i*2,i*2+2);
        return `<g data-tape-reel="${i}">
          ${P(`M${x-137} 477h271l20 55h-311Z`,"url(#rwt-bead)","#352d28",3)}
          ${knob(wind[0],"rewind-"+i)}${knob(wind[1],"advance-"+i)}
          ${P(`M${knobs.sync[i]-12} 498h24v22h-24Z`,"#76725e","#302b26",2.3)}
          ${P(`M${knobs.mark[i]-12} 498h24v22h-24Z`,"#7d6350","#302b26",2.3)}
          ${E(knobs.switch[i],508,13,9,"#554737","#2d2723",2.3)}
          ${P(`M${x-22} 492h51`,"none","#bb9569",2.1)}
        </g>`;
      }).join("")}
      ${P("M587 607h132l18 35H566Z","url(#rwt-bead)","#312a24",4)}
      ${P("M619 619h67v11h-67Z","#84644d","#3b3027",2)}
      ${walkMark(1089,632)}
      </g><g id="hotspots">${hot}</g>
   </svg>`;
 }
 function walkMark(x,y){return `<g transform="translate(${x} ${y})">${P("M-36 13l9-34h55l10 34Z","#54463a","#302724",2.4)}
   ${P("M-21 5l12-5H4l-11 6Zm24-8 8-6h12l-10 6Z","#b09470")}</g>`;}
 function debris(q,moved){
   const reel=q==="low"? P("M17 33q26 20 43-4m47 6q26-14 39 7t39-5","none","#382e29",4)
      +E(92,31,44,14,"#302821","#2b201d",3)+E(92,26,43,13,"#71614c","#4d4034",2)
      +P("M60 26q12-10 19-6l-5 8Zm34-8h17l-5 8Zm9 10 21-4-5 9ZM76 32h13l4 4Z","#332d27")
      +P("M106 29l9 5 9-4 4 4 12 1","none","#732e28",2)
      :`<image href="art/receiving-witness/broken-reel-${q}.webp" x="4" y="1" width="177" height="58" preserveAspectRatio="none"/>`;
   return `<g transform="translate(272 574)" pointer-events="none" data-rwt-debris="${moved?1:0}">
      ${P("M33 52q31-15 57-12l24 1 20-9 17 7 21-4 7 7-23 6-17 0-26 9-52 1Z","#482725","none",1,'opacity=".79"')}
      ${moved?P("M51 53q27-9 63-8m-39 10q47-7 69-13m-7 9 21-3","none","#8b5245",1.1,'opacity=".63" data-rwt-exposed=""'):""}
      <g data-rwt-reel-motion style="transform-origin:88px 36px; transform:${moved?"translate(-24px,2px) rotate(-7deg)":"translate(0,0) rotate(0deg)"}">
       ${E(97,42,70,9,"#201916","none",1)}${reel}
      </g>
   </g>`;
 }
 function corridor(s,q,{door="",hot="",moved=false}={}){
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="98,87,1182,532">${def(q)}
    <g id="layer-back">
     ${R(0,0,1280,720,"#272627")}${P("M98 87h1084v443H98Z","#4c4139")}
     ${q==="low"?"":`<image x="98" y="87" width="1084" height="443" href="art/service-interiors/plaster-${q}.webp" preserveAspectRatio="none" opacity=".34" style="mix-blend-mode:soft-light"/>`}
     ${P("M98 530h1084l98 190H0Z","#3c3531")}
     ${P("M98 528h1084m-1119 69h1160M56 651h1175","none","#292520",4)}
     ${P("M300 531l-81 189m261-189-41 189m226-189v189m182-189 55 189m101-189 116 189","none","#2e2723",2.6)}
     ${door}
     ${P("M643 16v124m-21 0h42l14 24h-70Z","url(#rwt-bead)","#2d261f",4)}
     ${E(643,163,33,6,"#cfaa6d","#554333",2)}
    </g>
    <g id="layer-front">
     ${P("M438 207h401v258H438Z","url(#rwt-bench)","#2f2621",5)}
     ${P("M454 221h370v228H454Z","url(#rwt-bead)","#806d54",3)}
     ${P("M488 247h130v116H488Z","#76644d","#352d25",4)}
     ${P("M507 321l11-49m44 46 10-48","none","#ac936c",3)}
     ${P("M620 369h145v48H620Z","#312c27","#958364",2.6)}
     ${s.plate?P("M635 374h112v37H635Z","#a48c65","#544332",2.4):""}
     ${P("M707 288h73v62h-73Z","#62513f","#2a251e",3)}
     ${P("M735 299l26 8-6 31-30-9Z","#97846b","#594b3b",2)}
     ${P("M446 463h387l27 34H425Z","url(#rwt-bench)","#302720",4)}
     ${debris(q,moved)}${walkMark(946,637)}
     ${s.recovered?"":P("M655 435h99l20 36-116 1Z",s.filed?"#bba483":"#594c3b","#3f3126",3)}
    </g><g id="hotspots">${hot}</g></svg>`;
 }
 return Object.freeze({stage,recorded,knobs,corridor});
})(typeof module==="object"&&module.exports?require("../src/engine/ReceivingWitnessTape"):ReceivingWitnessTape);
if(typeof module==="object"&&module.exports)module.exports=ReceivingWitnessTapeArt;
