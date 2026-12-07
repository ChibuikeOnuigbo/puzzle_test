"use strict";
const FalseRookeryArt=(F=>{
 const R=(x,y,w,h,f,s="none",v=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
 const P=(d,f,s="none",v=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${v}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
 const E=(x,y,a,b,f,m="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`;
 const G=(id,v,m="")=>`<g id="v-rk-${id}" ${m}>${v}</g>`;
 const brass="url(#rk-brass)",wood="url(#rk-wood)",iron="url(#rk-iron)",wall=[82,62,1198,532];
 const back=[118,183,154,349],forth=[977,176,163,356];
 const notch=(x,y,flip=false)=>P(`M${x-10} ${y-14}h20l-6 8h-14Z`,"#c1a879","#554633",1.5,flip?`transform="translate(${2*x} 0) scale(-1 1)"`:"");
 const bolt=(x,y)=>E(x,y,3.2,3.2,"#32342a")+P(`M${x-2} ${y+1}l4-2`,"none","#aa9870",.8);
 function door(id,shape,target,passive,open=true){
   const [x,y,w,h]=shape,cut="rk-opening-"+id;
   return G(id,`<clipPath id="${cut}">${R(x+10,y+10,w-20,h-10,"white")}</clipPath>`+
    R(x,y,w,h,"#635b4d","#282924",5)+R(x+7,y+8,w-14,h-8,"#222722","#7e7760",1.7)+
    (open&&!passive?DoorwayView.slot(target,{x:x+10,y:y+10,width:w-20,height:h-10},{cut}):"")+
    (open?"":R(x+13,y+13,w-26,h-13,iron,"#585245",2)+P(`M${x+30} ${y+37}h${w-60}v${h-56}h-${w-60}Z`,"none","#918368",1.8))+
    P(`M${x-2} ${y+h}h${w+4}`,"none","#96836a",2)+bolt(x+5,y+19)+bolt(x+w-5,y+19),`data-wall-frame="${shape}"`);
 }
 function hatch(){
   return G("entry",P("M854 568h100l21 75H833Z","#202925","#6d654e",3)+
     P("M860 575h88l14 64H843Z","#343630","#605e4b",1.8)+
     P("M860 584h88m-93 11h98m-101 13h105m-109 13h111m-114 13h117","none","#918464",2)+
     P("M837 643h135","none","#947f60",2));
 }
 function shell(q,nest=false){
   const lux=nest?706:605;
   return R(0,0,1280,720,"#252d29")+R(82,62,1116,470,"#454a3e","#272d26",3)+
     P("M82 532h1116l82 188H0Z","#3a3a30","#2a2c26",2.5)+
     (q==="low"?"":P("M82 62h1116v470H82ZM82 532h1116l82 188H0Z","url(#rk-stone)","none",1,'opacity=".58" style="mix-blend-mode:soft-light"'))+
     Array.from({length:8},(_,i)=>{
       const y=127+i*50;
       return P(`M85 ${y}h1109`,"none","#303730",1.2)+
         Array.from({length:5},(_,j)=>P(`M${197+j*198+(i%2)*24} ${y}v50`,"none","#343731",1.2)).join("");
     }).join("")+
     P("M82 532h1116M58 585h1159M34 640h1216M344 532l-84 188m268-188-11 188m225-188 21 188m155-188 69 188","none","#2a3129",2.1)+
     FixtureLight.hang("rk-lamp",lux,146,{wide:.97,roof:61,enamel:"#535a45",spill:[lux,392,270]});
 }
 function symbol(note,x,y,scale,ink){
   return `<g data-rk-pulse="${note}" transform="translate(${x} ${y}) scale(${scale})">`+(
     note==="hum"?P("M-13 0q6-10 13 0t13 0","none",ink,2.8):
     note==="tick"?P("M-9 3h7l2-11 3 11h6","none",ink,2.7):
     E(-8,0,1.7,1.7,ink)+E(0,0,1.7,1.7,ink)+E(8,0,1.7,1.7,ink))+"</g>";
 }
 const band=(v,x,y,d=46,ink="#b6ae83",scale=1)=>v.map((n,i)=>symbol(n,x+i*d,y,scale,ink)).join("");
 function bird(x,y,k,facing=1,perched=true,q="high"){
   const wing=perched?"M-14-2q16-12 31-3 13 9 19 17-18-4-28-5l-22 1Z":"M-13-3q11-32 38-34l-11 24 13-14-19 25 19 19L4 13Z";
   return `<g data-rk-bird="" transform="translate(${x} ${y}) scale(${facing*k} ${k})">`+
    P("M-24 0q6-18 16-14 13 1 14 5-3 11 12 14l14 8-4 4-24-5q-15 7-29-2Z","#1c2826","#303f36",1.3)+
    P(wing,"#354037","#17221f",1.5,'data-rk-wing-fixed=""')+
    P("M-11 1q6-32 45-36l-3 10-6 14-23 15 30 13-14 3Z","#3d493d","#242e27",1.5,'data-rk-wing-flight=""')+
    P("M-24-5l-9 2 8 4","none","#85755b",2)+E(-21,-8,1.55,1.2,"#a49a71")+
    (q==="low"?"":P("M-8-6q6-1 13 4m-9-1 16 6m-4 0 17 8","none","#5b6050",1.4))+
    (perched?P("M-8 10l-1 5h-7m18-5v5h6","none","#918262",1.25):"")+"</g>";
 }
 function bench(t,q){
   const mounted=t.s.notch,posed=t.s.viewed;
   const board=G("strip",P("M389 437l115-12 37 48-130 11Z","#9a8964","#463e31",2)+
      (t.s.call?band(t.e.pattern,425,452,35,"#573f32",.77):P("M431 443l70-10m-57 25 68-9","none","#685a43",1.4)));
   return E(631,602,264,26,"#24251d",'opacity=".54"')+
     P("M365 432h499l43 88H326Z",wood,"#332d23",3.8)+R(329,518,575,25,wood,"#302b22",3)+
     P("M348 542h31l-9 67h-30Zm512 0h28l15 67h-24Z",iron,"#2b3028",3.3)+
     P("M371 454h493m-510 22h523m-537 22h547","none","#5e4d36",1.6)+
     board+G("turn",R(783,357,97,63,iron,"#302f25",2)+E(828,387,31,20,brass)+P("M810 389h37m-10-8 10 8-10 8","none","#cfb584",2.2))+
     G("align",P("M605 243h137v195H605Z",iron,"#302f2a",3)+R(618,255,111,158,brass,"#443b2e",2)+
     P("M617 406h116l23 31H589Z",iron,"#393228",3)+
     `<g transform="translate(670 333) scale(${mounted?-1:1} 1)">${R(-43,-66,86,115,"#546157","#343e31",2.2)+P("M-33-58h56m-56 96h61","none","#87977d",1.3)+notch(28,-46,false)}</g>`+
     bolt(619,263)+bolt(729,404)+
     (posed?G("result",R(579,445,181,36,"#574b37","#9c8460",1.3)+band(t.e.trails[t.e.branch],611,462,55,"#cdba8e",1.1)):""));
 }
 function outside(t,q){
   let backdrop=R(0,0,1280,720,"url(#rk-night)")+
     E(975,115,119,105,"url(#rk-halo)")+
     E(975,115,39,38,"url(#rk-moon)")+
     P("M952 104q24-15 49 3-5 13-13 15l-9-6-8 11-12-10Z","#7c8b90","none",1,'opacity=".38"')+
     P("M0 370q188-96 355-72t264 29 327-51 334 65v379H0Z","#24382e")+
     P("M0 466q210-97 403-47t285 12 265-30 327 39v280H0Z","#344640")+
     P("M0 552q224-48 426-27t418 2 436 21v172H0Z","#41483d")+
     E(811,547,485,79,"url(#rk-halo)",'opacity=".38"')+
     P("M275 643q223-43 516-34t469-13m-957 64q254-53 456-26t451-9","none","#738083",1.35,'opacity=".22"');
   if(q!=="low")backdrop+=P("M0 552q224-48 426-27t418 2 436 21v172H0Z","url(#rk-stone)","none",1,'opacity=".58" style="mix-blend-mode:soft-light"');
   for(let i=0;i<19;i++){
     const x=55+(i*177)%1260,y=398+(i*113)%144,h=56+(i*41)%129;
     backdrop+=P(`M${x} ${y}l${11-i%15} -${h}m-4 ${h*.57}l${i%2?-21:37} -${h*.32}`,"none",i%2?"#252e25":"#273a2e",1.4+(i%3));
   }
   // Distant limbs carry tiny angular movement around their rooted trunk.
   const reduced=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
   if(q!=="low")for(let i=0;i<(q==="high"?12:8);i++){
     const x=317+(i*121)%630,y=498+(i*71)%57,top=200+(i*104)%107,dir=i%2?1:-1;
     const shadow=P(`M${x} ${y}Q${x+19*dir} ${top+110} ${x+42*dir} ${top}m${-18*dir} 70q${25*dir} -42 ${60*dir} -55m${-46*dir} 82q${-59*dir} -39 ${-73*dir} -33`,"none","#27352f",3.7);
     backdrop+=`<g opacity="${i%2?".55":".44"}">${shadow}${reduced?"":`<animateTransform type="rotate" attributeName="transform" values="0 ${x} ${y};${dir*.8} ${x} ${y};0 ${x} ${y}" dur="${3.75+i*.34}s" repeatCount="indefinite"/>`}</g>`;
   }
   // Front branch trunks separate the material layer from the press handles.
   for(let i=0;i<3;i++){
     const x=394+i*228,y=493-(i%2)*18;
     backdrop+=P(`M${x+73} 542l-31-102-26-65m25 63-81-39-40 3m91 1 39-45 42-17`,"none","#242e26",9.6)+
       P(`M${x-80} 418l76-5 62 17`,"none","#4d4f35",5.1)+
       (t.s.opened&&i===t.e.branch?"":bird(x,414-15*.88,.88,i===1?-1:1,true,q));
   }
   if(q==="high")backdrop+=Array.from({length:66},(_,i)=>{
      const x=i*131%1280,y=183+i*97%531;
      return P(`M${x} ${y}l-5 11`,"none","#b6b8aa",.59,'opacity=".12"');
   }).join("");
   const block=(x,width,recess)=>{
     const top=recess?143:132,Y=532;
     const stone=recess?"#3b4840":"#454c40",rim=recess?"#6e6751":"#716954";
     return P(`M${x} ${top}h${width}v${Y-top}h-${width}Z`,stone,"#292f28",4)+
       P(`M${x-9} ${top}l${width*.47} -46 ${width*.53+18} 46Z`,"#2b3430","#566050",3)+
       P(`M${x-7} ${top+6}h${width+14}m-12 385h${width+8}`,"none",rim,2.8)+
       (q==="low"?"":P(`M${x+3} ${top+8}h${width-6}v${Y-top-11}h-${width-6}Z`,"url(#rk-stone)","none",1,
         'opacity=".56" style="mix-blend-mode:soft-light"'))+
       [0,1,2,3,4,5,6,7].map(i=>P(`M${x+2} ${top+22+i*44}h${width-4}`,"none","#34392e",1.25)).join("")+
       P(`M${x-8} 534h${width+16}l15 13h-${width+45}Z`,"#514d3a","#2f3730",2);
   };
   backdrop+=block(86,206,false)+block(948,249,true);
   const vane=G("vane",P("M933 299q-25-28-56-17l14 18-32 8 25 13-11 12q36 8 61-15Z",brass,"#302e25",3.1)+
     P("M902 318v202m-25-16h49","none","#584f3b",6)+
     P("M899 318v171","none","#857552",1.6)+(t.s.orientation?notch(912,310,t.e.flip):""));
   const perches=t.e.trails.map((seq,i)=>{
     const x=296+i*225;
     return G("branch"+i,P(`M${x+24} 526h114l22 111h-164Z`,wood,"#343226",3)+
       R(x+7,558,145,38,iron,"#504735",1.6)+band(seq,x+34,577,44,t.s.viewed?"#c6b68b":"#726a50",1)+bolt(x+14,563)+bolt(x+143,590));
   }).join("");
   return {backdrop,perches:perches+vane};
 }
 function scene(t,hs,q,r,passive=false){
   const defs=`<defs>
    <linearGradient id="rk-wood" x2="12%" y2="100%"><stop stop-color="#795e40"/><stop offset="1" stop-color="#4f4430"/></linearGradient>
    <linearGradient id="rk-iron" x2="23%" y2="100%"><stop stop-color="#727568"/><stop offset="1" stop-color="#404b3e"/></linearGradient>
    <linearGradient id="rk-brass" x2="15%" y2="100%"><stop stop-color="#b99d6d"/><stop offset="1" stop-color="#685640"/></linearGradient>
    <linearGradient id="rk-night" x2="15%" y2="100%"><stop stop-color="#111d2a"/><stop offset=".57" stop-color="#2b414a"/><stop offset="1" stop-color="#3b514f"/></linearGradient>
    <radialGradient id="rk-halo"><stop stop-color="#a5b5bf" stop-opacity=".29"/><stop offset="1" stop-color="#849dac" stop-opacity="0"/></radialGradient>
    <radialGradient id="rk-moon"><stop stop-color="#9baaa4"/><stop offset=".76" stop-color="#798681"/><stop offset="1" stop-color="#525f61" stop-opacity=".1"/></radialGradient>
    ${q==="low"?"":`<pattern id="rk-stone" width="372" height="249" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="372" height="249" preserveAspectRatio="none"/></pattern>`}
    </defs>`;
   const h=(id,x,y,w,h,l)=>hs("rk-"+id,x,y,w,h,l,"v-rk-"+id);
   let layer,prop,hot;
   if(r===F.indoor){
     layer=shell(q)+door("back",back,F.home,passive)+door("out",forth,F.outdoor,passive);prop=bench(t,q);
     hot=h("back",...back,"Return to the conservatory")+h("out",...forth,"Walk out to the wind vane")+
       h("strip",371,413,169,71,"Examine the interrupted bell strip")+(t.s.viewed?"":h("turn",772,346,117,83,"Turn the frosted glass"))+
       h("align",580,227,180,194,"Match the tab with the vane’s shaped edge");
   }else if(r===F.outdoor){
     const a=outside(t,q);layer=a.backdrop+door("back",back,F.indoor,passive)+door("nest",forth,F.nest,passive,t.s.opened);
     prop=a.perches;
     hot=h("back",...back,"Return to the call bench")+h("vane",858,275,89,246,"Watch the vane’s chipped edge");
     for(let i=0;i<3;i++)hot+=h("branch"+i,281+i*225,519,180,121,`Follow the ${["left","middle","right"][i]} perch`);
     if(t.s.opened)hot+=h("nest",...forth,"Walk into the old roost recess");
   }else{
     layer=shell(q,true)+door("back",back,F.outdoor,passive);
     prop=R(460,244,431,214,iron,"#303a2c",4)+P("M471 257h407v188H471Z","none","#7c8267",2)+
      R(485,273,378,157,"#303b31","#686c55",2)+
      Array.from({length:9},(_,i)=>P(`M${495+i*43} 275v152`,"none",i%2?"#4d5344":"#656959",1.7)).join("")+
      P("M487 310h375m-373 83h375","none","#555e4a",2.5)+
      P("M491 418q87-83 165-41l64-41 131 26m-268 34 4-45 37-27m35 53-12-36-38-15m112 35 23-52 38-12","none","#735f48",6.2)+
      P("M521 399q37-1 54-27m-18 14-27-4c-13-17-13-20 0-23m128 10q14-28 29-24","none","#8f8261",1.6)+
      P("M752 360q25 10 42-9-11-10-30 1m-13 8-13 12","none","#958d6f",1.5)+
      R(486,425,378,9,wood,"#4a5040",1.25)+bolt(469,253)+bolt(880,451)+
      P("M447 503h444l44 65H402Z",wood,"#362f25",3)+
      P("M430 570h483v20H430Zm0 21h32l-9 42h-25Zm451 0h22l15 43h-25Z",iron,"#303126",3)+
      G("file",P("M602 533l94-14 48 23-98 20Z","#b6a078","#4f4432",1.8)+P("M621 536l61-10m-49 15 67-10m-55 16 71-10","none","#6d5944",1.2));
     hot=h("back",...back,"Return through the garden")+h("file",586,505,169,66,"Recover the seam rubbing dropped at the roost");
   }
   if(!passive){
     prop+=G("world",P("M153 584h89l17 10-11 23H137Z",iron,"#302b24",2.2)+
        P("M165 600h55m-7-7 7 7-7 7","none","#cfb686",2.4));
     hot+=h("world",122,564,148,62,"Walk this area in first person");
   }
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-rookery="${r}" data-door-wall="${wall}">${defs}
    <g id="layer-back">${layer}</g><g id="layer-mid"><g id="rk-props">${prop}</g></g><g id="layer-front"></g>
    <g id="hotspots">${passive?"":hot}</g></svg>`;
 }
 return {scene,hatch};
})(FalseRookery);
