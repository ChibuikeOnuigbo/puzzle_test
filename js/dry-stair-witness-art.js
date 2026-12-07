/* Three directed views of one real threshold. Fixtures have fixed walls,
 * contact planes, and a light source of their own. */
"use strict";
const DryStairWitnessArt=(M=>{
 const P=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
 const R=(x,y,w,h,f,s="none",k=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
 const glyphs={notch:"M-18 14v-28H1v8h14v20",grain:"M-18 12l36-24m-31 27 21-12m-22-1 19-11",loop:"M-18 1q4-17 19-14t12 17q-7 11-17 5-8-6 1-11l9 1",dent:"M-19-9L-4-15l20 6-3 15-22 8-11-9Z"};
 const mark=(x,y,k,f="#a68b68",width=3)=>`<g transform="translate(${x} ${y})">${P(glyphs[k],"none",f,width)}</g>`;
 const person=(x,y,q,shutter)=>`<g id="v_drystair-speak" transform="translate(${x} ${y})" opacity="${shutter?.77:.87}" pointer-events="none">
 ${E(5,185,48,12,"#201b18")}
 ${P("M-28 155h23v28l-9 5-17-1Zm27-1h21l9 28-4 6H3Z","url(#ds-iron)","#332b26",2)}
 ${P("M-36 165l7-104 13-36 18-13 23 13 13 43 5 99-20 8-20-4-29 6Z","url(#ds-cloth)","#292827",3)}
 ${P("M-16 4q-3-30 20-34 19-3 24 21l-5 25-7 9-19-2-10-13Z","url(#ds-skin)","#383332",2)}
 ${P("M-18 2q-5-25 20-32 21-1 27 22l-13-9-16 1-7 19Z","#383732","#342e2a",2)}
 ${P("M-21 32l18 34 6-49 21 45 5-26m-26 29 4 100","none","#685747",2.4)}
 ${P("M-29 45l-4 52-4 21 10 4 7-23-4-39m46-17 11 42 3 25 9-2-4-29-11-29","none","#493d34",3)}
 ${P("M-14 5l7-2m9 1 8-2m-6 6-4 7 5 1m-4 4 5 1","none","#524737",1.5)}
 ${P("M-22 81l7 54m26-49 8 44m-47 12 13 9m33-3 15-8","none","#817261",1.3)}
 ${q!=="low"?P("M-31 91l10 31m32-45 5 25m-3-1 8 32m-27 8 8 23","none","#a69881",.8):""}</g>`;
 function lever(id,x,y,f,glyph){
  return `<g id="v-drystair-${id}" transform="translate(${x} ${y})">
  ${P("M-39-20h68l11 11v29h-80Z","url(#ds-iron)","#363029",3)}
  ${E(-28,-9,2,2,"#c4a277")}${E(28,9,2,2,"#a68f63")}${P(glyph,"none",f,2.7)}</g>`;
 }
 const hub=()=>`<g>${E(637,596,209,22,"#201d19")}
 ${P("M459 535l115-110h269l-101 144H461Z","#433a32","#2c2824",4)}
 ${P("M461 535l113-112v-9l-123 113ZM527 548l151-131v-9L517 537Zm66 11 150-138v-11L582 550Zm72 7 147-139v-13L653 553Z","url(#ds-wood)","#373027",2.7)}
 ${P("M452 528l109-111 45-65m56 184 146-117 28-64","none","#a18c68",5)}
 ${R(595,313,242,96,"url(#ds-wall)","#423a34",3)}
 ${P("M606 371q27-12 55-8m26 3 48-10m19 17h60","none","#927d60",2)}
 ${P("M605 342h80m-69 8 68 1m98 21 15-1","none","#554a3e",2)}</g>`;
 function rail(e,s,assetRoot,quality){
  const x=M.stops[s.stop],y=379,braced=s.seat&&!s.rail,cartridge=M.contacts(s.stop,s.face),dy=braced?0:-32;
  const scratches=e.targets.map(([pt,gap],i)=>`<g data-dry-scar="${i}" data-dry-x="${pt}" data-dry-depth="${gap}">
  ${P(`M${pt-13} ${y+gap+3}l13-4 8 1 11 3`,"none","#3d3229",6)}
  ${P(`M${pt-11} ${y+gap}l10-2 10 3m-8 4 14 1`,"none","#baa17a",1.8)}</g>`).join("");
  return person(979,330,quality,false)+E(620,626,340,37,"#211d18")+
  P("M341 446h521l86 98H305Z","url(#ds-wood)","#2e271e",5)+P("M321 526h608l-20 33H340Z","url(#ds-iron)","#312820",3)+
  P("M360 555h48l-6 97h-43Zm470 0h55l21 99-53-4Z","url(#ds-wood)","#312820",4)+
  P("M400 607h455v20H396Z","url(#ds-wood)","#342a22",3)+
  P("M432 613h381m-469-92 481 3m-476-12h529m-460-9 313 2","none","#7e674f",1.1)+
  E(386,577,6,3,"#786951")+E(864,578,6,3,"#786951")+
  P("M364 550l8 87m484-83 25 88","none","#846a51",2)+
  P("M337 449V335l15-17h32v131H388Zm520 0V329l9-13h29v133Z","url(#ds-iron)","#302a24",3)+
  R(336,327,571,112,"url(#ds-wood)","#362d24",4)+P("M347 377h550v51H347Z","url(#ds-iron)","#302d29",2)+
  P("M348 382h549m-544 42h538","none","#87735c",1.5)+
  (quality==="low"?"":`<image href="${assetRoot}/service-interiors/wood-${quality}.webp" x="342" y="332" width="560" height="38" opacity=".22" preserveAspectRatio="none"/>`)+
  scratches+
  M.stops.map((v,i)=>`<g id="v-drystair-stop-${i}" data-dry-stop="${i}" data-dry-stop-x="${v}">
     ${E(v,470,17,7,"#352d24")}${E(v,467,13,5,i===s.stop?"#ae9065":"#6f604c")}
     ${R(v-4,455,8,17,"#756350")}</g>`).join("")+
  `<g data-dry-carriage data-dry-face="${s.face}" data-dry-carriage-x="${x}">
    ${P(`M${x-36} ${347+dy}h176l21 18-13 20h-${200}Z`,"url(#ds-brass)","#443622",4)}
    ${cartridge.map(([px,gap])=>`<g data-dry-pin="${px}" data-dry-depth="${gap}">${P(`M${px-5} ${355+dy}h11v${y+gap-355}h-11Z`,"url(#ds-iron)","#392e24",2)}</g>`).join("")}
    ${P(`M${x+27} ${352+dy}l${s.face?12:-12} 4 ${s.face?-1:1} 0`,"none","#bd9567",2)}
  </g>`+
  lever("flip",464,583,"#cfac76","M-12 6q-7-17 10-17q14 0 14 10m0 0-8-5m8 5 5-7")+
  lever("seat",697,583,"#cfac76","M0-12v23m-8-7 8 7 8-7")+
  ((s.seat||s.rail)?`<g id="v-drystair-read-rail">${P("M810 457l73-11 13 49-69 13Z","#a48c68","#4d3a27",3)}${P("M825 466l35-6m-32 15 44-8m-41 17 19-3","none","#72543e",2)}</g>`:"");
 }
 const trayPads=[428,566,704,842];
 function shutter(e,s,q){
  const cold=s.side===1,gx=cold?680:573,gy=cold?314:302,witness=e.pair[s.side];
  const plate=(k,i)=>`<g id="v-drystair-card-${i}" transform="translate(${trayPads[i]} 581)" data-dry-card="${i}" data-dry-a="${k[0]}" data-dry-b="${k[1]}">
   ${P("M-40-18l72-6 10 45-78 7Z",i===s.card?"#aa9271":"#766e5a","#44362c",3)}
   ${mark(-15,1,k[0],i===s.card?"#4b382c":"#dac09c",1.75)}${mark(17,1,k[1],i===s.card?"#4b382c":"#c4ae91",1.75)}
   </g>`;
  const trees=[
    "M482 445l14-53-10-15 8 2 8 8 15-53 1 27 17-18-1 7-20 28-6 60Z",
    "M742 448l-3-46-23-26 3-4 20 14 12-58 3 49 21-22-1 8-20 27-4 56Z",
    "M661 436l-11-62-20-19 2-4 18 13 12-52 1 37 13-12 1 5-14 26 9 68Z"
  ];
  return `<g>${person(cold?971:347,331,q,true)}
   ${P("M403 472h464l35 54H356Z","url(#ds-wood)","#322922",4)}
   ${P("M370 524h519v28H370Z","url(#ds-iron)","#352b26",2)}
   ${P("M388 548h28l-13 93h-28Zm442 0h28l17 93-31 2Z","url(#ds-wood)","#352b26",3)}
   ${R(437,159,385,308,"url(#ds-wood)","#2f2924",4)}${R(449,174,359,278,"#242b30","#453d35",4)}
   ${R(461,188,336,249,cold?"#353f46":"#3d454d","#22292c",2)}
   ${E(cold?736:577,229,27,25,"#aab5b6")}
   ${P("M461 399q45-33 86 0 49-26 96 7 58-31 151-22v53H461Z","#2f393b")}
   ${trees.map(d=>P(d,"#252c2d")).join("")}
   ${P("M465 431l96-44 29 9 80-24 127 50v16H465Z","#262f30")}
   ${P(cold?"M568 191h220l-94 245-159 32-19-96Z":"M466 192h214l-34 263-109-1-70-93Z","url(#ds-cold)")}
   ${P(cold?"M460 184h93l-28 269h-66Z":"M707 184h91v265h-144Z","url(#ds-wood)","#42342b",4)}
   ${P(cold?"M470 215l71-7m-63 23 54-4m-58 170 49-9":"M717 215h73m-75 18h65m-87 168h81","none","#a58a66",1.5)}
   ${P("M460 270h339m-339 96h339","none","#342c29",5)}
   ${P("M448 445h364v17H444Z","url(#ds-wood)","#393026",3)}
   ${P("M455 451h342","none","#a6845a",1)}
   <g id="v_drystair-observe" data-dry-window="${s.side}" data-dry-mark="${witness}">
    ${P(`M${gx-43} ${gy+21}l104-12 5 10-101 16Z`,"url(#ds-iron)","#3b3731",2)}
    ${P(`M${gx-36} ${gy-28}l76-5 11 55-84 8Z`,cold?"#a08f74":"#776e61","#4a443a",3)}
    ${E(gx-28,gy-20,2.7,2.4,"#4f473b")}${E(gx+38,gy+12,3,2.6,"#5e5244")}
    ${mark(gx,gy,witness,cold?"#ddc4a0":"#dbc7a6",3.6)}
    ${s.card===null?"":`<g opacity=".72">${P(`M${gx-38} ${gy-39}l74-12 18 68-79 18Z`,"none","#c5ac86",2.5)}${mark(gx+2,gy+3,e.cards[s.card][s.side],"#49342c",2.7)}</g>`}
   </g>
   ${lever("side-0",421,476,"#ac987e","M10-9L-10 0l20 9m-20-9h27")}${lever("side-1",840,476,"#c1aa88","M-10-9L10 0l-20 9m20-9h-27")}
   ${lever("lift",922,395,"#baa480","M0 11V-10m-8 8 8-8 8 8")}
   ${e.cards.map(plate).join("")}
   ${s.fit||s.shutter?`<g id="v-drystair-read-shutter">${R(870,180,79,56,"#9b8e70","#3d3024",3)}${P("M884 195h47m-42 8 29-1m-34 13 41-2","none","#685542",2)}</g>`:""}
   </g>`;
 }
 function scene(kind,e,s,c){
  const q=c.quality,wood=c.assetRoot||"art",isShutter=kind==="shutter",isHub=kind==="junction";
  return `<svg viewBox="0 0 1280 720" data-dry-room="${kind}" data-door-wall="86,86,1194,548" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <linearGradient id="ds-wall"><stop stop-color="#3f3b35"/><stop offset=".58" stop-color="#51473d"/><stop offset="1" stop-color="#322d29"/></linearGradient>
   <linearGradient id="ds-wood" x2=".3" y2="1"><stop stop-color="#94764f"/><stop offset=".45" stop-color="#6b543c"/><stop offset="1" stop-color="#42352a"/></linearGradient>
   <linearGradient id="ds-iron" x2=".62" y2="1"><stop stop-color="#7b7262"/><stop offset=".5" stop-color="#534b3f"/><stop offset="1" stop-color="#332e29"/></linearGradient>
   <linearGradient id="ds-brass" x2="0" y2="1"><stop stop-color="#b19162"/><stop offset=".6" stop-color="#705937"/><stop offset="1" stop-color="#4f4232"/></linearGradient>
   <linearGradient id="ds-skin" x2=".77" y2="1"><stop stop-color="#93816c"/><stop offset="1" stop-color="#504638"/></linearGradient>
   <linearGradient id="ds-cloth" x2=".68" y2="1"><stop stop-color="#605951"/><stop offset="1" stop-color="#3a3433"/></linearGradient>
   <linearGradient id="ds-cold"><stop stop-color="#98aab0" stop-opacity=".72"/><stop offset="1" stop-color="#695f56" stop-opacity=".1"/></linearGradient>
   <radialGradient id="ds-light"><stop stop-color="${isShutter?"#b5c5c6":"#ccb286"}" stop-opacity=".31"/><stop offset="1" stop-color="#796a5a" stop-opacity="0"/></radialGradient>
  </defs>
   ${R(0,0,1280,720,"#2d2825")}${R(86,86,1108,463,"url(#ds-wall)")}
   ${q==="low"?"":`<image href="${wood}/service-interiors/plaster-${q}.webp" x="86" y="86" width="1108" height="463" preserveAspectRatio="none" opacity=".28" style="mix-blend-mode:soft-light"/>`}
   ${P("M87 548h1107l86 172H0Z","#3c342e","#302a26",3)}
   ${P("M72 568h1136M45 616h1183M16 683h1246m-943 33 100-168m197 170 23-173m240 173-89-171","none","#2d2825",3)}
   ${E(isShutter?673:601,isShutter?375:382,435,330,"url(#ds-light)")}
   ${isShutter?"":P("M609 82v83m-26 13 20-23h17l22 23Z","url(#ds-iron)","#35302a",2)+E(610,178,29,5,"#c3a56c")}
   ${c.doors}
   ${isHub?hub()+lever("native",630,635,"#c2a581","M-14-8h28v16h-28Zm8 5 6 4-6 4"):isShutter?shutter(e,s,q):rail(e,s,wood,q)}
   <g id="hotspots">${c.hit}</g>
  </svg>`;
 }
 return {scene,trayPads};
})(DryStairWitnesses);
