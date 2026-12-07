/* Workshop art for the Second Shift prototype. Controls and clue validity
   come from the isolated room adapter, not SVG text or hit coordinates. */
"use strict";
const ShiftDummyArt=(M=>{
 const R=(x,y,w,h,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const P=(d,f,s="none",w=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const E=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
 const stroke="#241e1c",metal="url(#shift-brass)",wood="url(#shift-rail)";
 const start=263,length=661,platform=533;
 function forearm(x,y,x2,y2){
   return P(`M${x} ${y}Q${x*.23+x2*.77} ${y+17} ${x2} ${y2}`,"none",stroke,29)+
    P(`M${x} ${y}Q${x*.23+x2*.77} ${y+17} ${x2} ${y2}`,"none","#54483c",22)+
    P(`M${x} ${y}Q${x*.23+x2*.77} ${y+15} ${x2-2} ${y2-3}`,"none","#78624c",6,.71);
 }
 function figure(t,phase){
   const v=M.at(t,phase),x=start+v.x*length,y=platform-2,reach=12+v.thumb*4.35,handY=y-77-reach,foot=-15+v.heel*3.5;
   return `<g data-shift-figure="${phase.toFixed(4)}" aria-label="The practice worker" role="img">
   ${E(x+3,y+9,64,13,"#171615",.65)}
   ${P(`M${x-31} 170L${x-23} ${y-100} ${x-9} ${y-81}M${x+31} 170L${x+25} ${y-105} ${x+12} ${y-89}`,"none","#aa8d5b",1.7)}
   <g transform="translate(${x} ${y})">
     ${P(`M-25 -84L${foot-14} -17 ${foot-12} 1h40L${foot+17} -10h-17l-4-74Z`,"#594a3d",stroke,3)}
     ${P("M10-86v60l21 19h14v8H13L-3-17l-9-69Z","#514336",stroke,3)}
     ${P("M-38-118Q-31-166 20-151l25 17-11 51h-65Z",wood,stroke,4)}
     ${P("M-29-132q29-19 41-11m-39 20 19 12m-8 17h31","none","#9e8065",1.55,.77)}
     ${E(-14,-172,23,30,"#39302a")+E(-13,-175,18,25,"#a29175")}
     ${P("M-23-190l11 9-5 13 14-4m-16 10q9 7 15 0","none","#514331",2)}
     ${E(-18,-176,4,2.3,"#352c25")+E(-2,-174,3.8,2.4,"#352c25")}
     ${P("M-27-171l4 2-2 7-3 9m16-1 6 3m-18 16q6-7 12-5l8 11m-1 12 11 6","none","#332922",1.7,.88)}
     ${P("M-7-166q2 7-4 12m-16-18l1 9","none","#643432",1.3,.81)}
   </g>
   ${forearm(x+23,y-131,x+71,handY)}
   ${P(`M${x+71} ${handY-10}q16-7 19 0l3 9-12 4-11-6Z`,"#9d886f",stroke,2)}
   </g>`;
 }
 function rig(t,q,layers={}){
   const f=t.motion?.progress??0,p=M.at(t,f),shutterX=start+length*.545;
   const puller=(id,baseX,notch)=>`<g data-shift-cleat="${id}" transform="translate(${baseX} 398)">
    ${R(-38,-84,76,203,"#352d27",stroke,4)+R(-29,-75,58,188,wood,"#74604d",2)}
    ${M.notches.map((n)=>`<g data-shift-notch="${id}:${n}">${P(`M-24 ${n*38-58}h49`,"none","#a08b64",1.7)}${E(-19,n*38-58,4,3,"#352d23")}</g>`).join("")}
    <g transform="translate(0 ${notch*38-58})">${E(0,4,18,13,"#37281f")+E(0,0,16,10,metal)+P("M-8 1l15-3","none","#362820",2)}</g>
   </g>`;
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="74,88,1206,532" data-shift-room="${M.bay}" aria-label="Shift rehearsal rig">
    <defs>
     <linearGradient id="shift-wall" x2="10%" y2="94%"><stop stop-color="#383830"/><stop offset="1" stop-color="#282626"/></linearGradient>
     <linearGradient id="shift-rail" x2="19%" y2="100%"><stop stop-color="#857158"/><stop offset=".39" stop-color="#5e503f"/><stop offset="1" stop-color="#3e332a"/></linearGradient>
     <radialGradient id="shift-spill"><stop stop-color="#eeb982" stop-opacity=".31"/><stop offset=".58" stop-color="#a67c4a" stop-opacity=".19"/><stop offset="1" stop-color="#42382d" stop-opacity="0"/></radialGradient>
     <linearGradient id="shift-brass" x2="19%" y2="100%"><stop stop-color="#c2a879"/><stop offset=".65" stop-color="#827252"/><stop offset="1" stop-color="#594b38"/></linearGradient>
     ${q==="low"?"":`<pattern id="shift-plaster" x="74" y="88" width="1132" height="444" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="1132" height="444" preserveAspectRatio="none"/></pattern>`}
    </defs><g id="layer-back">
    ${R(0,0,1280,720,"#262624")+R(74,88,1132,444,"url(#shift-wall)")}
    ${q==="low"?"":`<g opacity=".49" style="mix-blend-mode:soft-light">${R(74,88,1132,444,"url(#shift-plaster)")}</g>`}
    ${P("M0 720l74-188h1132l74 188Z","#403b32")+P("M74 532h1132m-1140 52h1156M32 660h1213","none","#2b2926",3.4)}
    ${E(543,349,392,287,"url(#shift-spill)")+E(544,536,310,143,"url(#shift-spill)",.50)}
    ${P("M550 38v55l-29 31 55 3-22-32Z","#554838","#292422",3)+E(549,126,28,7,"#1f201a")+
      E(547,129,15,3.6,"#e8c597",.91)}
    </g><g id="layer-mid">${layers.doors||""}
    ${R(237,157,727,21,wood,stroke,4)+R(228,523,761,16,metal,stroke,3)}
    ${[0,1,2,3,4,5,6,7].map(i=>P(`M${269+i*88} 171h${27+i%3*13}m-22-6h10`,"none","#ab8e6f",.8,.65)).join("")}
    ${P("M257 175v357m699-358v357","none","#514536",14)}
    ${P("M250 170h713m-736 364h762","none","#bfab7a",1.4,.76)}
    ${puller("left",310,t.s.left)+puller("right",1091,t.s.right)}
    ${P("M225 538h78m-57 -7v15m14-10v8m13-8v8m-43-8v8m56-8v8","none","#988d74",1.5,.76)}
    ${R(995,360,9,94,wood,stroke,1)+P("M983 371h20m-20 12h20m-20 12h20m-20 12h20m-20 12h20m-20 12h20","none","#b8a37b",1.2,.85)}
    ${P(`M${248+t.e.heel*3.5} 537l-6 5 10 2 11-5`,"none","#8a6b53",2,.8)}
    ${P(`M982 ${442-t.e.thumb*4.35}l10 -2 14 1`,"none","#947859",1.9,.67)}
    ${figure(t,f)}
    <g transform="translate(${shutterX} ${p.clear?0:121})" data-shift-chock="${p.clear}">
      ${R(-7,174,14,161,"#4a4132",stroke,3)+P("M-35 301h70l-9 32h-57Z",metal,stroke,3)}
      ${E(-21,317,3,3,"#352d21")+E(20,317,3,3,"#352d21")}
    </g>
    ${R(950,372,73,135,metal,stroke,4)+R(963,420,46,16,"#1c2220","#756652",2)}
    ${layers.props||""}</g><g id="hotspots">${layers.hit||""}</g>
   </svg>`;
 }
 function contactClue(t) {
   const palmY=423-4.35*t.e.thumb,heelX=431+3.5*t.e.heel;
   const wear=Array.from({length:21},(_,i)=>{
     const x=heelX+(i*19)%28-14,y=535+(i*7)%19;
     return P(`M${x} ${y}l${3+i%6} ${i%3-1}`,"none",i%2?"#7b6351":"#a39374",.8,.59);
   }).join("");
   return `<g data-shift-clue="contacts"
     data-shift-contact-thumb="${palmY}" data-shift-contact-heel="${heelX}" role="img"
     aria-label="Raised thumb smear and floor heel scrape. Smear at quarter-hand ${t.e.thumb}; scrape ${Math.abs(t.e.heel)} marks ${t.e.heel<0?"left":t.e.heel>0?"right":"from center"}."
     >
    ${R(345,216,504,302,"#615244","#2e2920",6)+R(363,229,468,267,"#51473c","#9a8367",2)}
    ${P("M374 253h435M377 479h435","none","#998065",3,.82)}
    ${R(400,275,46,223,metal,"#302b22",3)}
    ${P("M408 283v207m28-205v198","none","#aa916d",1.2,.78)}
    ${P(`M432 ${palmY+10}q-5-8-3-13l4-16 5 3-2 12 8-1 11 2 0 9Z`,"#9b7e67","#614637",2)}
    ${P(`M436 ${palmY+3}l20-8m-20 13 13-5`,"none","#ccad83",1.3,.68)}
    ${P("M369 531h476l83 33H338Z","#42362c","#211d1a",4)}
    ${E(heelX+3,544,22,9,"#2e211b",.81)+wear}
    ${R(658,302,148,103,"#322b24","#947a60",5)+R(670,311,124,86,"#514438","#74654e",2)}
    ${E(732,346,41,31,"#292923")+E(732,345,31,23,metal)}
    ${Array.from({length:12},(_,i)=>{const t=i*Math.PI/6,u=Math.cos(t),v=Math.sin(t);
      return P(`M${732+u*26} ${345+v*19}l${u*3.3} ${v*2.3}`,"none","#312921",.96);
    }).join("")+P("M733 346l10-17m-10 17-12 4","none","#31291e",2.4)}
    ${R(686,380,94,8,"#1d1f1b","#6e5e47",1.4)+P("M712 385h40l-5 15-39 4Z","#a99d7c","#4a4234",1)}
   </g>`;
 }
 function listenerClue(t,sample=null){
   const range=t.e.shutters,originX=489,w=334;
   return `<g data-shift-clue="channels">${R(414,229,496,293,"#4f4436",stroke,4)+R(428,244,468,265,"#38352c","#89765a",2)}
   ${M.clutches.map((c,i)=>{
     const [a,b]=range[c],y=285+82*i,x=originX+w*a,width=w*(b-a),live=sample===c;
     const glyph=["M451 289v-14q13-20 26 0v14m-26 0h26m-21 4q10 9 17 0","M452 273l12-6 12 6v19h-24zm5 15 14-13","M450 273h12v16h15m-21-9h3"][i];
     return `<g data-shift-channel="${c}" data-shift-window="${a},${b}" role="img" aria-label="${c}: opens between ${Math.round(100*a)} and ${Math.round(100*b)} on the sweep">
       ${R(originX,y-14,w,24,"#202421","#756c55",1.7)}
       ${R(x,y-10,width,16,live?"#af9364":"#75674e","#b0956d",1.2)}
       ${P(`M${x+6} ${y-7}h${Math.max(0,width-11)}`,"none","#c2ad7e",1,.51)}
       ${P(glyph,"none","#bfa67d",2).replace("<path ","<path transform=\"translate(0 "+(y-285)+")\" ")}
       ${E(853,y-3,live?7:4.5,live?5:3,live?"#d6aa68":"#4b483a",.89)}
     </g>`;
   }).join("")}
   ${P(`M${originX+w*.53} 256v238`,"none","#c5b48b",2,.71)}
   </g>`;
 }
 function tools(t,q) {
   const icons=["M-10 4v-8q10-16 20 0v8m-20 0h20m-15 4q5 6 10 0","M-9-8L0-12l9 4v17h-18zm3 14 12-11","M-10 -8h10v15h11"];
   const handles=M.clutches.map((c,i)=>{
     const x=522+i*107,selected=t.s.clutch===c;
     return `<g id="v_shift-clutch-${c}" transform="translate(${x} 632)" data-shift-clutch="${c}" data-shift-selected="${selected}">
       ${R(-44,-26,88,50,"#473b2e",stroke,4)+E(-10,0,14,14,metal,.84)}
       ${P(icons[i],"none","#d2bd96",2.2)}
       ${R(20,-9,7,18,selected?"#e5af65":"#5d5b44",stroke,1.2)}
     </g>`;
   }).join("");
   const control=(id,x,label)=>`<g id="v_shift-${id}" transform="translate(${x} 615)">
     ${R(-56,-25,112,50,wood,stroke,3)+E(31,0,12,11,metal,.9)}
     <text x="-7" y="5" fill="#d0b992" text-anchor="middle" font-family="monospace" font-size="15">${label}</text>
   </g>`;
   const tag=t.s.seated&&!t.s.filed?`<g id="v_shift-keep" data-shift-tag transform="translate(1007 467) rotate(7)">
    ${R(-36,-13,72,37,"#b5a482","#51402e",2)+P("M-25 -3h41m-42 7h32m-30 7h25","none","#63533d",1.3)}
    </g>`:"";
   return handles+control("preview",923,"REHEARSE")+control("pull",1061,"PUNCH")+tag;
 }
 function side(r,t,q,layers,sample) {
   const listening=r===M.quiet;
   const corner=FurnitureArt.table("shift-corner-"+r,{x:951,y:490,w:224,depth:42,splay:8,floor:606,style:"workshop",material:"oak"})
    +E(1042,551,120,16,"#221b17",.33)
    +P("M973 478l90-23 43 22 26 28-133 4Z","#665849","#362b22",3)
    +P("M979 479l45-12 24 5 15-6m-8 30 38-5 24 4","none","#a29173",2,.75)
    +P("M975 478l4 15 19 16m50-44 13 15 39 2","none","#4c3a30",2,.76);
   const hardware=listening?P("M422 277h-20v-58h492v27m-483 117h-27v-96m522 11h27v201h-31m-4-64h19v39h-17","none","#322a24",13)
    +P("M422 275h-18v-55h486m14 59h21v197h-20","none","#887459",3,.70):
    P("M377 286l-18-49h-32v-62h471v64m-5 247 33-8v-155","none","#423830",12)
    +P("M377 286l-15-50h-32v-56h466","none","#9a8269",2,.63);
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="74,88,1206,532" data-shift-room="${r}">
     <defs><linearGradient id="shift-brass" x2="25%" y2="100%"><stop stop-color="#bc9f70"/><stop offset="1" stop-color="#5c4c37"/></linearGradient>
      <linearGradient id="shift-wall" x2="0" y2="100%"><stop stop-color="#514b40"/><stop offset="1" stop-color="#2e2b27"/></linearGradient>
      ${q==="low"?"":`<pattern id="shift-plaster" x="74" y="88" width="1132" height="444" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="1132" height="444" preserveAspectRatio="none"/></pattern>`}
     </defs><g id="layer-back">
     ${R(0,0,1280,720,"#262523")+R(74,88,1132,444,"url(#shift-wall)")}
     ${q==="low"?"":`<g opacity=".5" style="mix-blend-mode:soft-light">${R(74,88,1132,444,"url(#shift-plaster)")}</g>`}
     ${P("M0 720l74-188h1132l74 188Z","#423a31")+P("M74 532h1132m-1140 52h1156M32 660h1213","none","#2b2926",3.4)}
     ${FixtureLight.hang("shift-side",615,154,{roof:77,wide:.7,enamel:"#535245",spill:[660,512,314]})}
     </g><g id="layer-mid">${layers.doors}${hardware}${listening?listenerClue(t,sample):contactClue(t)}${corner}${layers.props}</g><g id="hotspots">${layers.hit}</g></svg>`;
 }
 return Object.freeze({rig,figure,tools,side,contactClue,listenerClue});
})(ShiftDummy);
