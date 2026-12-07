/* Code-authored paper, press and room materials. The plate geometry is not
 * painted answer art: holes and quadrants are sampled from CreasedAddress. */
"use strict";
const CreasedAddressArt=(M=>{
 const pi=Math.PI;
 const P=(d,fill,stroke="none",sw=1,more="")=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${more}/>`;
 const E=(x,y,rx,ry,fill,stroke="none",sw=1,more="")=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${more}/>`;
 const box=(x,y,w,h,fill,stroke="none",sw=1,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const xy=(u,v,z=0)=>[420+29.6*u-4.7*v,309+19.1*v+1.06*u-29*z];
 const poly=points=>points.map(([x,y],i)=>(i?"L":"M")+x.toFixed(2)+" "+y.toFixed(2)).join("")+"Z";
 const unxy=(x,y)=>{
  const a=x-420,b=y-309,det=29.6*19.1+4.7*1.06;
  return [(19.1*a+4.7*b)/det,(29.6*b-1.06*a)/det];
 };
 const grade=q=>q==="high"?2:q==="medium"?1:0;
 const inks=["#735542","#8b7860","#655245"],paperTypes=["#c0a585","#aa957c","#9d8d70"],notch=[
  "M-27-19H27V18H-27v-14h7v-7h-7Z",
  "M-27-19H27V18H-27v-7h6v-5h-6V0h6v-5h-6Z",
  "M-19-19H27V18H-27V2Z",
 ];
 const mount=Object.freeze([[-1.91,-1.41],[.12,.38],[1.44,1.94]]);
 const pos=Object.freeze({witness:[600,216],pegBox:[575,555],press:[915,512],turn:[327,482],paperShelf:[480,645,812]});
 function definitions(q){
  const g=grade(q);
  return `<defs>
   <linearGradient id="ca-wall" x2=".18" y2="1"><stop stop-color="#725f4d"/><stop offset=".53" stop-color="#4e4742"/><stop offset="1" stop-color="#343836"/></linearGradient>
   <linearGradient id="ca-floor" x2="0" y2="1"><stop stop-color="#535048"/><stop offset="1" stop-color="#292827"/></linearGradient>
   <linearGradient id="ca-walnut" x2=".62" y2="1"><stop stop-color="#b99168"/><stop offset=".24" stop-color="#775838"/><stop offset=".55" stop-color="#89623a"/><stop offset="1" stop-color="#3e2a24"/></linearGradient>
   <linearGradient id="ca-rim" x2="0" y2="1"><stop stop-color="#b39261"/><stop offset=".25" stop-color="#5d5041"/><stop offset=".71" stop-color="#968263"/><stop offset="1" stop-color="#42352c"/></linearGradient>
   <linearGradient id="ca-tray" x2=".18" y2="1"><stop stop-color="#726b5a"/><stop offset=".61" stop-color="#454445"/><stop offset="1" stop-color="#302c2a"/></linearGradient>
   <radialGradient id="ca-light" cx=".43" cy=".45" r=".59"><stop stop-color="#eed8a9" stop-opacity=".20"/><stop offset=".63" stop-color="#bca478" stop-opacity=".045"/><stop offset="1" stop-color="#181a1b" stop-opacity=".70"/></radialGradient>
   <radialGradient id="ca-contact"><stop stop-color="#121315" stop-opacity=".72"/><stop offset=".7" stop-color="#171516" stop-opacity=".25"/><stop offset="1" stop-color="#171516" stop-opacity="0"/></radialGradient>
   ${g?`<pattern id="ca-mortar" width="1100" height="495" patternUnits="userSpaceOnUse" x="92" y="84"><image href="art/service-interiors/plaster-${q}.webp" width="1100" height="495" preserveAspectRatio="none"/></pattern>
   <pattern id="ca-timber-grain" width="657" height="220" patternUnits="userSpaceOnUse" x="326" y="385"><image href="art/service-interiors/wood-${q}.webp" width="657" height="220" preserveAspectRatio="none"/></pattern>`:""}
  </defs>`;
 }
 function grain(q,count=35){
  if(!grade(q))return "";
  return Array.from({length:grade(q)===2?count:Math.round(count*.45)},(_,i)=>{
   const y=524+i*37%58,x=315+i*197%478,len=23+i*113%178;
   return P(`M${x} ${y}q${len*.44} ${i%3-1} ${len} ${i%4-1.7}`,"none",i%3?"#bd976a":"#342821",i%8===0?1.6:.7,`opacity=".${2+i%4}"`);
  }).join("");
 }
 function stockMark(i,x,y,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})">${P(notch[i],"#ad9875","#5e4a35",2.2)}
 ${P("M-10 -13q16 5 29 2m-26 19q10-2 14 1","none","#715b42",1.2,'opacity=".59"')}</g>`;}
 function bench(q){
  return E(633,648,379,46,"url(#ca-contact)")+P("M324 454h615l94 104H247Z","url(#ca-walnut)","#392d25",7)
    +P("M250 554h779v31l-18 11H266Z","url(#ca-walnut)","#2b231f",5)
    +(grade(q)?P("M256 556h769v28l-18 8H267Z","url(#ca-timber-grain)","none",1,'opacity=".54" style="mix-blend-mode:soft-light"'):"")
    +grain(q,56)
    +P("M280 587H322L308 658H281Zm681 0h37v72h-27Z","url(#ca-walnut)","#32261f",4.4)
    +P("M297 613H978v15H296Z","#5c4734","#352923",3)
    +P("M286 650h23m666 0h22","none","#9b7a57",2.3)
    +P("M269 570h730","none","#ca9f72",2,'opacity=".38"');
 }
 function laminate(s,a,b){
  if(s.stock===null)return "";
  const Q=M.quadrants(s,a,b),q=Q.map(({corners,order},i)=>P(poly(corners.map(p=>xy(...p))),
     order<0?inks[s.stock]:paperTypes[s.stock],"#60513c",2.1,`data-ca-panel="${i}" opacity=".${order===0?99:95}"`)).join("");
  const marks=M.stamps(s.stock,s.reverse,s.x,s.y,a,b).map((p,i)=>{
   const [x,y]=xy(...p);
   return E(x,y,5.4,4.2,"#3a3432","#d5bf93",1.4,`data-ca-moving-hole="${i}"`);
  }).join("");
  return q+marks;
 }
 function mountedSlate(e,q){
  const x=515,y=145,g=grade(q);
  const rim=box(x,y,267,121,"url(#ca-walnut)","#2c201b",4,2)
    +box(x+10,y+10,247,101,"#4a4638","#b49873",1.8,1)+box(x+18,y+18,231,85,"#a58d6c","#302923",2);
  const location=e.witness.map(([u,v],i)=>E(x+68+u*15,y+25+v*10.3,4.9,4.6,"#4e4235","#d0b293",1.75,`data-ca-target="${i}" data-ca-peg="${u},${v}"`)).join("");
  const hardware=[x+16,x+251].map(a=>E(a,y+12,3,2.6,"#b7a491","#3e342a",.85)+E(a,y+109,3,2.6,"#b7a491","#3e342a",.85)).join("");
  return `<g data-ca-die="" data-ca-edge="${e.stock}">${rim}${location}${stockMark(e.stock,x+222,y+59,.66)}${hardware}
   ${g?P(`M${x+22} ${y+97}h55m109 0h47`,"none","#79614a",.8,'opacity=".68"'):""}</g>`;
 }
 function furnish(e,s,q){
  const x=M.rails[s.x],y=M.rails[s.y],ax=s.folds&1?pi:0,ay=s.folds&2?pi:0;
  const plate=[[-.45,-.40],[12.55,-.38],[12.55,12.62],[-.46,12.62]].map(([u,v])=>xy(u,v));
  const track=(x0,y0,x1,y1)=>P(`M${xy(x0,y0)}L${xy(x1,y1)}`,"none","#a38660",4.4)+P(`M${xy(x0,y0)}L${xy(x1,y1)}`,"none","#302720",1.3);
  const pin=(u,v,i)=>{const [cx,cy]=xy(u,v);return E(cx,cy,7.3,5.5,"#9c754a","#402f26",2.36,`data-ca-seating-peg="${i}"`)+E(cx,cy-2,3.5,2.4,"#c5a985");};
  const railMarks=M.rails.map((r,i)=>{
   const [X,Y]=xy(r,-.94),[U,V]=xy(13.2,r);
   return E(X,Y,5.2,3.9,i===s.x?"#b1976b":"#4d432f","#a88454",1.2)+E(U,V,5.2,3.9,i===s.y?"#b1976b":"#4d432f","#a88454",1.2);
  }).join("");
  const arm=(u,v,moved)=>{const [x,y]=xy(u,v);return P(`M${x-24} ${y-5}h47l9 16h-50Z`,"url(#ca-rim)","#33271f",2.7)+E(x,y-9,13.5,moved?5:7,"#a5895f","#45332a",2);};
  return mountedSlate(e,q)+bench(q)
   +P(poly(plate),"url(#ca-tray)","#312a22",4)
   +railMarks+track(x,-.6,x,12.38)+track(0,y,12.20,y)
   +e.witness.map(([u,v],i)=>pin(u,v,i)).join("")
   +`<g data-ca-fold-layer="" data-ca-fold-bits="${s.folds}">${laminate(s,ax,ay)}</g>`
   +(s.stock!==null&&!s.pressed&&!s.filed?P(poly(plate),"transparent","none",1,'data-ca-drag-field="" aria-hidden="true" pointer-events="all"'):"")
   +(s.pressed?e.witness.map(([u,v],i)=>pin(u,v,i)).join(""):"")
   +arm(x,12.80,!!(s.folds&1))+arm(-.78,y,!!(s.folds&2))
   +`<g transform="translate(${pos.press.join(" ")})" data-ca-press="">`
   +P("M-60 19L42 18l29 41H-70Z","url(#ca-rim)","#302725",3.7)+E(-29,20,11.5,10,"#ad9167","#3f2f28",3)
   +`<g transform="rotate(${s.pressed?32:-25} -29 21)">`
   +P("M-31 15l69-2 5 11-70 5Z","#8f734b","#443126",3.1)+P("M26 9h28l5 19-29 4Z","#61503d","#362922",2.35)
   +"</g></g>"
   +(s.pressed?P("M456 597l72-4 24 19-68 17-31-9Z","#c3a880","#5b4634",2,'data-ca-filed-strip=""'):"")
   +P("M315 474l21 0-6-6m6 6-6 7m-16 9l21 0-6-6","none","#b39264",2.3);
 }
 function shelf(e,s,q){
  const g=grade(q);
  let out=mountedSlate(e,q)+E(642,614,351,33,"url(#ca-contact)")
   +P("M354 467h574l30 28H328Z","url(#ca-walnut)","#3b2c25",4)
   +P("M332 494h624v24h-624Z","url(#ca-walnut)","#32261f",4)
   +P("M361 518h34v105h-27Zm550 0h29v105h-28Z","url(#ca-walnut)","#342820",3);
  out+=pos.paperShelf.map((x,i)=>{
   const yaw=[-6,3,6][i],y=446+i%2*3;
   const s0=box(-67,23,134,13,"#695138","#382d21",2.3,1);
   if(s.stock===i)return `<g transform="translate(${x} ${y}) rotate(${yaw})">${s0}${stockMark(i,0,-11,.53)}${P("M-62 25h125","none","#a4815c",1.75)}</g>`;
   let scrap=P("M-55-26l95-4 13 15 4 35h-102l-8-9-4-20Z",paperTypes[i],"#4e3f32",2.35)
    +P("M-46-17h68m-64 7 18 1m6 2 47-1","none","#84694c",1.1,'opacity=".64"')
    +stockMark(i,18,7,.43);
   if(g)for(let k=0;k<(g===2?14:7);k++)scrap+=E(-42+k*38%84,-22+k*17%34,.63,.41,inks[i],"none",1,'opacity=".48"');
   return `<g transform="translate(${x} ${y}) rotate(${yaw})" data-ca-stock="${i}">${s0}${scrap}</g>`;
  }).join("");
  return out;
 }
 function trimmings(x,y,dress,q){
  const near=grade(q),f=dress==="loose",orphan=dress==="clean";
  const bits=orphan?1:f?(near===2?23:11):near?6:3;
  const paper=Array.from({length:bits},(_,i)=>{
   const dx=f?(i*43%139)-46:(i*21%57)-33,dy=f?i*19%31-3:10+i*7%12;
   const ink=["#a89471","#785f49","#9c8161","#655851"][i%4];
   return P(`M${dx} ${dy}l${5+i%11} -${3+i%5} ${5-i%3} ${5+i%4}-${7+i%7} ${5-i%4}Z`,ink,"#433934",.8);
  }).join("");
  return `<g id="v_ca-trimmings" transform="translate(${x} ${y})" data-ca-cleanliness="${dress}" pointer-events="none">
   ${E(13,22,73,16,"url(#ca-contact)")}
   ${P(f?"M-42 21l16-21 80 12 2 13Z":"M-44 5h81l23 18H-49Z","url(#ca-walnut)","#463426",2.8)}
   ${P(f?"M-31 18l10-14 63 11 6 8Z":"M-33 9h68l16 11H-40Z","#4e3e34","#947452",1.2)}
   <g data-ca-trimmings="">${paper}</g></g>`;
 }
 function rejects(q){
  const g=grade(q);
  return `<g id="v_ca-rejections" data-ca-rejections="" transform="translate(324 637)">
    ${E(-3,33,94,22,"url(#ca-contact)")}
    ${P("M-47 38q10-18 21-12l20 22q35-12 50 1l-36 7-28-4Z","#542d25","none",1,'opacity=".76"')}
    ${P("M-76 18l25-29 97 2 25 31-4 15-144-3Z","url(#ca-walnut)","#352c25",2.7)}
    ${P("M-71 22H67m-129-5L-43-8m12 26 5-24m37 27-4-27m40 27-16-29","none","#342821",2.8)}
    ${P("M-73 33l14 1-2 12h-15Zm117 3 15-1 3 10H47Z","#544231","#302821",2)}
    ${[[20,-18,28],[-35,-8,26],[-3,4,24]].map(([x,y,n],i)=>`<g transform="translate(${x} ${y})">
      ${P(`M-${n} -8l10-8h${n*2-18}l8 9v15h-${n*2}Z`,"#826348","#47362c",1.8)}
      ${P(`M-${n-2} -7l6-7h${n*2-12}l6 7Z`,"#a38a65")}
      ${P(`M-${n-2} 3q15 3 22 1t${n} 0v3h-${n*2-4}Z`,"#63382f")}
      ${P(`M-${n-3} -3l${n*2-8} 1m-${n*2-7} 3h${n*2-8}`,"none","#b59269",.8)}
      ${P("M-4-6l4-9 5 1-4 8v13h-5Z","#413126","#6b4631",.7)}
      ${g?P(`M-${n-3} 5h${n-5}m8-9h${n-8}`,"none","#ab835c",.65):""}</g>`).join("")}
    ${g?P("M-18 53l6-4 4 4-3 3Zm50-8 8-3 3 5-7 3Zm-59-4-7 4-6-2 4-3Z","#73433a"):''}</g>`;
 }
 function scene(kind,e,s,{door="",side="",hot="",q="high",dress="tray"}={}){
  const g=grade(q),drawer=kind==="stock",lightX=drawer?683:631;
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
   ${definitions(q)}
   <g id="layer-back"><rect width="1280" height="720" fill="#252627"/>
    ${P("M93 109h1094v416H93Z","url(#ca-wall)")}
    ${g?P("M93 109h1094v416H93Z","url(#ca-mortar)","none",1,'opacity=".58" style="mix-blend-mode:soft-light"'):""}
    ${P("M93 521h1094l93 199H0Z","url(#ca-floor)")}
    ${P("M91 510h1094v14H91Z","#493a30","#292221",2)}
    ${P("M0 0h1280l-93 109H93Z","#30292b")}
    ${P("M94 114h1092M105 168h1067","none","#4f3f36",3.8,'opacity=".68"')}
    ${P("M231 525l-86 195m285-195-68 195m238-195-11 195m177-195 59 195m90-195 111 195m-942-142h1160M33 653h1210","none","#262628",3)}
    ${P("M267 326V156h125v-12h350","none","#645446",7.2,'opacity=".71"')}
    ${P("M267 319V156h125v-12h350","none","#b39064",1.2,'opacity=".37"')}
    ${P(`M${lightX} 56v66m-11 0h22l13 18h-48Z`,"#725d45","#2e2620",4.2)}
    ${E(lightX,140,25,6,"#ad8c5b","#3c3027",2.2)+E(lightX,140,17,4.4,"#e5bd82")}
    ${P("M0 0H1280V720H0Z","url(#ca-light)")}
    ${door}${side}</g>
   <g id="layer-front"><g id="ca-work">${drawer?shelf(e,s,q):furnish(e,s,q)}</g>${drawer?"":rejects(q)}${trimmings(drawer?970:1021,643,dress,q)}
    <g transform="translate(${drawer?1075:171} 610)" pointer-events="none">
    ${P("M-43 20l12-42h62l15 42Z","#41382e","#6d5b4a",2.1)}
    ${P("M-17 10l11-6H9l-12 6Zm9-9L2-5h15l-11 6Z","#c9ab79","none",1,'opacity=".82"')}</g></g>
   <g id="hotspots">${hot}</g></svg>`;
 }
 return Object.freeze({xy,unxy,notch,pos,scene,laminate});
})(CreasedAddress);
