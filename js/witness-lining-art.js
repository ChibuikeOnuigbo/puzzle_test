/* Original garment, cast frame, and thread rig; no flattened clue image. */
"use strict";
const WitnessLiningArt=(M=>{
 const path=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const ellipse=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
 const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
 const names=["Dented","Crescent","Three cuts","Oval","Square","Split"];
 const marks=["M-16-5l4-5 6 4","M7-14q9 4 8 11","M-17 5l5-2m-2 7 5-2m-2 7 5-2","M-10 4q10 17 20 0","M-15-11v6m0-6h7m-7 6h7","M7 12l6 6m-6-6 11 2"];
 const panel="M412 219q61 10 116-2t102-10q48 9 114 0l121 18-15 80q-5 38 14 83l9 161q-89 3-126 10-61 10-139 0-67-9-141 0l-58-22 3-96q27-33-3-86-23-48 3-136Z";
 function hardware(id,x,y,ink,sign){
  return `<g id="v_lining-${id}" transform="translate(${x} ${y})">${path("M-38-18h69l10 9v28h-79Z","url(#wl-iron)","#2d211b",2.5)}${ellipse(-30,-10,2.2,2,"#d4ab76")}${path(sign,"none",ink,3)}</g>`;
 }
 function thread(seg,witness){
  const [x,y]=M.xy(seg.from,seg.face),[u,v]=M.xy(seg.to,seg.face),bend=Math.min(29,Math.abs(x-u)*.063+6);
  const c=`M${x} ${y}Q${(x+u)/2} ${(y+v)/2+bend} ${u} ${v}`;
  return `<g data-lining-from="${seg.from}" data-lining-to="${seg.to}" aria-label="${names[seg.from]} and ${names[seg.to]} joined">${path(c,"none","#312319",witness?8:8.5)}${path(c,"none",witness?"#a29780":"#d0b58b",witness?4:5.5)}${path(c,"none",witness?"#c2b094":"#ecd1ac",1.4)}</g>`;
 }
 function stud(index,face){
  const [x,y]=M.xy(index,face);
  return `<g id="v_lining-hole-${index}" data-lining-eye="${index}" transform="translate(${x} ${y})" aria-label="${names[index]} eyelet">
   ${ellipse(1,3,14,12,"#3a2b22")}${ellipse(0,0,index===3?12:11,9,"url(#wl-brass)")}${ellipse(0,0,5.5,4.4,"#271c17")}${path(marks[index],"none","#d7b384",1.6)}
   </g>`;
 }
 function seam(s,e,face,witness){
  const [x,y]=M.xy(e.start,face),end=s.route.at(-1),canSee=witness?e.first===face:(e.first+s.route.length-1)%2===face;
  const [u,v]=M.xy(end,face);
  const kn=`M${x-1} ${y-3}q-12-9-17 0q3 9 17 3q-8 8 1 9q13-4 1-12`;
  return `<g aria-label="${M.faceName[face]}" data-lining-face="${face}" data-lining-start="${e.start}" data-knot-facing="${Number(e.first===face)}">
   ${M.onFace(witness?e.trace:M.segments(s.route,e.first),face).map(z=>thread(z,witness)).join("")}
   ${M.holes.map((_,i)=>stud(i,face)).join("")}
   ${face===e.first?path(kn,"none",witness?"#ad8b73":"#e0b993",3):""}
   ${!witness&&canSee&&!s.filed?path(`M${u} ${v}q16 22 36 12l18-11`,"none","#ddc09a",2.8)+ellipse(u+54,v+1,5,1.6,"#c5bbb0"):""}
   </g>`;
 }
 function wool(high){
  const fold="#6f6256",rim="#322a25",d="M589 226q-67-28-115-10-66 8-99 68-29 39-40 97l-19 175 29 59 43 5 20-103 20 89 102-2 22-53-110-42 11-187 97-50Zm112-2q60-37 122-12 74 13 109 101 21 50 13 107l19 160-29 29-49 5-16-120-8 92-121 16-9-54 88-44 11-189-96-51Z";
  const shading=path("M447 225q-25 47-58 86l-17 44 28 32-38 107m502-258q-16 53 20 90l40 73-26 27 15 100","none",fold,3)
    +path("M474 231q-22 37-47 67l12 51-28 42m417-153q-7 42 17 66l-15 59 33 55","none",rim,9)
    +path("M349 586l27 18m24-40 2 30m485-16 2 22 44-8m-130 2 33-9","none",fold,1.7);
  const lint=high?Array.from({length:42},(_,i)=>{
    const x=(i%2?349:884)+(i*37)%51,y=297+(i*83)%266;
    return path(`M${x} ${y}l${2+i%3} ${i%2?1:-1}`,"none",i%6===0?"#a78c73":"#4d4039",.8);
  }).join(""):"";
  return path(d,"url(#wl-wool)","#24201e",5)+shading+lint;
 }
 function scene(s,e,c){
  const face=c.witness?s.clue:s.face,high=c.q==="high",low=c.q==="low",wear=high?44:low?0:12;
  const grain=wear?Array.from({length:wear},(_,i)=>{const x=422+(i*97)%438,y=228+(i*71)%314;return path(`M${x} ${y}q12 -3 ${18+i%13} -1`,"none",i%4===0?"#d7b08a":"#201d18",i%4===0?.7:1.03);}).join(""):"";
  const fabric=face?["#8a7967","#54463d","#383334"]:["#86735e","#57433a","#332925"];
  const knotmark=!c.witness&&s.pressed? `<g id="v_lining-take">${path("M874 315l44-17 25 59-41 17Z","#a39677","#473d30",3)}${path("M894 327l14-5m-9 16 19-7m-13 17 9-3","none","#80604e",2.5)}</g>`:"";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" aria-label="${c.witness?"The worn witness coat":"The fixed sewing hoop"}" data-lining-room data-door-wall="95,88,1184,544">
  <defs>
    <linearGradient id="wl-wool" x2=".78" y2="1"><stop stop-color="#62584e"/><stop offset=".31" stop-color="#433c36"/><stop offset=".75" stop-color="#2f2828"/><stop offset="1" stop-color="#252125"/></linearGradient>
    <linearGradient id="wl-wall"><stop stop-color="#35352d"/><stop offset=".54" stop-color="#4e4339"/><stop offset="1" stop-color="#2b2a26"/></linearGradient>
    <linearGradient id="wl-linen" x2="1" y2="1"><stop stop-color="${fabric[0]}"/><stop offset=".64" stop-color="${fabric[1]}"/><stop offset="1" stop-color="${fabric[2]}"/></linearGradient>
    <linearGradient id="wl-wood" x2=".63" y2="1"><stop stop-color="#997653"/><stop offset=".32" stop-color="#664a36"/><stop offset="1" stop-color="#3c2b24"/></linearGradient>
    <linearGradient id="wl-iron" x2="0" y2="1"><stop stop-color="#79695c"/><stop offset=".43" stop-color="#49443a"/><stop offset="1" stop-color="#2a2624"/></linearGradient>
    <linearGradient id="wl-brass" x2=".87" y2="1"><stop stop-color="#ccaa7d"/><stop offset=".43" stop-color="#877050"/><stop offset="1" stop-color="#4c3c30"/></linearGradient>
    <radialGradient id="wl-spill"><stop stop-color="#d1a66a" stop-opacity=".35"/><stop offset="1" stop-color="#deaa63" stop-opacity="0"/></radialGradient>
    <clipPath id="wl-cloth"><path d="${panel}"/></clipPath>
  </defs>
  ${rect(0,0,1280,720,"#27241f")}
  ${rect(95,88,1089,457,"url(#wl-wall)")}
  ${low?"":`<image href="art/service-interiors/plaster-${c.q}.webp" width="1089" height="457" x="95" y="88" preserveAspectRatio="none" opacity=".26" style="mix-blend-mode:soft-light"/>`}
  ${path("M96 544h1088l96 176H0Z","#37312c","#262520",3)}
  ${path("M85 565h1113M53 623h1182M15 689h1257m-1000 23 141-164m192 173 34-172m194 172-57-172m292 172-127-173","none","#2d2a25",3)}
  ${ellipse(639,386,526,320,"url(#wl-spill)")}
  ${path("M626 78v56m-13 0h26l3 12q23 1 36 18l-5 6h-96l-5-6q11-15 36-18Z","url(#wl-iron)","#312921",3)}
  ${ellipse(626,163,45,6,"#99774e")}${ellipse(626,163,29,4,"#d2a567")}
  ${c.doors}
  ${ellipse(644,646,289,39,"#27211f")}
  ${path("M395 546h503l-21 112-33 6 3-107H448l-19 107-34-6Z","url(#wl-wood)","#332620",4)}
  ${path("M404 561l5 82m468-81-17 86m-425-26h417","none","#aa825b",1.6)}
  ${path("M387 236L420 192l447 2 36 48-15 325-488 1Z","url(#wl-wood)","#322619",5)}
  ${path("M417 225q201-27 449 0l-8 330H418Z","#423130","#332b23",4)}
  ${c.witness?wool(high):""}
  ${path(panel,"url(#wl-linen)","#3a2a25",5)}
  <g clip-path="url(#wl-cloth)" data-lining-cloth>
    ${low?"":`<image href="art/witness-quarters/linen.webp" x="394" y="203" width="486" height="362" opacity=".30" preserveAspectRatio="none" style="mix-blend-mode:hard-light"/>`}
    ${path("M481 185q-16 103 13 150t-13 224m269-383q-17 63-13 140t35 246","none","#c0aa88",4)}
    ${path("M501 183q-22 111-2 198t-18 188m263-386q-26 112 2 172t19 204","none","#39312d",8)}
    ${c.witness?path("M447 491q25 6 49 20t19 34l-54 4-28-13Z","#583a32")+path("M439 496l33 16m8 26 15 8","none","#a17564",2):""}
    <g opacity=".38">${grain}</g>
  </g>
  ${path("M471 198h337v13H471Zm-67 113h18v23h-18Zm462 110h18v21h-18Zm-49 143h44v12h-44Z","url(#wl-iron)","#392d24",2)}
  ${seam(s,e,face,c.witness)}
  ${hardware(c.witness?"turn-witness":"turn-hoop",625,589,"#ceaa79","M-12 3q-9-17 12-15q16 1 11 11m0 0-9-5m9 5 7-4")}
  ${c.witness||s.filed?"":hardware("slacken",499,588,"#c2ab89","M13 1h-23m-3-2 8-7m-8 7 8 7")+hardware("tension",754,588,"#e0bc88","M-13 8l8-16m2 16L5-8m2 16 7-16")}
  ${knotmark}
  ${knotmark?path("M864 362q26-3 50-7l27-9-19 35-53 17Z","url(#wl-linen)","#3a2a25",2):""}
  <g id="hotspots">${c.hit}</g></svg>`;
 }
 return {scene,names};
})(WitnessLining);
