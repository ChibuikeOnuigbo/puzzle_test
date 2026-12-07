/* Unregistered projection study for the physical pane and copper feet. */
"use strict";
const ColdGlassArt=(M=>{
 const P=(d,f,s="none",w=1,attrs="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${attrs}/>`;
 const E=(x,y,a,b,f,s="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const point=(back,u,v)=>{
   const wide=back?439:486;
   return [355+wide*u+(v-.5)*16,196+v*268+u*(back?24:-34)];
 };
 const poly=ps=>ps.map(([x,y],i)=>(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)).join("")+"Z";
 const band=(back,a,b,y=0,end=1)=>poly([point(back,a,y),point(back,b,y),point(back,b,end),point(back,a,end)]);
 const stops=Object.freeze([[0,445,555],[1,550,555],[2,655,555],[3,760,555]]),shelf=Object.freeze([[0,459,544],[1,581,544],[2,703,544],[3,825,544]]);
 const defs=q=>`<defs>
  <linearGradient id="cg-copper" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#6d4835"/><stop offset=".29" stop-color="#b37b55"/><stop offset=".53" stop-color="#846349"/><stop offset="1" stop-color="#342721"/></linearGradient>
  <linearGradient id="cg-glass" x1=".12" y1="0" x2=".87" y2="1"><stop stop-color="#3e4140"/><stop offset=".53" stop-color="#1c292a"/><stop offset=".89" stop-color="#273e48"/><stop offset="1" stop-color="#587887"/></linearGradient>
  <linearGradient id="cg-fog" x2="0" y2="1"><stop stop-color="#a9b0ac" stop-opacity=".55"/><stop offset=".72" stop-color="#a5b4b6" stop-opacity=".31"/><stop offset="1" stop-color="#80a8b6" stop-opacity=".16"/></linearGradient>
  <linearGradient id="cg-enamel" x2=".32" y2="1"><stop stop-color="#b1aa90"/><stop offset=".3" stop-color="#827b66"/><stop offset="1" stop-color="#4b4438"/></linearGradient>
  ${q==="low"?"":`<pattern id="cg-wet" width="214" height="179" patternUnits="userSpaceOnUse"><image href="art/wet-fixtures/bath-glazed-${q}.webp" width="214" height="179" preserveAspectRatio="none"/></pattern>
  <pattern id="cg-plaster" width="448" height="282" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="448" height="282" preserveAspectRatio="none"/></pattern>
  <pattern id="cg-oak" width="291" height="191" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="291" height="191" preserveAspectRatio="none"/></pattern>`}
  <linearGradient id="cg-drop-light" x1=".18" y1="0" x2=".26" y2="1"><stop stop-color="#d4c8a6" stop-opacity=".04"/><stop offset=".26" stop-color="#acbac1" stop-opacity=".78"/><stop offset=".83" stop-color="#638b98" stop-opacity=".55"/><stop offset="1" stop-color="#6190a0" stop-opacity=".18"/></linearGradient>
  <linearGradient id="cg-flow" x1=".1" y1="0" x2=".92" y2="1"><stop stop-color="#b1c0b9" stop-opacity=".79"/><stop offset=".48" stop-color="#528293" stop-opacity=".84"/><stop offset="1" stop-color="#334e5a" stop-opacity=".31"/></linearGradient>
  <radialGradient id="cg-contact"><stop stop-color="#131410" stop-opacity=".71"/><stop offset="1" stop-color="#131410" stop-opacity="0"/></radialGradient>
 </defs>`;
 function pane(e,s,q,motion=false){
   const mirror=s.view===1,frame=band(mirror,-.038,1.038,-.058,1.057),glass=band(mirror,0,1);
   const [leftX,leftY]=point(mirror,0,.5);
   const pins=s.seated?M.shape(M.pieces[s.piece],s.offset,s.flip):[],state=M.fogMask(s);
   const dry=e.dry,preview=state?.[dry]==="protected",wiped=(s.clear&(1<<s.view))!==0;
   let fog="";
   if(state)for(let i=0;i<8;i++){
    const v=M.ridge(s,i),part=state[v],x=i/8,r=(i+1)/8,cut=wiped&&preview&&v===dry;
    fog+=P(band(mirror,x,r),part==="wet"?"url(#cg-fog)":part==="protected"&&!cut?"#253033":"none","none",1,`data-cold-film="${part}"`);
    fog+=P(band(mirror,x,r,.34,.85),"none","none",1,`id="${id("wipe-"+i)}"`);
    if(part==="wet"&&q!=="low")fog+=`<g clip-path="url(#cg-wet-band-${i})">`+
     `<defs><clipPath id="cg-wet-band-${i}">${P(band(mirror,x+.009,r-.007),"#fff")}</clipPath></defs>`+
     Array.from({length:q==="high"?11:5},(_,j)=>{
     const at=(i+(15+j*19)%91/100)/8,[x0,y0]=point(mirror,at,.23+(j*31)%61/100);
     const mark=P(`M${x0.toFixed(1)} ${y0.toFixed(1)}q1.7 2 .4 ${3+j%4*2}`,"none","url(#cg-drop-light)",.92,`opacity=".${3+j%4}" data-cold-drip`);
     if(!motion||j%3===1)return mark;
     const offset=(j*3+i)%7/10,seconds=2.6+(i+j)%7*.22;
     return "<g>"+mark+`<animateTransform attributeName="transform" type="translate" values="0 -5;1 10;2 30" keyTimes="0;.54;1" dur="${seconds.toFixed(2)}s" begin="-${offset.toFixed(1)}s" repeatCount="indefinite" data-cold-moving-drop=""/>
       <animate attributeName="opacity" values="0;1;.72;0" keyTimes="0;.21;.69;1" dur="${seconds.toFixed(2)}s" begin="-${offset.toFixed(1)}s" repeatCount="indefinite"/></g>`;
    }).join("")+"</g>";
    if(cut){
      // The clear evidence is a few broken fingerprint ridges, not an
      // on-screen box telling the player which glass band they selected.
      const [u,v0]=point(mirror,(x+r)*.5,.56);
      fog+=`<g data-cold-result="" transform="translate(${u.toFixed(1)} ${v0.toFixed(1)}) rotate(${mirror?8:-8})">`
       +P("M-19-15q15-10 26-1 9 10 2 25-8 9-20 2-13-6-12-19Z","#263233","none",1,'opacity=".63"')
       +P("M-14 1q2-14 12-16 15-2 19 10m-30 11q7 9 14 7m-11-11q3-8 9-9 9-2 12 7m-17 5q5 1 6-4m-9 9 10 2m2-25 6 3","none","#b6aea0",1.35,'opacity=".69"')
       +"</g>";
    }
   }
   return `${defs(q)}<g data-cold-pane="${s.view}" pointer-events="none">`
    +E(623,609,343,51,"url(#cg-contact)")
    +P("M359 489l32 5-6 107-22 7Zm479 0 33-1-8 116-22 2Z","#4e4637","#281f1c",3.7)
    +P("M365 525l2 74m477-57 1 55","none","#968066",2.2,'opacity=".54"')
    +P("M311 449h582l-31 93q-119 55-519-3Z","url(#cg-enamel)","#3b342a",4)
    +(q!=="low"?P("M311 449h582l-31 93q-119 55-519-3Z","url(#cg-wet)","none",1,'opacity=".44" style="mix-blend-mode:soft-light"'):"")
    +P("M335 430 869 431 910 474 300 473Z","#a59879","#4a3e30",5)
    +P("M305 474h598l-17 18H321Z","url(#cg-enamel)","#504237",3)
    +P("M611 549h52v47q-4 15 24 15h16v19h-29q-64-2-63-39Z","#4f4034","#25201d",4)
    +'<g data-cold-faced style="transform-box:view-box;transform-origin:355px 330px">'
    +P(frame,"url(#cg-copper)","#342520",5)
    +`<defs><clipPath id="cg-wipe-field">${P(glass,"#fff")}</clipPath></defs>`
    +P(glass,"url(#cg-glass)","#423a2f",4)
    +(q!=="low"?P(glass,"url(#cg-wet)","none",1,'opacity=".32" style="mix-blend-mode:soft-light"'):"")
    +fog
    +[[-.020,-.027],[1.020,-.027],[-.020,1.026],[1.019,1.027],[.54,1.024]].map(([a,b])=>{
      const [x,y]=point(mirror,a,b);
      return E(x,y,7.4,7,"#776648","#332a20",2)+P(`M${x-3} ${y+2}l6-4`,"none","#d0aa7e",1.6);
    }).join("")
    +pins.map(p=>{const i=M.ridge(s,p),[x,y]=point(mirror,(i+.5)/8,.92);
      return P(`M${x-17} ${y+13}l10-19 24 2 3 17Z`,"url(#cg-copper)","#654832",2.2);}).join("")
    +"</g>"
    +[.08,.43,.80].map(d=>{const [x,y]=point(mirror,0,d);return P(`M${x-13} ${y-23}h15v43h-15q-3-15 0-43Z`,"url(#cg-copper)","#3d2b22",2.5)+P(`M${x-9} ${y-19}v35`,"none","#ad845b",1.6);}).join("")
    +P(`M${leftX-34} ${leftY+153}q70-8 138-8`,"none","#cfb192",1.9,'opacity=".58"')
    +"</g>";
 }
 const wood="#5c4535",metal="#5e5748";
 const id=n=>`v_coldglass-${n}`;
 const dark=(x,y,w,h)=>P(`M${x} ${y}h${w}v${h}h-${w}Z`,"#473c34","#322721",3.6);
 function pinBar(x,y,w,shape,selected=false){
   return P(`M${x} ${y}h${w}v11h-${w}Z`,selected?"#b89261":"url(#cg-copper)","#493327",2)
    +shape.map(j=>{const xx=x+9+(w-18)*j/7;return P(`M${xx-3} ${y+8}h8l-2 13h-6Z`,"#9d7959","#4a3728",1.5,`data-cold-tool-foot="${j}"`);}).join("");
 }
 function fitting(s,q,motion=false){
  const marked=s.seated;
  const feet=s.piece===null?[]:M.shape(M.pieces[s.piece],s.offset,s.flip);
  const rail=marked?"":P("M408 541h393l-14 49H418Z","url(#cg-copper)","#402f26",3)
    +P("M429 565h357","none","#422c23",7)
    +stops.map(([i,x,y])=>`<g id="${id("offset-"+i)}">${P(`M${x-20} ${y-8}h40v19h-40Z`,s.offset===i?"#b49265":"#72614a","#423125",2)}
      ${P(`M${x-13} ${y+3}h26`,"none","#b49b76",1.7)}</g>`).join("")
    +(s.piece===null?"":pinBar(448,571,306,feet,true));
  const base=P("M508 488h225v46H508Z","#4d4234","#322923",3)+P("M518 500h206m-190 13h148","none","#7f6a51",2);
  const pipes=P("M246 557v18q0 16 31 18l179-6q23-2 23-29v-14m-133 23v19q-2 17 29 15l123-5q24-2 24-28v-19","none","#2a2621",12)
    +P("M246 555v23q4 12 32 11l175-6q20-1 20-29m-128 13v19q3 13 32 11l120-6q22-1 22-24","none","#887153",3.6)
    +P("M457 566l25 2m22 6 26-1","none","#a18b6a",4);
  const cradle=E(617,672,258,26,"url(#cg-contact)")+
    P("M404 595h436l-24 63H423Z","url(#cg-copper)","#372a22",4)+
    P("M429 650h387l-9 12H435Z","#6e5441","#302822",2.4);
  const actions=`<g id="${id("flip")}">${P("M398 610q40-22 104 0v10q-51-18-95 2Z","url(#cg-copper)","#4d3526",5)}${E(403,617,9,7,"#c39b6c","#51352b",2)}</g>`
    +`<g id="${id(marked?"remove":"seat")}">${dark(727,602,112,43)}${P(marked?"M741 631v-12q38-21 82 0v12":"M741 617q43 16 82 0v12q-39 14-82 0Z","url(#cg-copper)","#8a724e",4)}</g>`;
  const chute=(i,x,y)=>`<g id="${id("feed-"+i)}" data-cold-feed="${i}">`
    +P(`M${x-26} ${y-12}h${42}l8 52-65 2Z`,"#565952","#242725",3)
    +P(`M${x-23} ${y-6}h33l3 20-50 2Z`,s.wet===i?"#668b97":"#45504b","#3a3530",2)
    +P(`M${x-28} ${y}h33m-42 10 22-2`,"none",s.wet===i?"#91b0b9":"#817972",1.25)
    +P(`M${x-10} ${y-38}v31m-19-26h38`,"none","#4b392e",8)
    +P(`M${x-21} ${y-34}h26`,"none","#a48661",3.2)+"</g>";
  function exposedFeed(i){
   if(s.wet!==i)return "";
   const x=i===0?476:522,y=516;
   const film=P(`M${x} ${y-16}q14-7 22-2 3 10 14 22l40 9q25 7 48 10l-8 7-66-2q-30-4-48-8l-35-12Z`,"url(#cg-flow)","none",1,'data-cold-flow="" opacity=".80"');
   if(!motion||q==="low")return film;
   return film+[0,1,2].map(n=>`<g><path d="M${x+11+n*7} ${y+1+n*3}l${7+n*5} 3" stroke="#b5d4d7" stroke-width="1.2" stroke-linecap="round" opacity=".66"/>
    <animateTransform attributeName="transform" type="translate" values="0 0;18 5;32 9" dur="${1.25+n*.16}s" repeatCount="indefinite" data-cold-feed-motion=""/>
    <animate attributeName="opacity" values="0;.68;0" dur="${1.25+n*.16}s" repeatCount="indefinite"/></g>`).join("");
  }
  const cloth=s.cloth?"":`<g id="${id("cloth")}">${P("M921 491q18-11 47 3l5 26-12 31-34-14-14-13Z","#9c9281","#56483b",3)}
    ${P("M933 501q9-7 19 3m-25 12 26 8m-25 1 19 7","none","#c0b19a",1.7)}</g>`;
  const turn=`<g id="${id("turn")}">${P("M860 331h57l18-26h22v13h-17l-18 28h-60Z","url(#cg-copper)","#3a2c20",3)}
    ${E(953,311,7,9,"#a98761","#584432",2)}${P("M874 334h38l15-17","none","#bf9b70",1.8)}</g>`;
  const proof=s.clear===3||s.filed?`<g id="${id("keep")}" data-cold-receipt="${s.filed?"filed":"ready"}">
   ${P("M500 615l101-20 61 10-64 46-101-8Z","#9c896e","#594331",3)}
   ${P("M521 622q21-9 48-3m-28 6 30-5m21 9 29-15m-42 27 28-10","none","#65594a",1.7)}</g>`:"";
  return pipes+base+exposedFeed(0)+exposedFeed(1)+cradle+rail+actions+chute(0,252,525)+chute(1,353,537)+cloth+turn+proof;
 }
 function toolShelf(e,s,q){
   const plaque=P("M364 186h529l-9 196-514 1Z","#372b24","#34251f",5)+P("M389 207h478v144H389Z","url(#cg-copper)","#816d52",2)
    +P("M408 288h438","none","#594538",8)+Array.from({length:8},(_,i)=>{
      const x=440+i*55;
      return E(x,289,10,8,e.guide.includes(i)?"#3a2b22":"#95785e","#64503a",1.7)+
       (e.guide.includes(i)?P(`M${x-8} 291q6 9 14 0`, "none","#caa275",2,`data-cold-seat-trace="${i}"`):"");
    }).join("");
   const legs=[386,885].map(x=>P(`M${x} 491h31l-4 114-21 2Z`,"url(#cg-copper)","#3c2b25",3)).join("");
   const bench=E(638,600,342,38,"url(#cg-contact)")+
    P("M376 439H900l35 53H348Z","#785b40","#493626",4)+P("M350 491h582v81H350Z","#4d382b","#2d2521",5)
    +(q!=="low"?P("M376 439H900l35 53H348Z","url(#cg-oak)","none",1,'opacity=".58" style="mix-blend-mode:soft-light"'):"")+legs
    +shelf.map(([i,x,y])=>`<g id="${id("piece-"+i)}" data-cold-piece="${i}">${P(`M${x-49} ${y-27}h98v39h-98Z`,"#3a2d26","#846d52",2)}
      ${pinBar(x-46,y-12,90,M.pieces[i],s.piece===i)}${P(`M${x-12} ${y-32}q6-14 12-2m0 3v14`,"none","#997f5e",2.2)}</g>`).join("");
   const vent=`<g data-cold-indicator="${e.feed}">${dark(943,222,221,263)}`+[0,1].map((i)=>{
    const x=989+i*77,c=i===e.feed;
    return P(`M${x-17} 257h34l25 170h-84Z`,c?"#536768":"#69533b","#2e2b26",4)+
      P(`M${x-7} 269q0 58-10 146m16-144q6 46 10 97`,"none",c?"#a9bbbb":"#988470",2,`opacity="${c?.76:.41}"`)+
      [0,1,2,3].map(j=>E(x-13+j*8,418+j%3*3,3,1.5,c?"#b0c8c1":"#ac9164")).join("");
    }).join("")+"</g>";
   return plaque+bench+vent;
 }
 function scene(kind,e,s,{door,hit,quality:q,motion=false}){
  const isBay=kind==="bay";
  const vignette=E(642,433,485,305,"url(#rsv-amber)");
  const layers=`<defs><linearGradient id="cg-wall" x2=".2" y2="1"><stop stop-color="#4c4940"/><stop offset="1" stop-color="#292e31"/></linearGradient>
    <linearGradient id="cg-floor" x2="0" y2="1"><stop stop-color="#645849"/><stop offset="1" stop-color="#282727"/></linearGradient>
    <radialGradient id="rsv-amber"><stop stop-color="#c49962" stop-opacity=".26"/><stop offset="1" stop-color="#c49962" stop-opacity="0"/></radialGradient></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-cold-room="${kind}" data-door-wall="58,85,1222,498">
    ${layers}${!isBay?defs(q):""}<g id="layer-back">
    ${P("M0 0H1280V720H0Z","#222523")}
    ${P("M58 87H1222V498H58Z","url(#cg-wall)")}
    ${q!=="low"?P("M58 87H1222V498H58Z","url(#cg-plaster)","none",1,'opacity=".44" style="mix-blend-mode:soft-light"'):""}
    ${P("M58 498h1164l58 221H0Z","url(#cg-floor)")}
    ${[523,565,621,689].map(y=>P(`M${58-(y-498)*.26} ${y}h${1164+(y-498)*.52}`,"none","#342e28",3)).join("")}
    ${[190,410,631,847,1080].map(x=>P(`M${x} 499 ${640+(x-640)*1.20} 720`,"none","#343235",3.2)).join("")}
    ${P("M58 347h1164m-1164 54h1164m-1164 57h1164","none","#2d2d2d",2.3)}
    ${q!=="low"?Array.from({length:50},(_,i)=>{const x=86+i*79%1110,y=107+i*29%366;return P(`M${x} ${y}l${4+i%13} ${i%3-1}`,"none",i%3?"#5a5749":"#303232",1.1,'opacity=".42"');}).join(""):""}
    ${isBay?'<g id="v_coldglass-native"><path d="M111 638h81l13 32H99Z" fill="#3b3930" stroke="#2d2b23" stroke-width="4"/><path d="M118 644h69m-76 18h84m-50-12h14l5 4-6 3h-12" fill="none" stroke="#988066" stroke-width="1.75"/></g>':""}
    ${vignette}${FixtureLight.hang("cg-"+kind,626,130,{roof:41,wide:.71,enamel:"#555344",spill:[628,486,215]})}</g>
    <g id="layer-mid">${door}${isBay?pane(e,s,q,motion)+fitting(s,q,motion):toolShelf(e,s,q)}</g><g id="layer-front"></g><g id="hotspots">${hit}</g></svg>`;
 }
 return Object.freeze({point,pane,stops,shelf,scene});
})(ColdGlass);
