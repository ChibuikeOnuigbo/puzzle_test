/* Original 2.5D staging. Tray handles and contact cues share the model geometry. */
"use strict";
const ReturnedServingsArt=(M=>{
 const P=(d,f,s="none",w=1,attrs="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${attrs}/>`;
 const E=(x,y,rx,ry,f,s="none",w=1,attrs="")=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${attrs}/>`;
 const R=(x,y,w,h,f,s="none",sw=1,attrs="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${attrs}/>`;
 const defs=q=>`<defs>
  ${q==="low"?"":`<pattern id="rsv-wall-material" width="450" height="270" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="450" height="270" preserveAspectRatio="none"/></pattern><pattern id="rsv-oak-material" width="338" height="126" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="338" height="126" preserveAspectRatio="none"/></pattern>`}
  <linearGradient id="rsv-mortar" x2="1" y2="1"><stop stop-color="#51483f"/><stop offset=".48" stop-color="#383635"/><stop offset="1" stop-color="#262e2f"/></linearGradient>
  <linearGradient id="rsv-floor" x2="0" y2="1"><stop stop-color="#5d5448"/><stop offset="1" stop-color="#282722"/></linearGradient>
  <linearGradient id="rsv-oak" x1=".1" y1="0" x2=".5" y2="1"><stop stop-color="#9c7652"/><stop offset=".39" stop-color="#6e4e36"/><stop offset="1" stop-color="#352823"/></linearGradient>
  <linearGradient id="rsv-ceramic" x2=".7" y2="1"><stop stop-color="#d4c29a"/><stop offset=".42" stop-color="#978a71"/><stop offset="1" stop-color="#524c40"/></linearGradient>
  <linearGradient id="rsv-brass" x2=".2" y2="1"><stop stop-color="#cfaa6c"/><stop offset=".21" stop-color="#9f845e"/><stop offset=".67" stop-color="#4c3828"/><stop offset="1" stop-color="#76604a"/></linearGradient>
  <radialGradient id="rsv-amber"><stop stop-color="#ecba78" stop-opacity=".39"/><stop offset="1" stop-color="#d3b083" stop-opacity="0"/></radialGradient>
  <radialGradient id="rsv-blue"><stop stop-color="#b0c8c8" stop-opacity=".31"/><stop offset="1" stop-color="#7daabf" stop-opacity="0"/></radialGradient>
  <radialGradient id="rsv-contact"><stop stop-color="#0a0a09" stop-opacity=".78"/><stop offset="1" stop-color="#0a0a09" stop-opacity="0"/></radialGradient>
 </defs>`;
 const poly=(pts)=>pts.map(([x,y],i)=>(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)).join("")+"Z";
 const station=[{y:505,k:1,floor:637},{y:455,k:.94,floor:590},{y:413,k:.85,floor:547}];
 const angleNames=["right","toward the back wall","left","toward the aisle"];
 const foods=["garden-greens","roll-a","glazed-roast"];
 function plateDetail(i,x,y,k,q){
   if(q==="low")return "";
   const w=[67,51,68][i]*k,h=[43,42,49][i]*k,dy=[26,27,33][i]*k;
   const id="rsv-food-bound-"+i;
   const clip=`<defs><clipPath id="${id}">${E(x,y-10*k,40*k,27*k,"#fff")}</clipPath></defs>`;
   const tone=i===2?'.80':'.93';
   const drip=i===2?P(`M${x-23*k} ${y+3*k}q${12*k} ${-5*k} ${28*k} 0t${20*k} ${3*k}q${-22*k} ${10*k} ${-49*k} ${2*k}Z`,"#633426","#3e271d",.65):"";
   const edge=P(`M${x-42*k} ${y-3*k}q${6*k} ${-9*k} ${17*k} ${-11*k}m${49*k} ${15*k}q${-1*k} ${6*k} ${-8*k} ${8*k}`,"none","#c9b896",1.4*k,'opacity=".74"');
   const highlights=q==="high"?P(`M${x+35*k} ${y-10*k}l${4*k} ${3*k} ${-2*k} ${3*k} ${-3*k} -1Z`,"#3b332b","#aa9776",.65)+
      P(`M${x-28*k} ${y+13*k}q${7*k} ${2*k} ${16*k} ${3*k}m${26*k} ${-2*k} ${5*k} ${-1*k}`,"none","#c7b18c",.64,'opacity=".6"'):"";
   return `<g pointer-events="none" data-serving-meal="${foods[i]}" data-serving-meal-quality="${q}">${clip}${drip}
     <image href="art/tableware/${foods[i]}-${q}.webp" x="${x-w/2}" y="${y-dy}" width="${w}" height="${h}"
       clip-path="url(#${id})" preserveAspectRatio="xMidYMid meet" opacity="${tone}"/>${edge}${highlights}</g>`;
 }

 const f=(s,x,z)=>{const {y,k}=station[s.station];return [640+x*338*k,y-z*135*k];};
 const contacts=s=>M.trays.map(({cx,cz},i)=>[i,...f(s,cx,cz)]);
 const grips=s=>{const {y,k}=station[s.station];return [[-1,649-218*k,y+40*k],[1,640+218*k,y+9*k]];};
 const grain=(x,y,w,count)=>Array.from({length:count},(_,i)=>{const u=(i*61)%Math.floor(w-22),v=(i*19)%81;
  return P(`M${x+u} ${y+v}q${7+i%17} -2 ${13+i%19} 0`,"none",i%5?"#b69166":"#402f28",i%2?.65:1.12,`opacity="${i%3?.26:.45}"`);
 }).join("");
 function walls(kind,q){
  const high=q==="high",detailed=q!=="low",cool=kind==="back";
  const small=Array.from({length:detailed?52:18},(_,i)=>{const x=40+i*89%1194,y=113+i*37%364;
   return P(`M${x} ${y}l${3+i%16} ${i%4-2}`,"none",i%3?"#776d5a":"#241f1c",1,`opacity=".${i%3+2}"`);
  }).join("");
  return R(0,0,1280,720,"#222625")+P("M0 0l60 90h1160l60-90Z","#26292b")+R(60,90,1160,408,"url(#rsv-mortar)")
   +P("M0 720 60 498h1160l60 222Z","url(#rsv-floor)")
   +(detailed?R(60,90,1160,408,"url(#rsv-wall-material)","none",1,'opacity=".48" style="mix-blend-mode:soft-light"'):"")
   +[520,558,613,688].map(y=>P(`M${60-(y-498)*.27} ${y}h${1160+(y-498)*.54}`,"none","#322e27",2.4)).join("")
   +[140,289,488,718,951,1130].map(x=>P(`M${x} 498 ${620+(x-620)*1.23} 720`,"none","#332e28",2.6)).join("")
   +[133,175,224,272,330,384,445,496].map((y,i)=>P(`M60 ${y}q239 2 430 0t730 0`,"none","#242726",i===7?5:1.7,'opacity=".62"')).join("")
   +small+(high?P("M261 117l13 26-10 18 19 18-7 35m631 124-11 18 6 23-21 15","none","#191e20",2.1):"")
   +E(cool?836:633,cool?338:391,cool?340:404,298,cool?"url(#rsv-blue)":"url(#rsv-amber)")
   +(cool?P("M802 191l98 -7 5 140-101 -3Z","#253e45","#695b4b",7)+P("M852 190v124m-46-62 92-2","none","#8a8a71",3):"")
   +FixtureLight.hang("rsv-"+kind,kind==="back"?622:639,143,{roof:46,wide:.81,enamel:"#535345",spill:[637,478,253]});
 }
 function washClue(e,front,q){
  const x=front?340:453,y=298,scale=front?1:.97,slots=front?[0,2]:[1];
  const witness=(i,j)=>{
   const X=(front?116+262*j:157),Y=103;
   const tray=M.trays[i],pts=M.arms(tray,e.fit[i]).map(([u,v])=>[X+(u-tray.cx)*278,Y-(v-tray.cz)*138]);
   return `<g data-serving-study="${i}" data-serving-grease-direction="${e.fit[i]}" role="img" aria-label="${["Left","Middle","Right"][i]} grease print: handle ran ${angleNames[e.fit[i]]}.">
     ${E(X,Y,70,33,"#3a2a21","#967951",2.4)}
     ${E(X-3,Y-3,59,24,"#756047","#4e392b",1.3)}
     ${E(X-3,Y-4,51,19,"#644e39","#ac8a61",1.3,'stroke-dasharray="15 4 23 4"')}
     ${P(poly(pts),"#715337","#c29967",2.7)}
     ${E(X-25,Y-6,3.4,2,"#b39160")}
     ${front?(j===0?P(`M${X-26} ${Y+5}l20-6 10 8-26 6Z`,"#777751"):E(X+15,Y,17,6,"#4e2621")):P(`M${X-28} ${Y+2}q18-9 35 0l-7 5-22 2Z`,"#a57949")}
     ${R(X-30,Y+72,60,21,"#4a382c","#a68d65",2,'rx="3"')}
     ${Array.from({length:i+1},(_,j)=>P(`M${X-9+j*9} ${Y+77}v11`,"none","#d7b98b",2.2)).join("")}
   </g>`;
  };
  const w=front?596:351;
  return E(627,600,339,42,"url(#rsv-contact)")
   +`<g transform="translate(${x} ${y}) scale(${scale})">`
   +P(`M0 72 ${w} 72 ${w-29} 245 32 245Z`,"#392b22","#28231f",6)
   +P(`M19 63h${w-46}l30 110H0Z`,"url(#rsv-oak)","#31261e",6)
   +P(`M6 175h${w-12}v17H6Z`,"#68482e","#332419",4)
   +[31,w-67].map(z=>P(`M${z} 192h28l-5 101-14 2Z`,"url(#rsv-oak)","#2c251c",3)).join("")
   +(q!=="low"?P(`M19 63h${w-46}l30 110H0Z`,"url(#rsv-oak-material)","none",1,'opacity=".56" style="mix-blend-mode:soft-light"')+grain(32,76,w-70,58):"")+slots.map(witness).join("")
   +(front?P("M208 135q28-21 52-11l29 12-19 18-42-3Z","#b4a586","#52493c",2.7):P("M248 110l60 17-12 35-59-17Z","#b8a68b","#5c4734",2))
   +'</g>';
 }
 function limits(i,y,half,alpha,q){
   const angle=M.gates[i].angle,lean=-Math.tan(angle)*19,ground=i===0?618:566;
   const x=(half/Math.cos(angle))*317;
   return `<g data-serving-limit="${i}" opacity="${alpha}">`
     +[[638-x,-1],[638+x,1]].map(([px,d])=>{
       const post=px+d*60-footOffset(i);
       const base=E(post+d*4,ground+4,38,11,"url(#rsv-contact)")+
        P(`M${post-14} ${ground-6}l36 -3 9 12-44 4Z`,"#4a3c30","#28251d",2.6);
       const upright=P(`M${post-10} ${y+7}h18v${ground-y-7}l-17 3Z`,"url(#rsv-oak)","#272019",3.2)
        +P(`M${post-6} ${y+12}v${ground-y-21}`,"none","#97774b",2.1,'opacity=".7"');
       const clamp=P(`M${px+d*72} ${y+20} ${px} ${y+13} ${px+lean} ${y-13} ${px+lean+d*66} ${y-10}Z`,"#513e2d","#231d18",3.6)
        +P(`M${px} ${y+14} ${px+lean} ${y-15}`,"none","#b58c57",5.2)
        +(q!=="low"?E(px+13*d,y+2,3,2,"#e2b875")+E(px+38*d,y+4,3,2,"#95815a"):"");
       return base+upright+clamp;
     }).join("")+"</g>";
 }
 const footOffset=i=>i===0?0:2;
 function wagon(s,e,q){
   const id=(k)=>"v_returns-"+k,{y,k,floor}=station[s.station],p=(x,z)=>f(s,x,z);
   const pad=[[-.59,.38],[.59,.38],[.59,-.40],[-.59,-.40]].map(v=>p(...v));
   const [a,b,c,d]=pad;
   const darker=(s.station===2&&e.fit.every((n,i)=>s.angles[i]===n))?"#bda57a":"#58504a";
   const grainBox=q!=="low"?grain(484,y-44,289,q==="high"?45:24):"";
   const bases=[a,b,c,d].map(([x,yy],i)=>[x+(i===0||i===3?8:-8),floor+(i<2?-15:14)*k,x,yy]);
   const track="M445 664 479 520M835 664 801 520";
   const mounted=limits(1,426,M.gates[1].half,s.station>=1?1:.82,q)+limits(0,481,M.gates[0].half,s.station===0?1:.84,q);
   return P(track,"none","#342b25",11)+P(track,"none","#8f7452",4.6)
    +mounted+E(639,floor,242*k,68*k,"url(#rsv-contact)")
    +P(`M${d.join(" ")} ${c.join(" ")} ${c[0]-4} ${c[1]+18} ${d[0]+4} ${d[1]+18}Z`,"#543523","#2b221b",4.1)
    +P(`M${bases[3][0]} ${floor-36*k}h${bases[2][0]-bases[3][0]}`,"none","#352822",10*k)
    +bases.map(([x,g,top,yy])=>P(`M${top-6*k} ${yy+7}h15l${x-top+3} ${g-yy-14}h-11Z`,"url(#rsv-oak)","#2b231b",3)
      +E(x,g+6*k,18*k,4*k,"#1d1a16","none",1,'opacity=".68"')
      +E(x,g,13*k,9*k,"#292622","#7d654a",2)
      +E(x,g,4*k,3.2*k,"#947554","#4c3729",1.2)).join("")
    +P(poly(pad),"url(#rsv-oak)","#3e2d25",6)
    +(q!=="low"?P(poly(pad),"url(#rsv-oak-material)","none",1,'opacity=".67" style="mix-blend-mode:soft-light"'):"")
    +grainBox
    +(q!=="low"?[[-.11,-.25],[.14,.21],[.07,.13]].map(([x,z],i)=>{
      const [u,v]=p(x,z);
      return E(u,v,(14+i*5)*k,(3+i)*k,"#442b24","none",1,'opacity=".42"')+
        P(`M${u-8*k} ${v-1*k}q6-2 11 0m3 1 5 1`,"none","#ae7350",.86,'opacity=".48"');
    }).join(""):"")
    +`<g id="v_returns-native" data-wagon-step="native" transform="translate(-290 -30)">`
    +P("M597 666h86l10 25H588Z","#4b4035","#2d271f",2.7)
    +P("M598 664h84M603 683h75","none","#958068",1.6)
    +P("M636 674l10 0 5 5 -5 4h-11","none","#baa27e",2.4)
    +"</g>"
    +M.trays.map((item,i)=>{
     const [X,Y]=p(item.cx,item.cz),handle=M.arms(item,s.angles[i]).map(v=>p(...v)),fill=["#666e50","#715446","#89513c"][i];
     return `<g id="${id("turn-"+i)}" data-serving-angle="${s.angles[i]}" data-serving-tray="${i}">
       ${E(X,Y+7*k,52*k,21*k,"#2b211c","#513924",2.6)}
       ${P(poly(handle),"url(#rsv-brass)","#473329",3.2)}
       ${E(X,Y,49*k,24*k,"url(#rsv-ceramic)","#675b49",2.3)}
       ${E(X,Y-2*k,36*k,17*k,fill,"#886e51",1.6)}
       ${E(X-6,Y-5,23*k,8*k,i===0?"#8d824d":i===1?"#9f7445":"#653928")}
       ${i===1?P(`M${X-22} ${Y-4}q16-10 40-3m-28 4 9 4m4-7 10 4`,"none","#dfab67",1.7):P(`M${X-18} ${Y-7}q14-3 30 0l-10 3`,"none",i===0?"#beb276":"#ab6a4e",1.3)}
       ${plateDetail(i,X,Y,k,q)}
       </g>`;
    }).join("")
    +grips(s).filter(([n])=>s.station+n>=0&&s.station+n<=2).map(([n,x,y])=>`<g id="${id("roll-"+n)}" data-serving-grip="${n}">`
      +P(`M${x-n*26} ${y-12}q${n*22} -17 ${n*47} -4v19q${-n*22} 11 ${-n*47} 3`,"none","#30261e",9)
      +P(`M${x-n*26} ${y-13}q${n*22} -17 ${n*47} -4v19`,"none","#ad8758",4.4)+"</g>").join("")
    +`<g id="${id("keep")}" data-serving-tally="${s.filed?"filed":s.station===2?"reachable":"far"}">`
    +R(710,174,126,103,"url(#rsv-oak)","#372d22",5)+R(723,186,100,74,darker,"#3f352b",3)
    +(!s.filed?P("M739 204h67m-62 10h47m-47 9h56m-52 9h22","none","#473e31",2):P("M756 228l14 14 32-32","none","#9e997c",5))+"</g>";
 }
 function markSnag(blocked,gate){
  const el=document.querySelector(`#scene-holder [data-serving-limit="${gate}"]`);
  if(el&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!Settings.get("reducedMotion"))el.animate([{opacity:.47},{opacity:1}],{duration:300});
  const panel=document.querySelector("#scene-holder [data-serving-station]");
  panel?.setAttribute("data-serving-snag",blocked.map((ok,i)=>ok?"":i+1).filter(Boolean).join(","));
 }
 function scene(kind,e,s,{doors,hit,quality:q}){
   const prop=kind==="rail"?wagon(s,e,q):washClue(e,kind==="front",q);
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-serving-room="${kind}" data-serving-station="${s.station}" data-door-wall="60,90,1220,498">
    ${defs(q)}<g id="layer-back">${walls(kind,q)}</g><g id="layer-mid">${doors}${prop}</g><g id="layer-front"></g><g id="hotspots">${hit}</g></svg>`;
 }
 return Object.freeze({contacts,grips,scene,markSnag});
})(ReturnedServings);
