/* The screen and footsteps are fixed in the same room. Shadows use actual rays. */
"use strict";
const BorrowedOutlineArt=(B=>{
 const n=x=>+x.toFixed(2),p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const rect=(x,y,w,h,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const e=(x,y,rx,ry,f)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}"/>`;
 const left=[136,234,135,296],right=[1011,221,143,309],wall=[102,64,1180,530],frame=[293,117,694,371];
 const screen=t=>[640+124*t.x,482-129*t.y];
 const floor=q=>[640+q.x*(155+(B.zScreen-q.z)*31),530+(B.zScreen-q.z)*48];
 const tex=(q)=>q!=="low";
 function door(id,to,box,passive){
  const [x,y,w,h]=box,cut="outline-hole-"+id;
  return `<g id="v_${id}" data-wall-frame="${box}"><defs><clipPath id="${cut}">${rect(x+13,y+11,w-26,h-11,"#fff")}</clipPath></defs>
    ${rect(x,y,w,h,"#4d493e","#262228",5)}
    ${rect(x+8,y+6,w-16,h-6,"#3a3532","#8d795a",2)}
    ${rect(x+13,y+11,w-26,h-11,"#222124")}
    ${passive?"":DoorwayView.slot(to,{x:x+13,y:y+11,width:w-26,height:h-11},{cut})}
    ${p(`M${x+11} ${y+h-2}h${w-22}`,"none","#ae8f64",1.8)}</g>`;
 }
 function shell(room,q,middle,hot){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-outline-room="${room}" data-door-wall="${wall}">
  <defs>
   <linearGradient id="ol-plaster" x2="20%" y2="100%"><stop stop-color="#59574e"/><stop offset=".69" stop-color="#383932"/><stop offset="1" stop-color="#2b2d2b"/></linearGradient>
   <linearGradient id="ol-tile" x2="20%" y2="100%"><stop stop-color="#514438"/><stop offset="1" stop-color="#262628"/></linearGradient>
   <linearGradient id="ol-muslin" x2="28%" y2="100%"><stop stop-color="#baac8b"/><stop offset=".53" stop-color="#9c8c6e"/><stop offset="1" stop-color="#685b4c"/></linearGradient>
   <linearGradient id="ol-brass" x2="30%" y2="100%"><stop stop-color="#b19c70"/><stop offset=".59" stop-color="#886a4b"/><stop offset="1" stop-color="#5b4536"/></linearGradient>
   <linearGradient id="ol-lens" x1="7%" y1="0%" x2="83%" y2="100%"><stop stop-color="#c4ab78"/><stop offset=".42" stop-color="#90815d"/><stop offset="1" stop-color="#625743"/></linearGradient>
   <filter id="ol-penumbra" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".65"/></filter>
   <radialGradient id="ol-glow"><stop stop-color="#f0cc8c" stop-opacity=".43"/><stop offset="1" stop-color="#f0cc8c" stop-opacity="0"/></radialGradient>
   <radialGradient id="ol-warm"><stop stop-color="#f3ce88" stop-opacity=".46"/><stop offset=".63" stop-color="#dfb46b" stop-opacity=".22"/><stop offset="1" stop-color="#dfb46b" stop-opacity="0"/></radialGradient>
   <radialGradient id="ol-cool"><stop stop-color="#d6d0b6" stop-opacity=".47"/><stop offset=".61" stop-color="#a2aeac" stop-opacity=".20"/><stop offset="1" stop-color="#a2aeac" stop-opacity="0"/></radialGradient>
   <radialGradient id="ol-bench-contact"><stop stop-color="#151617" stop-opacity=".68"/><stop offset="1" stop-color="#171719" stop-opacity="0"/></radialGradient>
   <linearGradient id="ol-timber" x2="38%" y2="100%"><stop stop-color="#927557"/><stop offset=".57" stop-color="#634834"/><stop offset="1" stop-color="#382a29"/></linearGradient>
   <linearGradient id="ol-stencil-paper" x2="36%" y2="100%"><stop stop-color="#c6ac7d"/><stop offset=".60" stop-color="#b29a72"/><stop offset="1" stop-color="#8d7758"/></linearGradient>
   <clipPath id="ol-bench-cut"><path d="M378 392h484l74 45H317Z"/></clipPath>
   <clipPath id="ol-panel-cut">${rect(frame[0],frame[1],frame[2],frame[3],"#fff")}</clipPath>
   <clipPath id="ol-floor-cut">${p("M102 530h1078l100 190H0Z","#fff")}</clipPath>
  </defs><g id="layer-back">
   ${rect(0,0,1280,720,"#252726")}
   ${p("M102 64h1078v466H102Z","url(#ol-plaster)")}
   ${tex(q)?'<image href="assets/textures/basement-security/paint.webp" x="102" y="64" width="1078" height="466" preserveAspectRatio="none" opacity=".31" style="mix-blend-mode:overlay"/>':""}
   ${p("M102 530h1078l100 190H0Z","url(#ol-tile)")}
   ${tex(q)?'<image href="assets/textures/basement-security/concrete.webp" x="0" y="530" width="1280" height="190" preserveAspectRatio="none" opacity=".24" clip-path="url(#ol-floor-cut)"/>':""}
   ${p("M102 527h1078M75 580h1130M37 653h1206M355 530l-96 190m242-190-25 190m303-190 25 190m123-190 96 190","none","#302824",2)}
   ${p("M102 517h1078","none","#66604d",5)}
   ${p("M280 84q188-11 337 2t324 4m-662 10 327-3 347 8","none","#716857",1.6)}
  </g><g id="layer-mid">${middle}</g><g id="layer-front"></g><g id="hotspots">${hot}</g></svg>`;
 }
 function projection(pose,i,q){
   const a=B.shade(pose.slot,pose.low,i),[x,y]=screen(a.head),[hx,hy]=screen(a.hand),part=i===0?"#2b2928":"#26272d";
   const shape=a.body.map(v=>screen(v).map(n).join(" ")).join("L");
   const h=Math.max(9,13*a.head.t*.72),w=h*.79;
   const a0=screen(a.body[0]),a1=screen(a.body.at(-1));
   const neck=`M${n(x-w*.48)} ${n(y+h*.51)}h${n(w*.96)}L${a1.map(n).join(" ")} ${a0.map(n).join(" ")}Z`;
   return `<g data-outline-projection="${i}" data-outline-head="${n(x)},${n(y)}" data-outline-hand="${n(hx)},${n(hy)}" opacity=".78"${tex(q)?' filter="url(#ol-penumbra)"':""}>${e(x,y,w,h,part)}
    ${p(neck,part)}${p("M"+shape+"Z",part)}
    ${e(hx,hy,6.1*a.hand.t*.65,5.3*a.hand.t*.65,part)}</g>`;
 }
 function mark(t,hand){
  const [x,y]=screen(t);
  const m=hand?"M-9 0v8h8m10-8v8H1":"M-9-2v-8h8m10 8v-8H1";
  return `<g transform="translate(${n(x)} ${n(y)})" data-outline-seam="${hand?"wrist":"head"}" data-outline-center="${n(x)},${n(y)}">${e(0,0,1.3,1.35,"#cbbfa3")}
   ${p(m,"none","#c4b08c",2.3)}${p("M-3 0h6","none","#81664b",1)}</g>`;
 }
 function lamp(i,alive,q){
  const x=i===0?164:1119,y=621,shade=alive?"#94835a":"#493e34";
  return `<g id="v-ol-lamp-${i}" data-outline-lamp="${i}">${e(x,y+26,33,7,"#211b1c")}
   ${p(`M${x-18} ${y+22}h36l6 5h-48Z`,"#5f5241","#292425",2)}
   ${p(`M${x} ${y+21}v-62`,"none","#292424",12)}
   ${rect(x-31,y-73,58,40,"#3a332f","#7a674d",3)}
   ${alive?e(x+(i===0?16:-16),y-54,54,27,"url(#ol-glow)"):""}
   ${rect(x-20,y-67,40,29,alive&&tex(q)?"url(#ol-lens)":shade,"#b19766",1.4)}
   ${tex(q)?p(`M${x-16} ${y-64}h31m-31 3h19`,"none",alive?"#e0bf88":"#695d4c",.8):""}
   ${rect(x+(i===0?21:-27),y-63,8,17,alive?"#eaab64":"#4d3f39","#43342d",1.2)}
   ${p(`M${x-13} ${y-76}q10-12 25 0m-33 47h38`,"none","#927c54",3)}</g>`;
 }
 function panel(ed,s,q,passive){
  const [x,y,w,h]=frame;
  let art=rect(x-18,y-15,w+36,h+35,"#4e4034","#292323",6)+
   rect(x-7,y-5,w+14,h+14,"#5d5142","#9a825e",1.9)+
   rect(x,y,w,h,"url(#ol-muslin)","#53473e",2.2);
  if(tex(q))art+=`<image href="assets/art/empty-cot/linen-${q}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" opacity=".16" style="mix-blend-mode:multiply" clip-path="url(#ol-panel-cut)"/>`;
  art+='<g clip-path="url(#ol-panel-cut)">'+
   ((s.mask&1)?e(515,338,308,183,"url(#ol-warm)"):"")+
   ((s.mask&2)?e(769,337,301,196,"url(#ol-cool)"):"")+'</g>';
  art+='<g clip-path="url(#ol-panel-cut)">'+(!passive?[0,1].filter(i=>s.mask&(1<<i)).map(i=>projection(s,i,q)).join(""):"")+
   mark(ed.head,false)+mark(ed.hand,true)+'</g>';
  art+=p("M297 120q87 9 104 0 32 6 115 1m196 2 115 0m-260 361 185-7 109 5","none","#c3aa79",1.4);
  art+=`<g id="v-ol-shutter">${rect(985,412,19,55,"url(#ol-brass)","#392e28",2.4)}
   ${p("M989 439h15l-3 9h-15Z","#bc9a68","#503928",2)}${e(996,422,2.4,2.1,"#4d3b2d")}</g>`;
  if(s.open&&!s.filed)art+=`<g id="v-ol-ticket">${rect(541,450,193,32,"#4a3d35","#252326",3)}
   ${p("M576 452l109-4 10 22-108 6Z","#c2aa86","#5b4435",1.9)}
   ${p("M585 457l73-3m-67 11 55-4","none","#6c4d45",1.3)}</g>`;
  return art;
 }
 function groundShadows(s){
   const q=B.slabs[s.slot];
   let out="";
   for(const [i,source] of B.lamps.entries()){
    if(!(s.mask&(1<<i)))continue;
    for(const off of [-.092,.099]){
     const near={x:q.x+off,z:q.z}, hip=s.low?.57:.79;
     const ray=source.y/(source.y-hip);
     const at=Math.min(ray,(B.zScreen-source.z)/(near.z-source.z));
     const far={x:source.x+(near.x-source.x)*at,z:source.z+(near.z-source.z)*at};
     const poly=[{x:near.x-.044,z:near.z},{x:near.x+.044,z:near.z},
       {x:far.x+.051*at,z:far.z},{x:far.x-.051*at,z:far.z}].map(floor).map(v=>v.map(n).join(" ")).join("L");
     out+=p("M"+poly+"Z",i?"#292532":"#211f24").replace("/>",' opacity=".47"/>');
    }
   }
   return '<g data-outline-floor-shadow clip-path="url(#ol-floor-cut)" pointer-events="none">'+out+'</g>';
 }
 function scene(ed,s,hs,q,passive=false){
   const floorArt=B.slabs.map((q,i)=>{
    const [x,y]=floor(q),active=s.slot===i;
    return `<g id="v-ol-slab-${i}" data-outline-slab="${i}">${p(`M${n(x-57)} ${n(y-16)}h114l16 33H${n(x-73)}Z`,i%2?"#5f4c40":"#675748","#8a7559",1.4)}
     ${p(`M${n(x-43)} ${n(y-7)}h78l11 13`,"none","#776350",1.25)}
     ${active?e(x,y+2,16,7,"#39352e")+p(`M${n(x-10)} ${n(y+3)}l8-11m9 13 5-12`,"none","#b6a483",2.2):""}</g>`;
   }).join("");
   let hot="";
   if(!passive){
    hot=hs("ol-out",...left,"Return to the linen theatre","v_ol-out")+hs("ol-bay",...right,"Enter the stencil bay","v_ol-bay")+
      B.slabs.map((s,i)=>{const [x,y]=floor(s);return hs("ol-step-"+i,x-70,y-20,140,40,`Step onto the ${["left","middle","right"][i%3]} ${["near","middle","far"][Math.floor(i/3)]} floor slab`,"v-ol-slab-"+i);}).join("")+
      hs("ol-left",120,534,87,112,"Toggle the left lantern","v-ol-lamp-0")+
      hs("ol-right",1077,534,87,112,"Toggle the right lantern","v-ol-lamp-1")+
      hs("ol-posture",220,572,118,70,s.low?"Stand from the low rail":"Duck below the low rail","v-ol-posture");
    hot+=hs("ol-world",1174,644,55,52,"Walk the lantern dais in 3D","v-ol-world");
    if(!s.open)hot+=hs("ol-shutter",983,398,27,80,"Pull the screen latch","v-ol-shutter");
    if(s.open&&!s.filed)hot+=hs("ol-ticket",537,440,202,52,"Take the paper from the opened tray","v-ol-ticket");
   }
   return shell(B.room,q,door("ol-out",B.home,left,passive)+door("ol-bay",B.wash,right,passive)+panel(ed,s,q,passive)+floorArt+(passive?"":groundShadows(s))+
     `<g id="v-ol-posture">${p("M227 631h12v-38h85v38h9v-48H227Z","#4f3b2d","#302625",2.5)}
     ${p("M225 581l12-8h84l15 9-10 7h-99Z","#896a4b","#382e28",2)}
     ${p("M235 582h85","none","#bd9871",1.5)}</g>`+
     lamp(0,!!(s.mask&1),q)+lamp(1,!!(s.mask&2),q)+
     (passive?"":'<g id="v-ol-world"><rect x="1177" y="647" width="49" height="46" rx="6" fill="#211f1d" stroke="#76634c"/>'+
       '<path d="m1191 664 11-6 11 6v13l-11 6-11-6z m0 0 11 6 11-6m-11 6v13" fill="none" stroke="#dac49b" stroke-width="1.7"/></g>'),hot);
 }
 function wash(ed,hs,q,passive=false){
   const bench=e(627,533,324,25,"url(#ol-bench-contact)")+
    p("M387 429h23l-7 81h-13Zm437 0h22l-1 79h-15Z","#43352d","#282326",2.6)+
    p("M378 392h484l74 45H317Z","url(#ol-timber)","#2d272b",4)+
    (tex(q)?`<image href="art/service-interiors/wood-${q}.webp" x="318" y="392" width="618" height="45" preserveAspectRatio="none" clip-path="url(#ol-bench-cut)" opacity=".52"/>`:"")+
    p("M322 438h605v19H322Z","url(#ol-timber)","#2d2729",3)+
    p("M339 453h24l-8 76h-14ZM890 453h23l-4 76h-17Z","url(#ol-timber)","#302625",3)+
    p("M364 488h526v8H362Z","#504234","#34292a",2)+
    p("M330 438q180 3 284-1t299 1M356 448h32m411-1 109 2m-548-65 83-7m363 10 35 1","none","#a3835c",1.7)+
    [350,900].map(x=>e(x,449,3.2,2.5,"#4c4036")+e(x-.5,448.5,1.5,1,"#a38c6d")).join("")+
    p("M847 411l76-2 12 20h-92Z","#49463d","#39332c",2.4)+
    p("M852 416h52m-43 6 52-3","none","#8c8068",1.4);
   const sketch=`<g data-outline-reading role="img" aria-label="The stencil shows one shadow: its head at the high stitch and its raised wrist at the low stitch. Two lights make doubled edges.">
      ${rect(487,208,320,206,"#55483a","#2d272a",6)}${rect(501,221,292,176,"url(#ol-stencil-paper)","#725b44",2)}
      ${[[511,232],[783,232],[511,387],[783,387]].map(([x,y])=>e(x,y,3,2.4,"#6f5945")).join("")}
      ${p("M607 269q9-20 24-10t3 27l22 12 36-4 25 15-37 9-20 21-17 17h-58l13-75Z","#514439")}
      ${p("M600 271v-11h12m36 12v-12h-13m66 46v14h9m18-16v14h-10","none","#f2d3a2",3)}
      ${p("M530 245l18 11 68 19m-80 75 61-13m148-64-17 26","none","#897252",2.4)}
      ${e(547,245,5,4,"#dbab64")}${e(754,259,4,4,"#dbab64")}
      ${p("M521 378h96m46 0h100","none","#9a8260",1.5)}</g>`;
   return shell(B.wash,q,door("ol-back",B.room,left,passive)+FixtureLight.hang("ol-reading",648,141,{roof:54,wide:.84,enamel:"#555747",spill:[627,392,230]})+bench+sketch,
    passive?"":hs("ol-back",...left,"Return to the lantern dais","v_ol-back"));
 }
 return {scene,wash};
})(BorrowedOutline);
