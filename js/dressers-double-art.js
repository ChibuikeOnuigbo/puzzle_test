/* Original stage art. Cam lobes, bearing, roller and paper use the engine's sampled phase. */
"use strict";
const DressersDoubleArt=(D=>{
 const floor=520,spans={
   out:{x:125,y:204,width:142,height:316},
   shoe:{x:300,y:243,width:136,height:277},
   sort:{x:1015,y:224,width:142,height:296},
   back:{x:125,y:211,width:143,height:309},
   siding:{x:1011,y:214,width:142,height:306},
 };
 const P=id=>"url(#dd-"+id+")",num=n=>+(Number(n).toFixed(3));
 const rect=(x,y,w,h,f,s="none",t=1,a="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${f}" stroke="${s}" stroke-width="${t}" ${a}/>`;
 const path=(d,f,s="none",w=1,a="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${a}/>`;
 const ell=(x,y,rx,ry,f,s="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const grad=(id,stops)=>`<linearGradient id="dd-${id}" x2=".22" y2="1">${stops.map(([p,c])=>`<stop offset="${p}" stop-color="${c}"/>`).join("")}</linearGradient>`;
 const marks=["M-5-7h9v14h-9Z","M0-8l7 14h-14Z","M-7 0h14M0-7v14","M-7-4h14m-14 8h14","M0-8l7 8-7 8-7-8Z","M-6 5a7 7 0 0 1 12 0"];
 const mark=(n,x,y,color="#e2bd80",s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">`+path(marks[n],"none",color,1.5)+"</g>";
 const markNames=["square","triangle","cross","double line","diamond","arch"];
 const colors=["#bba16e","#9f6e56","#858f76","#aa8663","#9c746c","#889d92"];
 const cuff=(face,cx,cy,s=1)=>`<g transform="translate(${cx} ${cy}) scale(${s})">`+
   path(face?"M-15-10H8V-19H17V13H-15Z":"M15-10H-8V-19H-17V13H15Z",P("iron"),"#302a25",2)+
   ell(face?9:-9,1,3.4,3.3,"#b39a6c","#3a3025",1.5)+"</g>";
 const defs=q=>`<defs>
   ${grad("wall",[[0,"#343735"],[.64,"#574839"],[1,"#332e2a"]])}
   ${grad("floor",[[0,"#4c4035"],[1,"#262522"]])}
   ${grad("oak",[[0,"#806246"],[.40,"#594235"],[1,"#302924"]])}
   ${grad("iron",[[0,"#9b9781"],[.28,"#615c51"],[.62,"#474742"],[1,"#2c2c27"]])}
   ${grad("brass",[[0,"#70543b"],[.35,"#a48457"],[.61,"#69513b"],[1,"#4b3729"]])}
   ${grad("wax",[[0,"#e8d0a6"],[.64,"#bc9b77"],[1,"#846b52"]])}
   ${grad("skin",[[0,"#a99d86"],[.39,"#b3a187"],[1,"#66574c"]])}
   <radialGradient id="dd-lamp"><stop stop-color="#e5b981" stop-opacity=".39"/><stop offset=".63" stop-color="#ce9e65" stop-opacity=".12"/><stop offset="1" stop-color="#b38555" stop-opacity="0"/></radialGradient>
   <radialGradient id="dd-shadow"><stop stop-color="#1a1715" stop-opacity=".91"/><stop offset="1" stop-color="#141514" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":`<pattern id="dd-grain" width="${q==="high"?366:262}" height="${q==="high"?229:164}" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="${q==="high"?366:262}" height="${q==="high"?229:164}"/></pattern>
   <pattern id="dd-timber" width="409" height="97" patternUnits="userSpaceOnUse"><image href="art/shut-wind/pine-grain-${q}.webp" width="409" height="97"/></pattern>
   <pattern id="dd-scrape" width="111" height="111" patternUnits="userSpaceOnUse"><image href="art/shut-wind/metal_plate_02-${q}.webp" width="111" height="111"/></pattern>`}
 </defs>`;
 const portal=(id,b,target,passive)=>`<g data-wall-frame="${b.x-11},${b.y-11},${b.width+22},${b.height+11}">`+
   RoomArt.threshold("dd-"+id,b,{arch:false,leaf:false,stone:"#6c5e4e",...(passive?{}:{receiving:target})})+"</g>";
 const doorSpot=(hs,id,b,label)=>RoomArt.doorHit(hs,"dd-"+id,b,label);
 function wall(q,room){
   const lampX=room===D.hub?697:718;
   let a=rect(0,0,1280,720,"#262624")+path("M0 0l85 82h1110l85-82Z","#2b2b27")+
     path("M0 1l85 81v438L0 715Zm1280 0-85 81v438l85 195Z","#2b2d29","#282a25",3)+
     rect(85,82,1110,438,P("wall"));
   if(q!=="low")a+=rect(85,82,1110,438,P("grain"),"none",1,'opacity=".57" style="mix-blend-mode:soft-light" data-dresser-grain');
   for(let i=0;i<5;i++)a+=path(`M87 ${121+i*72}H1193m-1046 1h1045`,"none",i%2?"#353029":"#77715f",1.2,'opacity=".29"');
   a+=path("M89 500h1102v20H89Z","#373028","#2c2925",3)+
     path("M85 520h1110l85 200H0Z",P("floor"),"#292824",3)+
     path("M72 548h1137M52 596h1177M21 661h1237M280 520 160 720m318-200-35 200m339-200 54 200m165-200 133 200","none","#2e2a25",3.1)+
     path("M127 128h884q55 0 56 42v14m-912-57v-15m788 16v-15","none","#40362c",7)+
     path("M128 127h880q55 0 57 42","none","#907c60",1.1,'opacity=".73"');
   if(q==="high")a+=Array.from({length:67},(_,i)=>path(`M${90+i*175%1095} ${149+i*67%333}l${1+i%3} ${6+i%12} ${4-i%8} ${4+i%4}`,"none",i%4?"#302822":"#b19673",.8,'opacity=".43"')).join("");
   a+=ell(lampX,388,470,291,P("lamp"))+FixtureLight.hang("dd-ceiling",lampX,81,{wide:.89,roof:28,enamel:"#595844"});
   return a;
 }
 function table(q){
   const top="M471 478h467l47 42H423Z",face="M423 520h562v37H423Z";
   let a=ell(704,625,319,40,P("shadow"))+
     path("M451 548h36l-14 95h-28Zm490 1h34l14 94h-29Z",P("oak"),"#2e2520",3)+
     path("M455 603h518v12H455Z","#47352b","#2e2822",2)+path(top,P("oak"),"#382a22",3)+path(face,P("oak"),"#34271f",3);
   if(q!=="low")a+=path(top,P("timber"),"none",1,'opacity=".65" style="mix-blend-mode:soft-light"')+path(face,P("timber"),"none",1,'opacity=".54" style="mix-blend-mode:soft-light"');
   a+=path("M438 515h533M432 526h543m-519 18h489","none","#aa815b",1.1,'opacity=".64"')+
     [454,563,846,963].map(x=>ell(x,535,3.5,3.2,"#645749","#363029",.8)).join("");
   return a;
 }
 function doll(hinge,hinge2,phase,q){
   const x=702,nod=Math.sin(phase*Math.PI/3)*4.4;
   const left=252-hinge*1.4,right=240+(10-hinge2)*1.6;
   const arm=(bx,by,ex,ey,hx,hy)=>{
     const vec=`M${bx} ${by}L${ex} ${ey} ${hx} ${hy}`;
     return path(vec,"none","#332821",18)+path(vec,"none",P("iron"),11)+
       ell(ex,ey,8,8,P("brass"),"#382c27",2)+ell(ex,ey,2.4,2.4,"#bb9665")+
       path(`M${hx-8} ${hy-2}l18-4 10 8-3 6-29 3Z`,P("skin"),"#48392b",2.2);
   };
   let a=path("M697 155h10v127h-10Z",P("iron"),"#342923",2)+
     path("M676 192l-31 44h116l-32-44Z","#433733","#332a25",3)+
     path("M658 216q44-29 87 1l-3 52h-81Z",P("oak"),"#3b2d25",3)+
     arm(x-36,230,625,left,587,left-3)+arm(x+36,232,782,right,819,right-2);
   const mask="M674 164q-2-13 11-19 20-8 34 3 11 9 11 27l-6 18-12 10h-17l-14-12Z";
   a+=`<g data-dresser-head transform="rotate(${num(nod)} 702 198)">`+
     path("M677 166q-9-19 4-26 23-11 43-2l10 15-3 24-7-18-19-11-15 8-8 18Z",P("oak"),"#4c3c31",2)+
     path(mask,P("skin"),"#46362b",2.6)+
     (q==="low"?path("M683 169l10 1m16 1 12 1m-16-10-4 16 6 1m-16 11q10-2 17 0","none","#675344",1.5):
       `<defs><clipPath id="dd-wax-face"><path d="${mask}"/></clipPath></defs>
        <image data-dresser-mask href="art/dressers-double/wax-mask-${q}.webp" x="673" y="141" width="58" height="65"
          preserveAspectRatio="none" clip-path="url(#dd-wax-face)" opacity=".86"/>`)+
     path("M676 184l8 2 5 7 15 9 16-6 6-9m-46-29q11-8 19-9","none","#614839",1.1,'opacity=".74"')+
     path("M689 200q12 7 26 0l-1 8q-10 6-24 0Z",P("brass"),"#4c3e33",1.4)+
     (q==="high"?path("M686 149l6 8-3 8m28 15-7 4 3 8M679 174l7 8-2 5","none","#744235",1.05,'opacity=".77"'):"")+"</g>";
   return a;
 }
 function cam(x,y,profile,phase,shift,flip,kind,q,fold=1){
   const r0=49,step=13,t=D.height(profile,phase,shift,flip);
   const baseAngle=D.angle(phase,shift,flip)*180/Math.PI,pts=[];
   for(let i=0;i<72;i++){
     const k=i/12,r=r0+step*D.profileAt(profile,k,flip),a=k*Math.PI/3-Math.PI/2;
     pts.push([num(Math.cos(a)*r),num(Math.sin(a)*r)].join(" "));
   }
   const tip=num(-r0-step*t);
   let s=ell(0,0,87,87,"#302824","#795f46",3.4)+ell(0,0,82,82,"#3d332c","#48382d",1.2)+
     `<g transform="scale(${num(fold)} 1) rotate(${num(baseAngle)})" data-dresser-disc="${kind}" data-turn-angle="${num(baseAngle)}">`+
     path("M"+pts.join("L")+"Z",P("brass"),"#3f2c22",3.2);
   if(q!=="low")s+=path("M"+pts.join("L")+"Z",P("scrape"),"none",1,'opacity=".49" style="mix-blend-mode:soft-light"');
   s+=ell(0,0,40,40,P("iron"),"#362a21",2.2)+ell(0,0,28,28,"#514236","#a5835a",1.6);
   for(let i=0;i<D.N;i++){
     const a=i*Math.PI/3-Math.PI/2;
     s+=ell(num(Math.cos(a)*33),num(Math.sin(a)*33),2.1,2.1,i===0?"#ceb080":"#39332b");
   }
   s+=ell(0,0,10,10,"#463a31","#b09263",1.9)+
     path("M-6-3h12v6H-6Z","#a6875d","#45372c",1)+"</g>"+
     path("M-13-126h26v25h-26Z",P("iron"),"#3c322b",3)+
     path(`M-4-125h8v${125+tip-8}h-8Z`,P("brass"),"#382f26",1.4)+
     ell(0,tip-7,8.6,7.6,P("iron"),"#382f27",1.7)+ell(0,tip-7,2.2,2.2,"#c7b289");
   return `<g transform="translate(${x} ${y})" data-dresser-cam="${kind}" data-follower="${num(t)}">`+s+"</g>";
 }
 function rack(cx,y,profile,shift,flip,positive){
   let a=`<g data-dresser-rack="${positive?"upper":"lower"}">`+rect(cx-110,y-5,220,44,P("iron"),"#392e26",2.7);
   for(let i=0;i<D.N;i++){
     const x=cx+(i-2.5)*34,v=D.height(profile,i,shift,flip);
     a+=mark(i,x,y+8,colors[i],.79)+rect(x-7,y+22,14,12,"#2d2a23","#625643",.7)+
       rect(x-5,y+29-v*4,10,3+v*4,positive?"#b49968":"#a89d83","none",1,`data-dresser-index="${i}" data-rack-height="${num(v)}"`);
   }
   return a+"</g>";
 }
 function rig(s,e,q,phase=0,progress=0,passive=false,fold=1,rotationResult=""){
   const u=D.height(D.upper,phase,s.high),d=D.height(D.lower,phase,s.low,s.reverse);
   const body="M456 271q245-82 478 0v208H456Z";
   let a=path(body,P("oak"),"#342820",4.5)+
     (q==="low"?"":path(body,P("timber"),"none",1,'opacity=".65" style="mix-blend-mode:soft-light"'))+
     path("M475 280q220-66 440 0v167H475Z","#40362b","#806148",2.1)+
     path("M487 423h415v14H487Z",P("iron"),"#332a23",2)+
     path("M499 301h414v11H499Z",P("iron"),"#392e23",2)+
     path("M577 295v-24q0-10 14-10h63m159 34v-18q0-8-19-8h-53","none","#83654a",4)+
     path(`M654 ${271-u*4}h35v11h-35Zm86 ${286+(2-d)*4}h42v10h-42Z`,P("brass"),"#3d2e26",2)+
     path("M664 257l8-7 8 7m74 49 8 7 8-7","none","#b59167",1.2,'opacity=".81"')+
     doll(u*6,d*5,phase,q)+
     cam(575,382,D.upper,phase,s.high,false,"upper",q)+cam(812,382,D.lower,phase,s.low,s.reverse,"lower",q,fold);
   if(!passive)a+=rack(575,457,D.upper,s.high,false,true)+rack(812,457,D.lower,s.low,s.reverse,false);
   a+=`<g id="v_dd-reverse">`+path("M911 343h55v85h-55Z",P("oak"),"#392c25",3)+
     `<g transform="translate(937 0) scale(${num(fold)} 1) translate(-937 0)">`+cuff(s.reverse,937,378,.95)+"</g>"+
     path("M916 408h40","none","#a0815c",1.6)+"</g>";
   a+=`<g id="v_dd-feed" transform="rotate(${num(progress?Math.sin(progress*Math.PI*2)*26:0)} 691 524)">`+
     ell(691,524,21,17,P("iron"),"#322820",3)+path("M693 522l33 0 11 22-14 8-9-18h-23Z",P("brass"),"#3b2d23",2.2)+ell(732,548,10,8,P("oak"),"#38291f",2)+"</g>";
   a+=path("M768 508h145l43 33-158 7Z",P("iron"),"#362d25",3)+path("M795 515h112l27 20-127 5Z","#2c2b25","#5b4b39",1.8);
   if(progress>0&&progress<1){
     const edge=rotationResult==="crease-loft"?.42:rotationResult==="intact"?1:.77;
     const travel=progress<.68?Math.min(edge,progress/.68*edge):Math.min(1,edge+(1-edge)*(progress-.68)/.32);
     const x=num(538+312*travel),y=num(progress>.74?311+(progress-.74)*820:294+Math.sin(Math.PI*travel)*22);
     a+=`<g data-dresser-paper-flight transform="translate(${x} ${y})">`+
       path("M-17-5l36 2 13 14-46 4Z",P("wax"),"#4b392b",1.6)+"</g>";
   }
   if(!passive&&s.tray!=="empty"&&!s.filed&&!(progress>0&&progress<1)){
     const folded=s.tray!=="intact";
     a+=`<g id="v_dd-${folded?"clear":"take"}" data-dresser-tray="${s.tray}">`+
       path(folded?"M801 517l37 1 17-9 28 7-6 17-45 6-19-10Z":"M808 515h78l29 15-84 10-22-10Z",P("wax"),"#5a4735",1.7)+
       path(folded?"M825 522l14 7 19-14m12 3-10 10":"M829 520h52m-47 5h49m-47 6 47-3", "none",folded?"#805041":"#6b5b46",1.2)+"</g>";
   }
   if(!passive&&s.filed)a+=path("M786 550h127l13 12-132 5Z","#493f33","#6f604d",2);
   return a;
 }
 function storage(room,q,siding=false){
   if(room===D.hub)return "";
   const upper=room===D.upperRoom,x=upper?1056:siding?335:1081,shadowY=607;
   let a=ell(x,shadowY,116,27,P("shadow"))+
      path(`M${x-53} 449h102l15 20v99l-22 19H${x-60}l-14-28v-91Z`,P("oak"),"#392c25",3)+
      path(`M${x-69} 468l17 10h101l16-10m-112 15v80m88-79v76m-96-36h96`,"none","#443329",2.5)+
      path(`M${x-54} 443q47-9 90-1l21 11-12 21-22-3-4 13-26-12-12 9-63-15Z`,upper?"#65584b":"#635d57","#42372e",2)+
      path(`M${x-44} 444q25 10 60 3m-49 4 15 12m15-9-9 16m-32-15-4 12`,"none","#a09177",1.4,'opacity=".62"');
   if(q!=="low")a+=path(`M${x-51} 488h94v67h-94Z`,P("timber"),"none",1,'opacity=".43" style="mix-blend-mode:soft-light"');
   if(q==="high")a+=path(`M${x-43} 481l3 5-5 9m52-40 6 6-3 13m-64 8 11-2m60-9 8 12-1 9`,"none","#b79d79",.8,'opacity=".63"');
   return a;
 }
 function clue(room,e,passive){
   const upper=room===D.upperRoom,station=upper?e.upperAt:e.lowerAt;
   const title=upper?"The upper shoe has to lift at the gouged "+markNames[station]+".":"Follow the old carbon under the low "+markNames[station]+" catch. Its riveted tab belongs "+(e.back?"on the right.":"on the left.");
   let a=ell(692,616,329,42,P("shadow"))+path("M415 232h540v299H415Z",P("oak"),"#392c23",4)+
     path("M431 246h507v268H431Z",P("iron"),"#4a392c",3)+
     path("M451 412h469v91H451Z","#332e27","#857253",3);
   for(let i=0;i<6;i++){
     const x=488+i*76,selected=i===station&&!passive;
     a+=rect(x-24,436,48,47,selected?"#665542":"#3c382d","#9d815e",selected?2.8:1.3)+
       (passive?"":mark(i,x,458,colors[i],1.07))+
       (selected?path(`M${x-30} 429l9-5 8 4 26-4 15 7m-45 57 14 4 22-5`,"none","#d3ae7a",2.1):"");
   }
   if(upper){
     a+=path("M475 285h428v53H475Z",P("iron"),"#392c24",3)+path("M467 351h444v12H467Z",P("brass"),"#3e3326",3)+
     path("M514 366q122 8 166-12t142 4l49 15-345 20Z",P("wax"),"#5f4933",2)+
     path("M572 377q79 6 116-7m108-6 41 4","none","#895f4d",2);
     if(!passive){
       const x=488+station*76;
       a+=path(`M${x-26} 307h52v23h-52Z`,P("brass"),"#382c21",3)+
         path(`M${x-5} 302v-25h10v25m-20 54 15-12 15 12`,"none","#d7bb87",2.6)+
         path(`M${x} 369v43`,"none","#af9162",1.6,'stroke-dasharray="2 5"');
     }
   }else{
     a+=path("M491 341h409v25H491Z",P("iron"),"#362a22",3)+
       path("M470 382q89-3 151-39l68 7 51 28h147l26 13-165 11-69-37-122 40Z",P("wax"),"#68513b",2)+
       path("M482 389q107-13 151-38m115 34 114-1","none","#a07853",1.8);
     if(!passive){
       const x=488+station*76;
       a+=path(`M${x-31} 397h64v17h-64Z`,P("brass"),"#3f3024",3)+
          cuff(e.back,x,333,1.55)+
          path(`M${x} 364v31`,"none","#b29468",1.5,'stroke-dasharray="3 5"')+
          path(`M${x-13} 380l13 10 13-10`,"none","#d6b98a",2.4);
     }
   }
   a+=path("M438 517h491l34 14H412Z",P("oak"),"#3c2e24",3)+path("M449 533h27v58h-22Zm448 0h26l-3 58h-22Z",P("oak"),"#3b2e24",3);
   return `<g id="v_dd-trace" ${passive?"":`data-dresser-trace="${upper?"upper":"lower"}" data-index="${station}" ${upper?"":`data-tab-edge="${e.back?"right":"left"}"`} role="img" aria-label="${title}"`}>${a}</g>`;
 }
 const previewDial=(host,s,e,q,dial,shift)=>{if(host?.isConnected)host.innerHTML=rig({...s,[dial]:shift},e,q);};
 function scene(room,s,e,hs,q,passive=false){
   const middle=room===D.hub, doors=[];
   if(middle)doors.push(["out",spans.out,D.home,"Return to the Unheard Floor"],["shoe",spans.shoe,D.upperRoom,"Walk to the pressure-shoe chamber"],["sort",spans.sort,D.lowerRoom,"Walk to the sorting niche"]);
   else doors.push(["back",spans.back,D.hub,"Return to the dresser’s bench"]);
   const siding=room===D.lowerRoom&&!passive&&GlassSidingRoom.available();
   let hits="";
   if(!passive){
     for(const [id,b,_,label] of doors)hits+=doorSpot(hs,id,b,label);
     if(siding)hits+=RoomArt.doorHit(hs,"gs-entry",spans.siding,"Walk through the open side door into the glass passage");
     if(middle&&!s.filed){
       if(s.tray==="empty"){
         hits+=hs("dd-high",494,312,157,125,"Index the upper cam. Raised trace at "+markNames[D.rem(D.upper.indexOf(2)+s.high)],"v_dd-rig")+
           hs("dd-low",735,311,160,126,"Index the lower cam. Lowest trace at "+markNames[D.rem(s.reverse?-D.lower.indexOf(0)-s.low:D.lower.indexOf(0)+s.low)],"v_dd-rig")+
           hs("dd-reverse",911,343,57,86,"Flip the lower plate. Rivet is on the "+(s.reverse?"right":"left"),"v_dd-reverse")+
           hs("dd-feed",666,506,82,61,"Turn the paper feed crank","v_dd-feed");
       }else hits+=hs("dd-"+(s.tray==="intact"?"take":"clear"),787,502,158,55,
         s.tray==="intact"?"Take Nell’s original dress list":"Pull the crumpled carbon out of the return tray","v_dd-"+(s.tray==="intact"?"take":"clear"));
     }else if(!middle)hits+=hs("dd-trace",429,280,494,217,"Look along the "+(room===D.upperRoom?"gouged "+markNames[e.upperAt]+" shoe guide":"low "+markNames[e.lowerAt]+" catch, rivet "+(e.back?"right":"left")),"v_dd-trace");
   }
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-dresser-room="${room}" data-door-wall="85,82,1195,${floor}">
    ${defs(q)}<g id="layer-back">${wall(q,room)}</g><g id="layer-mid">
    ${doors.map(([id,b,target])=>portal(id,b,target,passive)).join("")}
    ${siding?`<g data-wall-frame="1000,203,164,317">${RoomArt.threshold("gs-entry",spans.siding,{leaf:false,arch:false,stone:"#716252",receiving:"glasssiding"})}</g>`:""}
    ${middle?`<g id="v_dd-table">${table(q)}</g><g id="v_dd-rig">${rig(s,e,q,0,0,passive)}</g>`:clue(room,e,passive)+storage(room,q,siding)}</g>
    <g id="layer-front"></g><g id="hotspots">${hits}</g></svg>`;
 }
 const resolved=result=>D.failed.includes(result)||result==="intact"?result:"";
 function animate(host,s,e,q,result,active,adjust){
   if(!host||q==="low"||Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches)return false;
   const start=performance.now(),duration=result==="high"||result==="low"||result==="reverse"?220:1090;
   const isCycle=duration>300;
   let last=-Infinity;
   const paint=now=>{
     if(!host.isConnected||!active())return;
     const f=Math.min(1,(now-start)/duration),z=f*f*(3-2*f);
     if(f<1&&now-last<31){requestAnimationFrame(paint);return;}
     last=now;let current=s;
     if(!isCycle&&result!=="reverse"&&adjust)current={...s,[result]:adjust.from+(adjust.to-adjust.from)*z};
     if(!isCycle&&result==="reverse"&&f<.5)current={...s,reverse:!s.reverse};
     host.innerHTML=rig(current,e,q,isCycle?z*D.N:0,isCycle?z:0,false,
       result==="reverse"?Math.max(.05,Math.abs(Math.cos(f*Math.PI))):1,resolved(result));
     if(f<1)requestAnimationFrame(paint);else host.innerHTML=rig(s,e,q);
   };
   requestAnimationFrame(paint);return true;
 }
 return {scene,animate,previewDial};
})(DressersDouble);
