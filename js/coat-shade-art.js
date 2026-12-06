/* Frontal stage work; the exact fabric cut determining the sightline is
 * also the visible perimeter of each coat. */
"use strict";
const CoatShadeArt=(M=>{
 const wall=[87,85,1191,522], scale=56, cx=586, top=224;
 const pos=(x,y)=>[cx+x*scale,top+y*scale], fmt=n=>Number(n.toFixed(2));
 const R=(x,y,w,h,fill,stroke="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const P=(p,f="none",s="none",w=1,o=1)=>`<path d="${p}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const E=(x,y,rx,ry,c,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`;
 const edge=(p,anchor,foot,s,sign=1)=>p.map(([x,y])=>[fmt(anchor+x*s*sign),fmt(foot+y*s)].join(" ")).join("L");
 const d=(p,a,y,s,f=false)=>"M"+edge(p,a,y,s,f?-1:1)+"Z";
 const wallCut=(id,target,x,y,width,floor=522)=>{
   const dim={x,y,width,height:floor-y};
   return `<g data-wall-frame="${[x-11,y-11,width+22,floor-y+11].join(",")}">${RoomArt.threshold(id,dim,
    {arch:false,leaf:false,open:true,stone:"#6c6254",receiving:target})}</g>`;
 };
 function enter(hs){
   const x=1000,y=232,width=149,floor=526;
   return {art:wallCut("coat-entry",M.rack,x,y,width,floor),
    hit:RoomArt.doorHit(hs,"coat-entry",{x,y,width,height:floor-y},"Enter the old coat passage")};
 }
 const hook=(x,y,on)=>{
  return `<g transform="translate(${x} ${y})" data-coat-hook>
   ${R(-14,-15,28,27,"url(#coat-brass)","#302922",2)}${E(0,-8,2.4,2.4,"#3c2b24")}
   ${P("M0 -2v12q-1 10 8 11 9-1 8-10","none","#2e2724",7)}
   ${P("M0 1v10q0 8 8 8 8-1 7-8","none",on?"#d1a569":"#a48862",3.9)}
  </g>`;
 };
 function garment(id,c,x,y,s,q,reverse=false,stop=1,masked=false){
  const spec=M.coats[c],shape=d(spec.points,x,y,s,reverse),light=spec.light;
  const profiles=[
    ["M-.68 .14L-.27 1.01-.20 4.33M.72 .16l-.51 .8-.19 3.54M-.69 3.06l.4 .11","M-.65 3.36l.46 .04M.32 2.76l.50 .13"],
    ["M-.65 .1L-.42 1.07-.38 3.91M.65 .08l-.37 .84.08 2.91M-.96 3.54l.54 .12","M.55 3.08l.32 .17M-.83 2.59l.32 .10"],
    ["M-.66 .1l.53 .91-.12 3.38M.69 .06L.08 .99.21 3.43M-.98 3.23l.46 -.07","M.58 2.48h.42v.39H.61Z"]
  ];
  const sc=q==="high"?18:q==="medium"?8:0,sgn=reverse?-1:1;
  const texture=Array.from({length:sc},(_,i)=>{
    const u=(i*67%83-42)*.041,v=(i*47%99)*.047+.1;
    return P(`M${u} ${v}q.16 -.04 ${.11+(i%5)*.03} .06`,"none",i%3===0?light:"#42342b",.016+(i%3)*.003,.54);
  }).join("");
  const anchor=masked?` data-coat-current="${c},${stop},${+reverse}"`:` data-coat-profile="${c}" data-coat-cut="${spec.points.map(k=>k.join(",")).join(" ")}"`;
  return `<g${anchor} role="img" aria-label="${spec.name} coat${reverse?", lining outside":""}">
    <defs><clipPath id="${id}-cut"><path d="${shape}"/></clipPath>
    <linearGradient id="${id}-cloth" x2="100%" y2="100%">
      <stop stop-color="${reverse?"#99937a":light}"/><stop offset=".47" stop-color="${reverse?"#666653":spec.color}"/>
      <stop offset="1" stop-color="#282724"/></linearGradient></defs>
    ${P(shape,"#201c1b","#181715",5.2,.69).replace("<path","<path transform=\"translate(4 6)\"")}
    ${P(shape,`url(#${id}-cloth)`,"#2d2924",2.6)}
    <g clip-path="url(#${id}-cut)">
      ${q==="low"?"":`<path d="${shape}" fill="url(#coat-weave-${c})" opacity="${q==="high"?.65:.36}" style="mix-blend-mode:soft-light" data-coat-grain/>`}
      <g transform="translate(${x} ${y}) scale(${s*sgn} ${s})">
        ${P(profiles[c][0],"none",light,.038,.72)}
        ${P(profiles[c][1],"none",reverse?"#cdc098":"#292724",.037,.8)}
        ${q==="low"?"":P("M-1.39 .32L-.82 1.03-1.13 1.65l-.55 .67M1.37 .25l-.55 .98.10 1.88","none","#39342e",.087,.54)}
        ${reverse?P("M-.63 .10L0 1.04 .65 .11l.12 .32-.57 1.16-.47-.01-.52-1.18Z","#a29172","#554f3f",.025,.8):
          Array.from({length:4},(_,i)=>E(i%2===0?.18:.20,1.23+i*.55,.065,.069,"#b19262",.93)).join("")}
        ${q==="low"?"":P("M-1.46 .4q.04 .81-.56 1.56m3.31-1.62q.18 .87 .52 1.42M-.89 4.33q.73 .12 1.7-.18","none",light,.025,.51)}
        ${q==="high"?P("M-.35 1.14v2.32m.43-2.06q-.09 1.4 .1 2.93M-.84 3.27l.42 .15 .02 .31-.42-.06Z","none","#c0a283",.018,.46):""}
        ${texture}
      </g>
    </g>
  </g>`;
 }
 const coordinates=(x,y)=>`${x<=-1.65?"left":x>=1.65?"right":"centre"}, ${y<1.8?"high":y<3.65?"middle":"low"}, ${Math.abs(x).toFixed(1)} widths from centre`;
 function plate(e,s,q,isGlass){
   const result=M.condition(e,s),catchPos=pos(...e.catch);
   const pins=e.beams.map((v,i)=>{
     const [x,y]=pos(...v),on=isGlass||!result.blocked[i];
     return `<g data-coat-beam="${v.join(",")}" data-shaded="${Number(!on)}"
       role="img" aria-label="Sight slit ${i+1}: ${coordinates(...v)}, ${on?"light through":"screened"}">
       ${on?E(x,y,30,22,"url(#coat-dust)",isGlass?.96:.78)+P(`M${x} ${y-3}l43-8 46 3-67 15Z`,"#b58b68","none",1,isGlass?.15:.10):""}
       ${E(x,y,13.1,12.5,"#301e20")}${E(x,y,9.8,8.9,"#ad8860",on?.85:.30)}
       ${E(x,y,7.2,7,"#302624")}
       ${on?E(x,y,4,4,isGlass?"#e6c091":"#db9b77")+P(`M${x-6} ${y+14}h12`,"none","#906f5d",1.4,.65):""}
     </g>`;
   }).join("");
   const [kx,ky]=catchPos;
   return `<g data-coat-instrument="${isGlass?"glass":"rail"}">${R(293,211,584,331,"#352e2b","#25201e",7)}
      ${R(304,219,563,310,"url(#coat-metal)","#7e6d5d",2)}
      ${P("M313 254h545m-545 229h545M330 224v296m510-296v296","none","#5a4c44",.8,.68)}
      ${q!=="low"?P("M324 252q107-18 236-5m-87 240q105-12 195-4m-354-48 253 9","none","#a0937a",2,.4):""}
      ${[327,848].map(u=>E(u,231,4,4,"#ae8c61")+E(u,516,4,4,"#ae8c61")).join("")}
      ${pins}
      <g data-coat-catch="${e.catch.join(",")}" role="img" aria-label="Round cable eye: ${coordinates(...e.catch)}, ${result.free?"clear":"cloth over it"}">
        ${E(kx,ky,17,13,"#302724")}${E(kx,ky,11,10,"url(#coat-brass)")}
        ${E(kx+.6,ky-1,5.7,5.6,"#30252a")}${P(`M${kx} ${ky+9}l13 12 2 12`,"none","#937450",3)}
      </g>
   </g>`;
 }
 function scene(room,s,e,hs,q,preview=false){
   let doors="",art="",clicks="",front="";
   function door(dest,x,y,width,label){
     if(preview)return;
     const id="coat-to-"+dest;doors+=wallCut(id,dest,x,y,width);
     clicks+=RoomArt.doorHit(hs,id,{x,y,width,height:522-y},label);
   }
   function hit(id,x,y,w,h,label){
     if(!preview)clicks+=hs("coat-"+id,x,y,w,h,label,"");
   }
   if(room===M.rack){
     door(M.home,126,229,147,"Return to the pin register");
     door(M.glass,830,225,140,"Enter the sight gallery");
     door(M.rail,1015,225,140,"Enter the shadow rail");
     art+=R(302,164,509,385,"#413631","#282324",5)+R(315,181,483,345,"url(#coat-metal)","#786451",2);
     art+=P("M320 204h474m-473 299h472","none","#292424",12)+P("M324 196h465","none","#947459",3);
     for(let i=0;i<3;i++){
       const x=397+i*155, selected=s.coat===i;
       art+=hook(x-5,204,selected);
       if(!selected||preview){
         art+=garment("store-cloth-"+i,i,x,220,32,q);
         hit("take-"+i,x-76,220,151,174,"Take the "+M.coats[i].name+" coat");
       }else art+=P(`M${x-41} 250q39-55 80 0v143q-38 8-80 0Z`,"none","#5e4b40",3,.68);
       art+=E(x,483,56,12,"#252021",.76)
          +P(`M${x-49} 485h96`,"none","#a38b6a",1,.49);
     }
     art+=P("M341 545l35-30 54 6 10 24-50 8Z","#514238","#312923",2)
      +P("M756 508l75 9 10 32-66 8Z","#514238","#302623",2);
   }else if(room===M.glass){
     door(M.rack,126,225,149,"Return to the coat hooks");
     art+=plate(e,{coat:-1,stop:-1},q,true);
     art+=P("M299 211l65-50h473l39 50Z","#69524b","#342a27",4);
     art+=P("M319 534h543l38 23H284Z","#756251","#38302a",4);
     // Three sockets throw asymmetric streaks into already-worn plaster.
     for(const [u,v] of e.beams){
       const [x,y]=pos(u,v);
       front+=P(`M${x-5} ${y}l-35 26 101-6Z`,"#b18466","none",1,.21);
     }
     const [kx,ky]=pos(...e.catch);
     front+=P(`M${kx+15} ${ky+11}l56 28h78l14 20H910`,"none","#806453",4,.8);
     front+=P("M912 511v48h46","none","#a38366",3,.6);
   }else{
     door(M.rack,126,225,149,"Return to the old coat rack");
     art+=plate(e,s,q,false);
     art+=P("M403 187h357","none","#2c2425",12)+P("M405 183h353","none","#ad8e6c",3);
     for(const [i,u] of M.stops.entries()){
       const x=pos(u,0)[0];art+=hook(x,194,s.stop===i);
       if(!s.filed)hit("hang-"+i,x-51,154,102,79,"Hang the coat on the "+["left","centre","right"][i]+" hook");
     }
     if(s.stop>=0&&s.coat>=0&&!preview){
       const x=pos(M.stops[s.stop],0)[0];
       art+=garment("hung-cloth",s.coat,x,top,scale,q,s.reverse,s.stop,true);
       art+=P(`M${x} 215v12`,"none","#a18a62",3,.82);
       art+=`<g transform="translate(984 320)" data-coat-turn>
          ${R(-45,-36,90,72,"#53463d","#302725",4)}
          ${P("M-30 17l25-31 35-9","none","#352d2a",15)}${P("M-30 14l25-28 35-9","none","#ac9469",6)}
          ${E(30,-23,11,9,s.reverse?"#7b6961":"#b09065")}
          ${P("M-3 18q20 12 32-6m-1-6 1 6-7 4","none","#9a7e64",2.1,.54)}
        </g>`;
       if(!s.filed)hit("flip",931,263,113,104,"Turn the mounted coat over");
     }
     if(!s.filed){
       const [kx,ky]=pos(...e.catch);
       if(s.stop>=0&&!s.latch)hit("release",kx-39,ky-34,78,71,"Pull the round cable eye");
       else if(s.latch)hit("collect",931,432,178,89,"Take the sealed ward affidavit");
     }
     art+=R(924,429,186,92,"#312727","#413630",4);
     if(s.latch){
       art+=R(935,435,164,77,"#201b1e","#695146",5)+P("M942 476l141-29 7 55H943Z","#655145","#332927",2);
       if(!s.filed)art+=P("M955 471l102-15 24 34-123 8Z","#a49476","#46362e",2)+P("M963 471l61-8m-58 17 81-12","none","#514137",1.3)+E(1041,480,7.5,6,"#703d3a");
     }else art+=P("M928 435h178v77l-174 1Z","url(#coat-metal)","#3b302c",4)+P("M958 465h119m-99 3h76","none","#735b4f",3,.65);
     if(!preview){
       art+=`<g id="v_coat-walk" transform="translate(1100 599)">
         ${P("M-67 34l15-40H60l16 40Z","#483a34","#2b2624",4)}
         ${P("M-44 25H46m-49-24 13 6v14l-13 7-13-7V7Z","none","#b29774",2.3,.85)}
         ${P("M-16 7 0 14 10 7m-10 7v14","none","#a38969",1.8,.78)}
       </g>`;
       clicks+=hs("coat-walk",1027,578,162,76,"Walk up to the shadow rail","v_coat-walk");
     }
     if(s.tried&&!preview)front+=`<g data-coat-retreat aria-hidden="true">${P("M932 168l49-9 40 32-6 83-67 1-22-57Z","#342426","#4b3533",2,.89)}
       ${E(963,207,7,3,"#a85b4a",.71)}${E(993,208,8,3,"#945247",.69)}</g>`;
   }
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-coat-room="${room}" data-door-wall="${wall}">
   <defs>
    <linearGradient id="coat-wall" x2="0%" y2="100%"><stop stop-color="#30282b"/><stop offset=".49" stop-color="#55473f"/><stop offset="1" stop-color="#3c3332"/></linearGradient>
    <linearGradient id="coat-metal" x2="100%" y2="87%"><stop stop-color="#6e5e54"/><stop offset=".37" stop-color="#584b46"/><stop offset=".72" stop-color="#514640"/><stop offset="1" stop-color="#3e3130"/></linearGradient>
    <linearGradient id="coat-brass" x2="35%" y2="100%"><stop stop-color="#b89969"/><stop offset=".67" stop-color="#806645"/><stop offset="1" stop-color="#40342c"/></linearGradient>
    <radialGradient id="coat-dust"><stop stop-color="#c5916c" stop-opacity=".66"/><stop offset="1" stop-color="#ad644d" stop-opacity="0"/></radialGradient>
    <radialGradient id="coat-light"><stop stop-color="#c4a17b" stop-opacity=".25"/><stop offset="1" stop-color="#332629" stop-opacity="0"/></radialGradient>
    ${q==="low"?"":`<pattern id="coat-wall-grain" width="504" height="256" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="504" height="256" preserveAspectRatio="none"/></pattern>`+
      M.coats.map((_,i)=>{
        const size=[118,81,153][i],href=i===1?"art/button-ledger/cloth-weave.webp":i===0?"art/witness-quarters/linen.webp":"art/bath-furnishings/linen-"+q+".webp";
        return `<pattern id="coat-weave-${i}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${[10,-4,16][i]})">
          <image href="${href}" width="${size}" height="${size}" preserveAspectRatio="none"/></pattern>`;
      }).join("")}
   </defs>
   <g id="layer-back">
     ${R(0,0,1280,720,"#262229")}
     ${P("M0 720l104-199h1076l100 199Z","#36312f")}
     ${P("M0 0l88 86h1100l92-86Z","#382d2a")}
     ${R(87,86,1102,437,"url(#coat-wall)")}
     ${q==="low"?"":`<path d="M88 86h1097v436H88Z" fill="url(#coat-wall-grain)" opacity=".53" style="mix-blend-mode:soft-light"/>`}
     ${E(637,288,569,390,"url(#coat-light)")}
     ${P("M87 519h1102M69 578h1152M32 657h1214","none","#252226",5,.8)}
     ${[-3,-2,-1,0,1,2,3].map(i=>P(`M${640+i*143} 522l${i*52} 198`,"none","#282429",3,.77)).join("")}
     ${P("M88 112h1099m-1095 281h217m560 0h317","none","#584740",4,.71)}
     ${FixtureLight.hang("coat-practical",room===M.rack?597:733,141,{roof:55,wide:.7,enamel:"#504636",spill:[610,516,302]})}
   </g>
   <g id="layer-mid">${doors}${art}</g><g id="layer-front" pointer-events="none">${front}</g><g id="hotspots">${clicks}</g></svg>`;
 }
 return {scene,enter,pos};
})(CoatShade);
