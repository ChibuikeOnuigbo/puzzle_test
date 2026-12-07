/* Original iron, linen and ward projection. Passages and bedding share the room floor. */
"use strict";
const EmptyCotArt=(C=>{
 const P=(d,f,st="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const R=(x,y,w,h,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const E=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const hex=["#baa37c","#ae9479","#bdab92"], beds=[412,658,904];
 const wall=[109,66,1171,527],left=[137,225,135,302],right=[1009,211,136,316];
 const arch=(id,to,[x,y,w,h],passive)=>`<g id="v_${id}" data-wall-frame="${[x,y,w,h]}"><defs><clipPath id="cut-${id}">${R(x+13,y+13,w-26,h-13,"#fff")}</clipPath></defs>
   ${R(x+1,y,w-2,h,"#4c473a","#262623",5)}${R(x+8,y+7,w-16,h-7,"#46382f","#9a8668",2)}
   ${R(x+13,y+13,w-26,h-13,"#201e21")}
   ${passive?"":DoorwayView.slot(to,{x:x+13,y:y+13,width:w-26,height:h-13},{cut:"cut-"+id})}
   ${P(`M${x+11} ${y+h-2}h${w-22}`,"none","#988469",3)}${P(`M${x+1} ${y+h+1}h${w-2}`,"none","#222125",3)}</g>`;
 const nick=(kind,x,y,inFloor=false)=>{
   const ink=inFloor?"#8a6e57":hex[kind],cut=inFloor?"#c2ae8b":"#292729";
   const base=E(x,y,12,8.5,ink);
   const d=[`M${x-4} ${y-5}v10m7-10v10`,`M${x-7} ${y+4}l13-8`,`M${x-3} ${y}a3 3 0 1 0 6 0 3 3 0 1 0-6 0`][kind];
   return base+P(d,"none",cut,2.3);
 };
 function hingeGroup(open,move,quality){
   const detail=quality!=="low";
   const fy=open?-.84:.86, travel=.44, inside=open?"url(#cot-underside)":"url(#cot-linen)";
   // The axle remains on the rear uprights. Only the depth of the hinged
   // assembly foreshortens; the two rails at the sides do not slide.
   return `<g data-cot-hinge transform="scale(1 ${fy})">
      ${move?`<animateTransform attributeName="transform" type="scale" values="1 .86;1 .26;1 -.39;1 -.84" keyTimes="0;.27;.68;1" dur="${travel}s" fill="freeze"/>`:""}
      ${P("M-78 0h156l22 99q-1 11-15 11H-85q-14 0-15-11Z",inside,"#2b2d2c",5)}
      ${open?P("M-67 14h134l18 75H-85Z","none","#777063",2.1)+[22,44,66,88].map(i=>P(`M-79 ${i}h158`,"none","#35332a",4)).join(""):
       `<g clip-path="url(#cot-linen-clip)">${[-70,-48,-25,4,28,54,73].map((i,j)=>P(`M${i} 1q${j%2?7:-5} 51 ${j%2?12:-8} 107`,"none",j%2?"#637467":"#52635a",j%2?2:1.1)).join("")}
       ${detail?`<image href="assets/art/empty-cot/linen-${quality}.webp" x="-100" y="0" width="200" height="112" preserveAspectRatio="none" opacity=".69" style="mix-blend-mode:multiply"/>`+
        R(-100,0,200,112,"url(#cot-ticking)").replace("/>",' opacity=".23" style="mix-blend-mode:overlay"/>'):""}
       ${P("M-110 77q65-20 129-6t91 4v38H-110Z","#737466","none")}
       ${P("M-110 76q62-20 123-6t97 4","none","#ada58e",2.5)}
       ${P("M-55 22l29-13 19 3m38 5 25 4m-69 76 49-4 19 5","none","#a7ac8f",1.35)}</g>`}
      ${P("M-91 95q95 6 182 0","none","#afa083",2)}
    </g>`;
 }
 function cot(x,i,pair,state,quality,moving){
   const open=state.folded===i,detail=quality!=="low";
   const caster=(j,pos)=>`<g id="v_cot-brake-${i}-${j}" data-cot-brake="${i},${j}" role="img" aria-label="Cot ${i+1}, ${j?"right":"left"} shoe: ${C.names[pair[j]]}">
    ${P(`M${pos} 115v14`,"none","#2d2724",7)}
    ${E(pos,137,17,12,"#211f20")}${nick(pair[j],pos,137)}
    ${P(`M${pos-12} 121h24`,"none","#9e7957",3.1)}
   </g>`;
   return `<g data-cot-frame="${i}" transform="translate(${x} 379)">
    ${E(4,142,109,15,"url(#cot-shadow)")}
    ${P("M-75 40v71m150-71v71m-163-53v75m176-75v75","none","#212426",10)}
    ${P("M-75 45v65m150-65v65m-163-50v68m176-68v68","none","#6b6b5f",3.1)}
    ${P("M-79 19v-56q0-14 13-14H67q12 0 12 14v57m-132-64v59m26-59v59m27-59v59m28-59v59m26-59v59","none","#222528",7)}
    ${P("M-80 15v-52q0-14 13-14H67q12 0 12 14v52m-145-61 29 1m53-1 44 1","none","#77786b",2.7)}
    ${hingeGroup(open,moving&&open,quality)}
    ${P("M-82 48l-12 44h188L81 48M-94 92h188","none","#222424",7)}
    ${P("M-89 88l22-1m32 1h45m23 0h52","none","#666152",1.4)}
    ${R(-27,85,55,15,"#4d4b3e","#212222",1.4)}
    ${P("M-20 92h42m-35 3 7 1 9-1 5 1","none","#716457",.9)}
    ${E(-22,92.5,1.5,1.15,"#a58a63")}${E(23,92.5,1.5,1.15,"#a58a63")}
    ${detail?[-1,1].map(k=>Array.from({length:quality==="high"?11:5},(_,j)=>{
      const x=k*(36+j*7%56),y=89+j%3;
      return P(`M${x} ${y}l${j%3+1} ${j%2}`,"none",j%4===0?"#99836c":"#5e4438",j%3*.26+.6);
    }).join("")).join(""):""}
    ${E(-80,4,6.5,5.5,"#9c855e")}${E(80,4,6.5,5.5,"#9c855e")}
    ${caster(0,-82)}${caster(1,82)}
    ${open&&!state.filed?`<g id="v_cot-paper" transform="translate(0 -44)">${P("M-24-15l47 4-2 29-46-3Z","#c9b492","#5f4f40",2)}
       ${P("M-18-8h34m-33 6h26m-27 6h29","none","#786453",1)}
       ${P("M-22 10c15-5 24 4 45 2","none","#945e48",2)}
       ${moving?'<animate attributeName="opacity" values="0;0;1" keyTimes="0;.72;1" dur=".44s" fill="freeze"/>':""}</g>`:""}
    </g>`;
 }
 function shell(id,quality,content,spots){
   const fine=quality!=="low";
   const tile=fine?`<image href="art/service-interiors/wet-stone-${quality}.webp" x="0" y="527" width="1280" height="193" preserveAspectRatio="none" clip-path="url(#cot-floor-cut)" opacity=".27"/>`:"";
   const floor="M109 527h1062l109 193H0Z";
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-cot-room="${id}" data-door-wall="${wall}">
   <defs>
    <clipPath id="cot-floor-cut"><path d="${floor}"/></clipPath>
    <clipPath id="cot-linen-clip"><path d="M-78 0h156l22 103q-1 7-14 7H-86q-13 0-14-7Z"/></clipPath>
    <linearGradient id="cot-wall" x2="13%" y2="100%"><stop stop-color="#515752"/><stop offset="1" stop-color="#26292a"/></linearGradient>
    <linearGradient id="cot-floor" x2="4%" y2="100%"><stop stop-color="#555044"/><stop offset="1" stop-color="#292927"/></linearGradient>
    <linearGradient id="cot-linen" x2="0%" y2="100%"><stop stop-color="#7b8175"/><stop offset=".4" stop-color="#aaab91"/><stop offset="1" stop-color="#4d554a"/></linearGradient>
    <linearGradient id="cot-underside" x2="0%" y2="100%"><stop stop-color="#77715c"/><stop offset=".63" stop-color="#555041"/><stop offset="1" stop-color="#3b3a30"/></linearGradient>
    <linearGradient id="cot-enamel-glaze" x2="0%" y2="100%"><stop stop-color="#9ea2a0"/><stop offset=".48" stop-color="#76a0a1"/><stop offset="1" stop-color="#3c5259"/></linearGradient>
    <linearGradient id="cot-drop-cloth" x2="12%" y2="100%"><stop stop-color="#bdab8c"/><stop offset=".62" stop-color="#aa9a7d"/><stop offset="1" stop-color="#7b6d55"/></linearGradient>
    <radialGradient id="cot-shadow"><stop stop-color="#19191a" stop-opacity=".78"/><stop offset="1" stop-color="#19191a" stop-opacity="0"/></radialGradient>
    <radialGradient id="cot-window"><stop stop-color="#99aba5" stop-opacity=".36"/><stop offset="1" stop-color="#a8b9b3" stop-opacity="0"/></radialGradient>
    ${fine?'<pattern id="cot-ticking" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M1 0v9M4 0v9M7 0v9M0 3h9M0 6h9" stroke="#332e25" stroke-width=".35" opacity=".7"/></pattern>':""}
   </defs><g id="layer-back">${R(0,0,1280,720,"#272a2b")}
    ${P("M0 0l109 66h1062l109-66ZM109 66h1062v461H109Z","url(#cot-wall)")}
    ${fine?`<image href="assets/textures/basement-security/paint.webp" x="109" y="66" width="1062" height="461" preserveAspectRatio="none" opacity=".28" style="mix-blend-mode:overlay"/>`:""}
    ${P("M118 495q105 6 201-4t172 2 183 4 193-4 193 4h88v20H118Z","#363738").replace("/>",' opacity=".68"/>')}
    ${P("M263 165q29-7 41 12 14 14 9 75h-48Zm460 87q-3-25 29-30l32 12v29Z","#796b51").replace("/>",' opacity=".12"/>')}
    ${P(floor,"url(#cot-floor)")}${tile}
    ${P("M109 527h1062M80 580h1120M32 650h1216M325 527l-100 193m279-193-24 193m288-193 31 193m177-193 83 193","none","#262728",2.2)}
    ${P("M109 517h1062","none","#5d5648",8)}
    ${E(638,307,405,264,"url(#cot-window)")}
    ${[277,398,526,656,781,907,1004].map((x,i)=>P(`M${x} ${123+i%4*16}v${29+i%4*23}`,"none",fine?"#777264":"#58584d",.65)).join("")}
   </g><g id="layer-mid">${content}</g><g id="layer-front"></g><g id="hotspots">${spots}</g></svg>`;
 }
 function ward(e,s,hs,q,passive=false,moving=false){
   const frame=(id,room,rect)=>arch(id,room,rect,passive);
   let hot="", bodies="";
   for(const [i,x] of beds.entries()){
     bodies+=cot(x,i,e.positions[i],s,q,moving);
     if(s.folded===null)for(const side of [0,1]){
       const label=(side?"Right":"Left")+" catch, cot "+(i+1)+" ("+C.names[e.positions[i][side]]+")";
       hot+=hs(`cot-brake-${i}-${side}`,x+(side?57:-106),472,48,63,label,`v_cot-brake-${i}-${side}`);
     }
   }
   if(s.folded!==null&&!s.filed)hot+=hs("cot-paper",beds[s.folded]-37,309,74,52,"Take the transfer order strapped under this cot","v_cot-paper");
   return shell(C.ward,q,frame("cot-out",C.home,left)+frame("cot-wash",C.bay,right)+
    FixtureLight.hang("cot-enamel",673,144,{roof:53,wide:.87,enamel:"#51584b",spill:[673,520,315]})+bodies,
    passive?"":hs("cot-out",...left,"Step back into the Night Room","v_cot-out")+
      hs("cot-wash",...right,"Enter the neighbouring wash bay","v_cot-wash")+hot);
 }
 function wash(e,hs,q,passive=false){
   const x=[495,752],y=[565,565];
   const track=x.map((u,i)=>{
     const skid=i===e.side;
     return `<g data-cot-imprint="${i}" role="img" aria-label="${i?"Right":"Left"} floor print: ${C.names[e.marks[i]]}; ${skid?"long skid before the stop":"no skid, fixed pivot"}">
       ${skid?P(`M${u-8} ${y[i]+1}q-26 29 -46 47m54-47q-18 26-30 49`,"none","#886954",3.9):E(u,y[i],20,11,"#998668")}
       ${nick(e.marks[i],u,y[i],true)}
     </g>`;
   }).join("");
   const bench=E(618,525,275,24,"url(#cot-shadow)")+
     P("M376 492h45m400 0h35M438 401v102l24 16m362-132v98l11 10","none","#373131",7)+
     P("M385 365h425l60 29H343Z","#615140","#322e2a",3)+P("M349 395h516v15H349Z","#423930","#2b2628",3)+
     P("M368 408v100m477-100v100m-477-20h477","none","#4e4636",11)+
     P("M392 382l64-6m157 15h68m83-8 57 2m-434 104h119m219 0h49","none","#827155",1.15)+
     P("M444 369q-4 14 34 24h112q31-7 35-25Z","url(#cot-enamel-glaze)","#302e31",3)+E(535,368,91,14,"#9aa3a0")+
     E(535,369,80,10,"#293f44")+E(532,369,72,6,"#4a686b")+
     P("M482 369q36-7 88 0m-45 3q27 2 47-2","none","#86a4a0",1.25)+
     P("M599 359v-30q0-13-17-13-14 0-15 14","none","#302b28",7)+
     P("M599 355v-25q0-13-17-13-14 0-15 13","none","#9b977d",3.2)+
     P("M675 377q45-10 85-15l36 9-90 19Z","#83806c","#4a463e",2)+
     P("M691 378q30-9 68-9l24 1m-64 11 46-4","none","#a8a284",1.6);
   return shell(C.bay,q,arch("cot-back",C.ward,left,passive)+
     FixtureLight.hang("cot-wash-lamp",617,142,{roof:60,wide:.86,enamel:"#55635f",spill:[617,552,272]})+bench+
     P("M393 533q216-14 430-5l28 94-26-1-29 7-13-4-47 8q-177 7-391-8l10-19 13-13 4-16 12-18Z","url(#cot-drop-cloth)","#625b4c",2.4)+
     P("M399 548l416-6m-444 68 461-3M410 542q-18 30-26 66m421-72 21 72","none","#867c66",1.5)+
     P("M379 588q29-18 50-1l10 9-13 8-32-3Zm393-51q23-4 36 7l12 16-14 6-5-10-16-6Z","#715145").replace("/>",' opacity=".39"/>')+
     P("M809 603l8 5 13-3m-424-13l14-4 17 3","none","#7e614b",.65)+track+ColdHandoffRoom.homeArt(passive),
     passive?"":hs("cot-back",...left,"Return to the iron cots","v_cot-back")+ColdHandoffRoom.homeSpot(hs));
 }
 return {ward,wash};
})(EmptyCot);
