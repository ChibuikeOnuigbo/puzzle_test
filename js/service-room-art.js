/* Hand-built, front-elevation service interiors. Surfaces never own hotspots. */
"use strict";
const ServiceRoomArt=(()=>{
  const wall=(wash)=>wash?"28,88,1252,491":"28,88,1252,538";
  const rect=(x,y,w,h,paint,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${paint}" ${extra}/>`;
  function gradient(id,stops,radial=false){
    const tag=radial?"radialGradient":"linearGradient";
    return `<${tag} id="srv-${id}" ${radial?"":'x2="0" y2="1"'}>${stops.map(([at,c,o])=>`<stop offset="${at}" stop-color="${c}" stop-opacity="${o??1}"/>`).join("")}</${tag}>`;
  }
  const paint=id=>`url(#srv-${id})`;
  function pattern(id,url,w,h){
    return `<pattern id="srv-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><image href="${url}" width="${w}" height="${h}" preserveAspectRatio="none"/></pattern>`;
  }
  function backdrop(wash,quality){
    const floor=wash?491:538, xLamp=wash?647:754, litY=wash?372:415, textured=quality!=="low", high=quality==="high";
    const wet=wash?"M272 620q92-8 191 2t109 27q-99 18-203 3t-97-32Zm553-3q72-14 173 6t104 25q-98 6-175-5t-102-26Z":"M236 586q91-10 178 12t123 28q-105 12-182-5t-119-35Zm750 52q80-6 129 19l-109 3Z";
    const tiles=wash?Array.from({length:7},(_,i)=>{
      const y=166+i*46, mid=i%2?40:0;
      return `<path d="M28 ${y}h1224" stroke="#151e1f" stroke-width="2"/><path d="M28 ${y+2}h1224" stroke="#9a9d80" opacity=".29"/><path d="${Array.from({length:15},(_,j)=>`M${50+80*j+mid} ${y}v46`).join("")}" fill="none" stroke="#202a2a" stroke-width="2"/>`;
    }).join(""):"";
    const rag=high?Array.from({length:27},(_,i)=>{
      const x=37+(i*229)%1181,y=109+(i*67)%(floor-124);
      return `<path d="M${x} ${y}q${i%5-2} 9 1 ${8+i%29}" stroke="${i%3?"#161b19":"#a09376"}" opacity=".23"/>`;
    }).join(""):"";
    return `<g pointer-events="none" data-service-backdrop="${wash?"wash":"shed"}" data-service-tier="${quality}">
      <defs>
        ${gradient("room",wash?[[0,"#303b37"],[.44,"#57645b"],[1,"#303d37"]]:[[0,"#4d4740"],[.55,"#746553"],[1,"#393b34"]])}
        ${gradient("floor",[[0,"#333431"],[.5,"#45463c"],[1,"#252524"]])}
        ${gradient("shade",[[0,"#161514",.9],[1,"#151819",.04]])}
        ${gradient("metal",[[0,"#444e42"],[.29,"#9c9b78"],[.5,"#59644e"],[.83,"#212b29"],[1,"#515e4c"]])}
        ${gradient("pool",[[0,"#edbd7a",.27],[.62,"#db9d57",.13],[1,"#bb7951",0]],true)}
        ${gradient("water",[[0,"#252c2b"],[.55,"#858979"],[.7,"#414e4e"],[1,"#1c2525"]])}
        ${gradient("lip",[[0,"#b4ab8d"],[.25,"#788175"],[.62,"#45544e"],[1,"#27342f"]])}
        ${gradient("wood",[[0,"#695748"],[.28,"#4b3930"],[1,"#211d1c"]])}
        ${gradient("paper",[[0,"#c5b99d"],[.65,"#aa987a"],[1,"#72614a"]])}
        ${gradient("depth",[[0,"#111619"],[.64,"#333b37"],[1,"#726957"]])}
        ${textured?pattern("wall",wash?`art/wet-fixtures/bath-glazed-${quality}.webp`:`art/service-interiors/plaster-${quality}.webp`,wash?240:460,wash?138:274)+pattern("floor-detail",`art/service-interiors/wet-stone-${quality}.webp`,336,201)+pattern("grit",`art/service-interiors/${wash?"plaster":"wood"}-${quality}.webp`,187,127):""}
        <clipPath id="srv-floor-cut"><path d="M28 ${floor}h1224l28 172v57H0v-57Z"/></clipPath>
      </defs>
      ${rect(0,0,1280,720,"#232726")}
      <path d="M0 0l28 88h1224l28-88Z" fill="#292523"/><path d="M0 0l28 88v${floor-88}L0 720Zm1280 0-28 88v${floor-88}l28 ${720-floor}Z" fill="#2c302c"/>
      ${rect(28,88,1224,floor-88,paint("room"))}
      ${textured?rect(28,88,1224,floor-88,paint("wall"),'opacity=".66" style="mix-blend-mode:soft-light"'):""}
      ${tiles}
      <path d="M29 ${floor-10}H1251v11H29Z" fill="#2e322d"/><path d="M29 ${floor-9}H1251" stroke="#777364" opacity=".47"/>
      <g clip-path="url(#srv-floor-cut)">
        ${rect(0,floor,1280,720-floor,paint("floor"))}
        ${textured?rect(0,floor,1280,720-floor,paint("floor-detail"),'opacity=".57" style="mix-blend-mode:soft-light" data-service-floor-texture'):""}
        <path d="M0 ${floor+37}h1280M0 ${floor+90}h1280M0 ${floor+156}h1280M260 ${floor} 119 720m329-${720-floor}-66 ${720-floor}m440-${720-floor} 66 ${720-floor}m118-${720-floor} 142 ${720-floor}" fill="none" stroke="#202322" stroke-width="3"/>
        <path d="${wet}" fill="${paint("water")}" opacity=".60" data-service-puddle/>
        ${high?`<clipPath id="srv-puddle-cut"><path d="${wet}"/></clipPath>
        <ellipse cx="${xLamp-139}" cy="${floor+139}" rx="286" ry="130" fill="${paint("pool")}" clip-path="url(#srv-puddle-cut)"/>`:""}
        ${high?`<path d="${wash?"M332 633q90-3 161 13m415-15 115 15":"M263 594q57 1 106 14m-60 1 100 11"}" fill="none" stroke="#aaa586" opacity=".34" stroke-linecap="round"/>`:""}
      </g>
      <path d="M28 89h1224v48H28Z" fill="${paint("shade")}" opacity=".56"/>
      ${rag}
      <path d="${wash?"M305 165l17 23-7 18 38 21-7 29 18 13m-49-63-24 17-13-4m75 8 20-16":"M966 121l-19 19 10 18-10 11 15 34m-15-63-25 3m49 374-21-12 4-16"}" fill="none" stroke="#222921" stroke-width="1.7" opacity=".71"/>
      ${high?`<path d="${wash?"M306 165l17 23-7 18 38 21-7 29 18 13":"M967 121l-19 19 10 18-10 11 15 34"}" fill="none" stroke="#ad9f7b" transform="translate(1 0)" opacity=".35"/>`:""}
      <ellipse cx="${xLamp}" cy="${litY}" rx="${wash?405:347}" ry="281" fill="${paint("pool")}" data-service-light-pool/>
      <g transform="translate(${xLamp} 0)" data-service-lamp>
        <path d="M-5 0h10v111H-5Z" fill="#292824"/><path d="M-2 0v101" stroke="#818172" stroke-width="2"/>
        <path d="M-13 103h26l4 14 24 17 12 18H-53l12-18 24-17Z" fill="${paint("metal")}" stroke="#30332c" stroke-width="2"/>
        <path d="M-39 141q39-9 78 0m-57-25h36" fill="none" stroke="#aaaa87" opacity=".64"/>
        <ellipse cy="151" rx="51" ry="8" fill="#3c3a30" stroke="#827764" stroke-width="2"/>
        <ellipse cy="152" rx="25" ry="4" fill="#dfb27a"/><ellipse cy="152" rx="10" ry="3.5" fill="#ffddb0"/>
      </g>
    </g>`;
  }
  function shedDoor(id,target,x,y=245,w=160,h=293){
    const quality=Settings.get("quality"), arch=Math.round(w*.17), lintel=28;
    const inner=`M${x+11} ${y+h-4}V${y+lintel+8}l${arch-8} -26h${w-2*arch-6}l${arch-8} 26V${y+h-4}Z`;
    const aperture={x:x+11,y:y+10,width:w-22,height:h-14},cut=`srv-aperture-${target}`;
    return `<g id="${id}" data-wall-frame="${[x,y,w,h].join(",")}" data-shed-door="${target}">
      <defs><clipPath id="${cut}" clipPathUnits="userSpaceOnUse"><path d="${inner}"/></clipPath></defs>
      <path d="M${x} ${y+h}V${y+lintel}l${arch} -${lintel}h${w-2*arch}l${arch} ${lintel}v${h-lintel}Z" fill="${paint("wood")}" stroke="#302b25" stroke-width="5"/>
      <path d="${inner}" fill="${paint("depth")}"/>
      ${DoorwayView.slot(target,aperture,{cut})}
      <path d="${inner}" fill="none" stroke="#6c6253" stroke-width="3" data-shed-inner-bead/>
      <path d="M${x+3} ${y+h-3}h${w-6}M${x+4} ${y+lintel+1}l${arch-2} -25h${w-2*arch-4}" stroke="#a58a65" stroke-width="3" opacity=".72" fill="none"/>
      ${quality!=="low"?`<path d="M${x+5} ${y+75}v67m3-58v64m${w-15} 10v46m0 34v19" fill="none" stroke="#aa967a" opacity=".39" stroke-width="1.2"/>`:""}
    </g>`;
  }
  function washAnimation(attribute,samples) {
    const duration=WashRinseFlow.totalMs/1000,fmt=n=>n.toFixed(4);
    return `<animate data-wash-ballistic="" attributeName="${attribute}" begin="indefinite" dur="${duration}s" values="${samples.map(s=>fmt(s[attribute])).join(";")}" keyTimes="${samples.map(s=>fmt(s.t/duration)).join(";")}" fill="remove"/>`;
  }
  function washBench(quality){
    const body="M396 371H899l94 73q9 8 7 19l-9 39q-6 19-38 22H342q-32-3-38-22l-9-39q-2-11 7-19Z";
    const basin="M319 456l87-73h478l91 73-15 39H336Z";
    const water="M791 420 818 398 881 394 915 426 886 454 796 455 774 443Z";
    const d=quality!=="low", high=quality==="high",flow=WashRinseFlow.keyframes(),last=WashRinseFlow.totalMs/1000;
    const impact=(idx,strength)=> {
      const t0=WashRinseFlow.arrival,off=WashRinseFlow.shut+t0;
      const stops=[0,t0+idx*.047,t0+.094+idx*.047,off-.10,off+.087,last].map((t,i)=>({t,opacity:[0,0,strength,strength*.82,strength*.27,0][i]}));
      return washAnimation("opacity",stops);
    };
    const lipWear=Array.from({length:high?60:20},(_,i)=>{
      const x=350+i*151%593,y=499+i*13%16;
      return `M${x} ${y}l${1+i%8} ${i%3-1}`;
    }).join("");
    return `<g data-service-washbench pointer-events="none">
      <defs>
        <clipPath id="srv-wash-basin"><path d="${basin}"/></clipPath>
        <clipPath id="srv-wash-airlet"><rect x="850" y="352" width="25" height="80" data-wash-airlet="">
          ${washAnimation("y",flow)}${washAnimation("height",flow.map(s=>({...s,height:s.h})))}</rect></clipPath>
        <linearGradient id="srv-wash-depth" x2="17%" y2="100%"><stop stop-color="#151d1d"/><stop offset=".54" stop-color="#323f3b"/><stop offset="1" stop-color="#54615a"/></linearGradient>
        <linearGradient id="srv-rinse-water" x2="100%" y2="0%"><stop stop-color="#9fae9e" stop-opacity="0"/><stop offset=".55" stop-color="#becdb7" stop-opacity=".68"/><stop offset="1" stop-color="#51676a" stop-opacity=".21"/></linearGradient>
      </defs>
      <ellipse cx="647" cy="617" rx="343" ry="32" fill="#151a1a" opacity=".72"/>
      <path d="M349 502h32l-7 121h-24Zm563 0h32l-3 121h-24Z" fill="${paint("metal")}" stroke="#242b2a" stroke-width="5"/>
      <path d="M363 576h570v16H363Z" fill="#272b26"/><path d="M374 577h547" stroke="#626957" opacity=".56"/>
      <path d="${body}" fill="${paint("lip")}" stroke="#292e2c" stroke-width="5"/>
      ${quality!=="low"?`<path d="${body}" fill="${paint("grit")}" opacity=".31" style="mix-blend-mode:soft-light"/>`:""}
      <path d="${basin}" fill="url(#srv-wash-depth)" stroke="#a8a38a" stroke-width="3"/>
      <g clip-path="url(#srv-wash-basin)" data-wash-drain-bed>
        <path d="M387 408 427 390H873l37 26-64 43H417Z" fill="#26312e" opacity=".68"/>
        <path d="M807 431q58-15 84 1-20 18-72 13Z" fill="#241f20" opacity=".78"/>
        <path d="M816 429q45-12 71 .8-14 14-58 14Z" fill="#633e34" opacity=".68" data-wash-rust/>
        <ellipse cx="857" cy="432" rx="14" ry="4.8" fill="#13191a" stroke="#a39571" stroke-width="1.8"/>
        <path d="M849 432h16m-11-2 7 4" stroke="#6c7a66" stroke-width="1" fill="none"/>
        ${d?`<path d="M811 425q17-9 32-6m25 2 16 5m-57 15 11 1m50-5 14-4" fill="none" stroke="#b17f5c" opacity=".55" stroke-width=".9"/>`:""}
        <g data-wash-ripples class="wash-rinse-response">
          <g data-wash-first-contact="" opacity=".82">${impact(0,.84)}
           <path d="${water}" fill="#7e9d8d" opacity=".18"/>
           <ellipse cx="857" cy="432" rx="23" ry="7" fill="none" stroke="#b9cfc2" stroke-width="1.4"/>
          </g>
          ${d?`<g data-wash-second-contact="" opacity=".63">${impact(1,.66)}
           <ellipse cx="857" cy="432" rx="33" ry="10" fill="none" stroke="#8ea99e"/>
           ${high?'<path d="M810 430q6-7 11-5m56 12q8 2 16-3m-42-9 6-3" fill="none" stroke="#b1c4b8" opacity=".55" stroke-width=".88"/>':""}
          </g>`:""}
        </g>
      </g>
      <path class="wash-rinse-response wash-rinse-stream" clip-path="url(#srv-wash-airlet)" data-wash-stream d="M858 352q1 39-3 80l7-1q4-42 3-79Z" fill="url(#srv-rinse-water)"/>
      ${d?`<path d="${lipWear}" stroke="#a29e86" stroke-width=".8" opacity=".34" fill="none"/>`:""}
      <path d="M339 482q46 4 83 0m463 0h72M352 512h593" fill="none" stroke="#a0a485" opacity=".52"/>
      <g transform="translate(-83 0)">
      <path d="M896 140v111q0 16 16 16h27q20 0 20 20v60h-24v-60h-34q-29-2-29-28V140Z" fill="${paint("metal")}" stroke="#2c322e" stroke-width="3"/>
      <path d="M878 147v108q1 15 14 20m49 15v50" fill="none" stroke="#b2aa88" opacity=".66" stroke-width="2"/>
      <path d="M868 165h31m-31 10h31m60 146h-24" stroke="#3e493f" stroke-width="6"/>
      <path d="M930 343h33v10h-33Z" fill="#a79972" stroke="#36413a" stroke-width="2"/>
      </g>
      <g id="v_stock-rinse" data-wash-valve transform="translate(797 292)">
        <path d="M-20-7h30v14h-30Z" fill="#5a5644" stroke="#2a2c27" stroke-width="3"/>
        <g class="wash-rinse-lever" data-wash-valve-lever>
          <path d="M-17-4h17l8-5 12 2v8l-8 4-10-2h-19Z" fill="#a98965" stroke="#524537" stroke-width="2"/>
          <path d="M-14-2h15l8-4h7" fill="none" stroke="#d0b08b" stroke-width="1" opacity=".68"/>
          <circle cx="0" cy="0" r="4" fill="#77604a" stroke="#42392e" stroke-width="1.5"/>
        </g>
      </g>
      <g data-service-pail>
        <ellipse cx="263" cy="555" rx="40" ry="9" fill="#181c1c" opacity=".7"/>
        <path d="M235 499h59l-7 52q-21 10-45 0Z" fill="${paint("metal")}" stroke="#363b34" stroke-width="2"/>
        <ellipse cx="264.5" cy="499" rx="29.5" ry="8.5" fill="#252c29" stroke="#96947a" stroke-width="2"/>
        <path d="M236 502q10 26 29 21t27-21m-49 37q22 7 42 0" fill="none" stroke="#9b9273" opacity=".61"/>
      </g>
      ${quality!=="low"?'<path d="M298 461l29 4 10 15m17 22-11-14m626-21 15-9m-638 52h42m532 1h27" fill="none" stroke="#aa977a" opacity=".56" stroke-width="2"/><path d="M371 527q-3 20-7 30m560-35q7 16 6 30" stroke="#1c2725" opacity=".54" fill="none" stroke-width="3"/>':""}
    </g>`;
  }
  function shedDesk(quality,{open=false,swing=false,previous=0}={}){
    const wave=dist=>Math.max(0,Math.min(1,dist/48));
    const clip=distance=>{
      const t=wave(distance),f=v=>Number(v.toFixed(3));
      return `M${f(615-3*t)} ${f(493+t)}l${f(251+5*t)} 2 ${f(3*t)} ${f(2+56*t)} ${f(-251-16*t)} ${f(-2-t)}Z`;
    };
    const endpoint=open?48:0,extend="0 "+endpoint,from="0 "+previous,outer=clip(endpoint);
    const drive=swing?`<animateTransform attributeName="transform" type="translate" from="${from}" to="${extend}" dur=".29s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .75 .27 1"/>`:"";
    const flex=swing?`<animate attributeName="d" from="${clip(previous)}" to="${outer}" dur=".29s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .75 .27 1"/>`:"";
    const cloth="M655 512q19-6 43-1l18 10-10 6-47 7-17-12Z";

    const top="M558 412h350l64 65H508Z", paper="M592 423l182-16 45 43-196 18-39-18Z";
    const detailed=quality!=="low", high=quality==="high";
    // Rear feet stop earlier on the floor plane; the front ones carry the
    // drawer rail to the ground. Do not rotate the rain mark with the joinery.
    const legs=[["back-left",587,517,29,552,3],["back-right",861,517,30,552,0],
      ["front-left",530,497,38,603,3],["front-right",919,497,36,603,4]];
    const foot=(part,x,y,w,ground,lean)=>{
      const d=`M${x} ${y}h${w}l${lean} ${ground-y-2}l${-w-2} 3Z`;
      return `<g data-shed-leg="${part}" data-floor-y="${ground}">
        <ellipse cx="${x+w/2+lean}" cy="${ground}" rx="${w*.71}" ry="${part.startsWith("back")?5:7}" fill="#1a1614" opacity=".8"/>
        <path d="${d}" fill="${paint("wood")}" stroke="#2b221d" stroke-width="3"/>
        <path d="M${x+w-9} ${y+5}l${lean} ${ground-y-8}h9l${-lean} ${-(ground-y-7)}Z" fill="#302723" opacity=".89"/>
        <path d="M${x+4} ${y+9}l${lean-1} ${ground-y-14}" fill="none" stroke="#a08a72" stroke-width="1.5" opacity=".45"/>
        ${detailed?`<path d="${d}" fill="${paint("grit")}" style="mix-blend-mode:soft-light" opacity="${high?.62:.33}"/>`:""}
        ${high?`<path d="M${x+10} ${y+17}l1 27-2 15 5 13m3-47-1 26" fill="none" stroke="#a98f72" opacity=".3"/>`:""}
      </g>`;
    };
    const files=Array.from({length:14},(_,i)=>{
      const x=565+25*i,y=231+(i*19)%29,h=307-y, pitch=(i*7)%13-6;
      return `<g transform="translate(${x} ${y})"><path d="M${pitch} 0l16-2 7 5 ${-pitch-1} ${h-3}H0Z" fill="${["#6c5943","#51443a","#877459","#71684f","#615747"][i%5]}" stroke="#42362c" stroke-width="1.5"/><path d="M${pitch+3} 8h12v10h-12Z" fill="#b7a482" opacity=".63"/>
      ${quality!=="low"?`<path d="M${pitch} 2 2 ${h-4}m${pitch+15} ${6-h} l${-pitch-1} ${h-7}" fill="none" stroke="#b3a184" opacity=".45"/>`:""}</g>`;
    }).join("");
    return `<g pointer-events="none" data-service-desk>
      <ellipse cx="744" cy="583" rx="242" ry="38" fill="#1a1a19" opacity=".70"/>
      <g data-shed-folio-rack transform="translate(-10 -4) scale(.54 .71)">
      <path d="M540 211h402v126H540Z" fill="#2a2621" stroke="#39312a" stroke-width="5"/>
      <path d="M554 219h376v97H554Z" fill="${paint("wood")}"/>${files}
      <path d="M540 308h402l9 11-10 13H535Z" fill="${paint("wood")}" stroke="#2e2822" stroke-width="3"/>
      <path d="M540 309h401" stroke="#9e835c" opacity=".39" stroke-width="2"/>
      <path d="M563 334h17v11h-17Zm332-1h17v11h-17Z" fill="#342820"/>
      </g>
      ${legs.slice(0,2).map(a=>foot(...a)).join("")}
      <path data-shed-stretcher d="M555 562l39-20h286l55 20v13l-53-19H596l-41 21Z" fill="#40352a" stroke="#2e2620" stroke-width="3"/>
      ${legs.slice(2).map(a=>foot(...a)).join("")}
      <path d="M529 477h424v50l-28 4-30-2-19 2H562l-33-3Z" fill="${paint("wood")}" stroke="#302722" stroke-width="4"/>
      ${detailed?`<path d="M529 477h424v50l-28 4-30-2-19 2H562l-33-3Z" fill="${paint("grit")}" opacity="${high?.69:.4}" style="mix-blend-mode:soft-light"/>`:""}
      <path d="M537 486h408m-399 32h37m309 1h41" stroke="#ae9470" opacity=".38" fill="none"/>
      <g id="v-rain-drawer" data-shed-drawer="" data-shed-drawer-open="${Number(open)}">
       <defs><clipPath id="shed-drawer-box-cut"><path d="${outer}">${flex}</path></clipPath></defs>
       <g clip-path="url(#shed-drawer-box-cut)" data-shed-drawer-cavity="">
        <path d="M606 486l265 3 6 74-287-4Z" fill="#25201c" stroke="#1e1c19" stroke-width="4"/>
        <path d="M619 500h231l10 54-241-3Z" fill="#575046" stroke="#28211d" stroke-width="2"/>
        <path d="M606 495l-14 60 24-4 12-49m233-7 15 62-21-5-12-48" fill="${paint("wood")}" stroke="#322923" stroke-width="2.55"/>
        <path d="M610 505l-11 41m270-40 7 43" fill="none" stroke="#a48563" opacity=".77" stroke-width="2.4"/>
        <path d="${cloth}" fill="#aaa49a" stroke="#534d43" stroke-width="1.75"/>
        <path d="M661 517q17-3 23 4m-27 2 29 3m-10-11 27 5" fill="none" stroke="#706a62" opacity=".64" stroke-width="1.3"/>
        <path d="M768 531l61-18 3 4-61 19Zm61-18 9-7 2 5-8 6Z" fill="#876e49" stroke="#392b22" stroke-width="1.6"/>
        <path d="M779 529l34-11" fill="none" stroke="#c2a879" stroke-width=".8"/>
        ${quality==="low"?"":'<path d="M633 542l23 3m168-35 12-4m-11 40 16-5" fill="none" stroke="#786a57" opacity=".63"/>'}
       </g>
       <g data-shed-drawer-face="" transform="translate(${extend})">${drive}
       <path d="M610 487l260 2-2 36-222 2-36-3Z" fill="#3a2920" stroke="#27201c" stroke-width="2"/>
       <path d="M615 491l251 2-3 27-230 3-17-3Z" fill="#6b5340" stroke="#4a372b" stroke-width="1.7"/>
       <path d="M620 493l243 2m-237 24 231-2" fill="none" stroke="#bea079" opacity=".45"/>
       <path d="M724 514q3-13 17-13 14 0 18 11l-18 4Z" fill="#413626" stroke="#342a1f" stroke-width="2"/>
       <path d="M729 508q13-10 25-1m-18 6 13-1" fill="none" stroke="#bd9e64" opacity=".74"/>
       ${detailed?'<path d="M628 508q15-5 40-3l32-4m73 14q45-11 70-7m-209 9 40-3" fill="none" stroke="#31231d" stroke-width="1.3" opacity=".56"/><circle cx="724" cy="513" r="2" fill="#a08958"/><circle cx="759" cy="512" r="2" fill="#a08958"/>':""}
       </g>
      </g>
      <path d="${top}" fill="#746049" stroke="#342b24" stroke-width="4"/>
      ${quality!=="low"?`<path d="${top}" fill="${paint("grit")}" opacity=".43" style="mix-blend-mode:soft-light"/>`:""}
      <path d="M510 475h458M556 416h351" stroke="#af9067" opacity=".56" fill="none"/>
      ${detailed?'<path d="M528 466l71 1m233-9 53 3 52 1m-401 10 49 1m59-3 43 1" fill="none" stroke="#a1bac0" opacity=".38" stroke-width="1.5"/>':""}
      ${high?'<path d="M523 474l4 6 6-3 12 3 11-5m310 1 6 4 15-5 7 3 9-3" fill="none" stroke="#626f69" opacity=".65" stroke-width="2"/>':""}
      <path d="${paper}" fill="#201c18" transform="translate(2 3)"/>
      <path d="${paper}" fill="${paint("paper")}" stroke="#79664e" stroke-width="2"/>
      <path d="M616 437l138-12m-130 17 73-7m-64 16q24 7 60-7t84-3" stroke="#575d51" fill="none" opacity=".91" stroke-width="2"/>
      <path d="M648 425q15 14 52 20l41 9" stroke="#656b53" stroke-width="4.2" opacity=".78" fill="none" data-service-rain-mark/>
      <path d="M607 425l20-3m136-8 16-2" stroke="#dfcca3" stroke-width="1.5" opacity=".51"/>
      <path d="M884 429l26 2 24 24-62-5-14-14Z" fill="#614e39" stroke="#40382d" stroke-width="2"/>
      <path d="M868 438l37 4m-34 2 46 5m-46-17 36 3" stroke="#aaa07e" opacity=".72" stroke-width="2"/>
      <path d="M565 555l29-5 49 7-2 25h-74Z" fill="${paint("wood")}" stroke="#292a24" stroke-width="2"/>
      <path d="M577 561h51m-41 6h22" stroke="#8c7251" opacity=".65"/>
    </g>`;
  }
  return {wall,backdrop,shedDoor,washBench,shedDesk};
})();
