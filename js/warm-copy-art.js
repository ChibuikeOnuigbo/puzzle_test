/* Original SVG set pieces; shared geometry between the visible paths and hotspots. */
"use strict";
const WarmCopyArt=(()=>{
  const box=(x,y,width=142,height=304)=>({x,y,width,height});
  const hatch={x:1128,y:260,width:118,height:247};
  const frame=(b,pad,body)=>`<g data-wall-frame="${[b.x-pad,b.y-pad,b.width+2*pad,b.height+pad].join(",")}">${body}</g>`;
  const port=(id,b,label)=>frame(b,11,RoomArt.door(id,b,{label,open:false,color:"#494f45"}));
  const opening=(id,b,receiving)=>RoomArt.threshold(id,b,{arch:false,leaf:false,stone:"#7f7561",receiving,
    apertureDetail:receiving?null:`<ellipse cx="${b.width*.5}" cy="${b.height*.68}" rx="${b.width*.47}" ry="${b.height*.30}" fill="url(#warm-soot)" opacity=".68"/>`});
  const ribs=(x,y,w,h)=>`<path d="M${x} ${y}h${w}v${h}h-${w}Z" fill="#252e28" stroke="#110f0d" stroke-width="6"/>
    ${Array.from({length:5},(_,i)=>`<path d="M${x+9} ${y+10+(h-20)*i/4}h${w-18}" stroke="#68675a" stroke-width="4"/>`).join("")}`;
  const pieces={
    warmvestibule:{home:box(118,200,137,296), yard:box(426,178,156,318), room:box(952,200,155,296)},
    warmyard:{hall:box(120,190,148,304),room:box(987,164,156,330)},
    warmroom:{hall:box(110,181,148,316),yard:box(318,188,140,309),niche:box(970,158,165,339)},
    warmrecess:{room:box(166,194,148,303)},
  };
  const large=[
    "M446 372C582 342 636 447 796 437S912 386 987 426L986 494C899 462 844 502 743 494S554 442 461 475Z",
    "M522 514C657 441 727 491 821 461S936 456 990 452L984 530C825 541 691 527 534 552Z",
    "M511 388C624 450 718 372 836 444S948 381 993 422L987 467C814 450 750 433 661 451S547 430 511 436Z",
  ];
  function current(mode,reduce){
    if(mode.cleared)return `<g data-warm-fog="clear" opacity=".09" clip-path="url(#warm-draft-cut)" pointer-events="none"><path d="${large[1]}" fill="#c5b591"/></g>`;
    return `<g data-warm-fog="${mode.backwash?"backwash":"caught"}" clip-path="url(#warm-draft-cut)" pointer-events="none"><g ${Settings.get("quality")==="low"?"":'filter="url(#warm-haze)"'}>
      ${large.map((path,i)=>`<path d="${path}" fill="url(#warm-soot)" opacity="${[.63,.54,.41][i]}">
      ${reduce?"":`<animateTransform attributeName="transform" type="translate" values="0 0;${mode.backwash?-20:14} ${i-4};0 0" dur="${3.1+i*.73}s" repeatCount="indefinite"/>`}</path>`).join("")}</g></g>`;
  }
  function layers(title,kind,back,mid,front,spots){
    const outside=kind==="warmyard";
    const quality=Settings.get("quality"), hi=quality!=="low";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-warm-room="${kind}" data-door-wall="0,0,1280,497"><title>${title}</title>
      <defs>
       <linearGradient id="warm-wall" x2="0%" y2="100%"><stop stop-color="${outside?"#2b3d41":"#262925"}"/><stop offset=".6" stop-color="${outside?"#536861":"#535049"}"/><stop offset="1" stop-color="#2d3028"/></linearGradient>
       <linearGradient id="warm-floor" x2="0%" y2="100%"><stop stop-color="#565248"/><stop offset="1" stop-color="#242621"/></linearGradient>
       <radialGradient id="warm-cut"><stop offset=".42" stop-color="#160d0b" stop-opacity="0"/><stop offset="1" stop-color="#080f0f" stop-opacity=".6"/></radialGradient>
       <linearGradient id="warm-canvas" x2="100%" y2="0%"><stop stop-color="#3a4541"/><stop offset=".8" stop-color="#646e59"/><stop offset="1" stop-color="#3a4740"/></linearGradient>
       <radialGradient id="warm-soot" cx=".52" cy=".48" r=".62"><stop stop-color="#bbb49a" stop-opacity=".88"/><stop offset=".58" stop-color="#94978b" stop-opacity=".62"/><stop offset="1" stop-color="#879386" stop-opacity="0"/></radialGradient>
       <filter id="warm-haze" x="-15%" y="-25%" width="130%" height="150%">
        <feTurbulence type="fractalNoise" baseFrequency=".024 .071" numOctaves="2" seed="12" result="ripple"/>
        <feDisplacementMap in="SourceGraphic" in2="ripple" scale="22" xChannelSelector="R" yChannelSelector="G"/>
        <feGaussianBlur stdDeviation="5.6"/>
       </filter>
       ${hi?`<pattern id="warm-fibre" patternUnits="userSpaceOnUse" width="132" height="126"><image href="art/warm-workroom/hemp-${quality}.webp" width="132" height="126"/></pattern>
       <pattern id="warm-rust" patternUnits="userSpaceOnUse" width="109" height="103"><image href="art/warm-workroom/rust-${quality}.webp" width="109" height="103"/></pattern>`:""}
       <clipPath id="warm-draft-cut"><path d="M461 331h500v224H461Z"/></clipPath>
       <clipPath id="warm-yard-cut"><rect x="480" y="74" width="420" height="423"/></clipPath>
      </defs>
      <g id="layer-back"><rect width="1280" height="720" fill="url(#warm-wall)"/><path d="M0 497h1280v223H0Z" fill="url(#warm-floor)"/>
       ${hi?`<image href="assets/textures/basement-security/masonry.webp" width="1280" height="493" preserveAspectRatio="none" opacity=".24"/>
       <image href="assets/textures/basement-security/concrete.webp" y="497" width="1280" height="223" preserveAspectRatio="none" opacity=".23"/>`:""}
       <path d="M0 497h1280m-1280 41h1280m-1280 69h1280m-1280 83h1280m-1120 30 171-223m107 223 66-223m273 223-67-223m387 223-169-223" stroke="#1b201a" stroke-width="3" fill="none" opacity=".78"/>
       ${back}</g>
      <g id="layer-mid">${mid}</g>
      <g id="layer-front">${front}<rect pointer-events="none" width="1280" height="720" fill="url(#warm-cut)"/></g>
      <g id="hotspots">${spots}</g></svg>`;
  }
  const doorHit=(hs,id,b,title)=>RoomArt.doorHit(hs,id,b,title);
  function vestibule(hs,ward=false){
    const b=pieces.warmvestibule;
    const hatch=ward?`<g id="v_warm-ward">
      <path d="M650 524h171l56 77H597Z" fill="#262722" stroke="#6b6250" stroke-width="8"/>
      <path d="M660 534h149l43 57H622Z" fill="#473d31" stroke="#24231c" stroke-width="3"/>
      <path d="M658 543h161M643 559h186M638 578h203" stroke="#5b4e38" stroke-width="2"/>
      <path d="m653 535-28 53m183-53 39 53" stroke="#aa8c61" stroke-width="4"/>
      <path d="M700 544h58l11 13h-75Z" fill="#231f19" stroke="#9a805a" stroke-width="3"/>
      <path d="m731 579 2-11m4 11 2-14m3 14 3-12m2 12 3-8" stroke="#a9916a" stroke-width="1.8"/>
      </g>`:"";

    return layers("The Warm Vestibule","warmvestibule",
      `${FixtureLight.hang("warm-entry-lamp",673,180,{wide:1,roof:90,enamel:"#776c54"})}
      <path d="M270 154h685m-288 0v131h174v97m-259-228v155" fill="none" stroke="#2b2420" stroke-width="20"/>`,
      `${port("warm-to-vault",b.home,"VAULT")}${port("warm-to-yard",b.yard,"YARD")}${port("warm-to-room",b.room,"WORKROOM")}
      <path d="M626 494v-99h221v99" fill="none" stroke="#2a3026" stroke-width="7"/>${ribs(677,266,139,78)}
      <path d="M686 345h118l-10 46-93-8Z" fill="#b7ae83" opacity=".73"/><path d="M704 350l10 32m17-32 11 35m19-35 10 36m16-36 9 27" stroke="#817959" stroke-width="1"/>`,
      hatch,doorHit(hs,"warm-to-vault",b.home,"Return to the Negative Vault")+doorHit(hs,"warm-to-yard",b.yard,"Go to the service yard")
          +doorHit(hs,"warm-to-room",b.room,"Enter the warming workroom")
          +(ward?hs("warm-ward",596,518,281,91,"Lift the floor hatch to the hand signal ward","v_warm-ward"):""));
  }
  function yard(hs,s,d,reduce){
    const b=pieces.warmyard,q=Settings.get("quality"),detail=q!=="low";
    const angle=s.intake==="shut"?0:s.intake==="slat"?1.02:1.46;
    const spread=Math.round(11*Math.sin(angle)),rise=Math.round(175*Math.cos(angle));
    const L=629-spread,R=802+spread,top=229,lip=top+rise;
    const cover=`M629 ${top}H802L${R} ${lip}H${L}Z`;
    const inset=t=>Math.round(t*(rise-3));
    const flag=s.intake==="slat"?"M0 0q38 6 31 35L0 37Z":s.intake==="open"?"M0 0q42-17 61-31L0 34Z":"M0 0l5 38-8-2Z";
    const branches=detail?Array.from({length:17},(_,i)=>{
      const x=492+i*24,y=362-(i*31)%121;
      return `<path d="M${x} 445q-8-24 4-41t3 ${y-402}m-4 107-16-24m18-11 13-21" stroke="#344047" stroke-width="${i%3===0?2.5:1.2}" fill="none" opacity="${.34+i%4*.14}"/>`;
    }).join(""):"";
    const masonry=Array.from({length:9},(_,i)=>{
      const y=90+i*43,offset=i%2?20:0;
      return `<path d="M486 ${y}h19m370 0h25M${488+offset/8} ${y}v39m399-39v39" stroke="#302e2e" fill="none" stroke-width="2" opacity=".66"/>`;
    }).join("");
    const facing=[
      '#5b5a4c','#676858','#4e5957'
    ][s.intake==="shut"?0:s.intake==="slat"?1:2];
    return layers("The Weather Intake","warmyard",
      `<defs>
       <linearGradient id="warm-night-open" x2="0" y2="1"><stop stop-color="#142035"/><stop offset=".64" stop-color="#34454f"/><stop offset="1" stop-color="#1d2628"/></linearGradient>
       <radialGradient id="warm-yard-moon"><stop stop-color="#afc5d8" stop-opacity=".32"/><stop offset="1" stop-color="#6688aa" stop-opacity="0"/></radialGradient>
       <linearGradient id="warm-intake-edge" x2=".76" y2="1"><stop stop-color="#aaad93"/><stop offset=".28" stop-color="#646b5a"/><stop offset=".67" stop-color="#3d4b47"/><stop offset="1" stop-color="#242b27"/></linearGradient>
       </defs>
       <g clip-path="url(#warm-yard-cut)">
       <rect x="480" y="74" width="420" height="423" fill="url(#warm-night-open)"/>
       <ellipse cx="775" cy="155" rx="104" ry="91" fill="url(#warm-yard-moon)"/><circle cx="775" cy="155" r="20" fill="#adbec7"/>
       ${detail?'<path d="M758 153l7-9 6 5 7-4 5 4-4 9-9 3-3 11-7-4Zm14-14 13 2 4 7-8-3Z" fill="#667a8b" opacity=".54"/>':""}
       <path d="M476 397q58-48 105-63 56-39 99-26 42-32 82-17 64-12 143 75v103H476Z" fill="#354449"/>
       <path d="M475 433q70-28 133-22t132-6 167 11V500H475Z" fill="#252e2d"/>
       ${branches}
       <path d="M480 460q44-9 101-4t129-9 188 2v48H480Z" fill="#303835"/>
       <path d="M490 477q73-8 134-4m100-6q61-8 166 2m-309 10 82-2m80 5 119-3" fill="none" stroke="#798d8b" opacity=".45" stroke-width="1.65"/>
       ${detail?'<path d="M604 478h61m63-3 93-4m-25 6 62 1M527 489l49-1" fill="none" stroke="#adbac1" opacity=".4" stroke-width="1"/>':""}
       </g>
       <path d="M476 82h428v414h-24V105H500v391h-24Z" fill="#4b4a45" stroke="#22292c" stroke-width="4"/>
       ${masonry}<path d="M503 103h373m-379 6v375m382-374v373" stroke="#9b9690" stroke-width="2" fill="none" opacity=".53"/>
       <path d="M471 494h438l15 10H457Z" fill="#494944" stroke="#24282a" stroke-width="3"/>
       <ellipse cx="730" cy="501" rx="193" ry="70" fill="url(#warm-yard-moon)" opacity=".6"/>`,
      `${port("warm-to-hall",b.hall,"VAULT WAY")}${port("warm-to-room",b.room,"WORKROOM")}
       <g data-intake-ground="">
        <ellipse cx="715" cy="463" rx="94" ry="17" fill="#161b20" opacity=".6"/>
        <path d="M649 409h132l13 49-16 13H652l-16-13Z" fill="url(#warm-intake-edge)" stroke="#282e2c" stroke-width="4"/>
        <path d="M655 415l-7 39 10 9h111l11-8-5-40Z" fill="#343f3e" stroke="#61675d" stroke-width="2.2"/>
        <path d="M672 421l-4 35m88-35 4 35m-103 9h115" stroke="#a1a58e" fill="none" stroke-width="1.2" opacity=".53"/>
        <circle cx="661" cy="457" r="3" fill="#a48961"/><circle cx="771" cy="457" r="3" fill="#a48961"/>
       </g>
       <g id="v_warm-intake" data-warm-intake="${s.intake}" data-intake-travel="${rise}">
        <path d="M632 222h166v201H632Z" fill="#242b29" stroke="#292924" stroke-width="13"/>
        <path d="M642 243h146v172H642Z" fill="#151c20" stroke="url(#warm-intake-edge)" stroke-width="4"/>
        ${ribs(649,296,133,113)}
        <path d="M655 402l115-89m-98 95 104-77" fill="none" stroke="#9eaba9" stroke-width="1.1" opacity="${d.wind===0?.1:.28}"/>
        <path d="M637 232v177m155-177v177M636 415h157" fill="none" stroke="#798276" stroke-width="2"/>
        <g data-intake-leaf="">
          <path d="${cover}" fill="${facing}" stroke="#323833" stroke-width="4"/>
          <path d="M${L+3} ${lip-3}h${R-L-6}v7H${L+3}Z" fill="url(#warm-intake-edge)" stroke="#322d26" stroke-width="1.7"/>
          ${detail?`<path d="${cover}" fill="url(#warm-rust)" opacity=".34"/>
            <path d="M638 ${top+3}h155M${L+9} ${top+inset(.28)}h${R-L-18}m-${R-L-18} ${inset(.32)}h${R-L-18}" fill="none" stroke="#a0a18b" opacity=".29" stroke-width="1.1"/>`:""}
          <path data-intake-mounted="pull" d="M702 ${lip-4}h26l-6 4h-15Z" fill="#b9a46e" stroke="#504432" stroke-width="1.4"/>
        </g>
        <path d="M629 229h173" stroke="#877a5d" stroke-width="4"/>
        <path d="M643 229v11m143-11v11" stroke="#b2a67c" stroke-width="4"/>
        <circle cx="641" cy="228" r="5" fill="#8e8a60"/><circle cx="790" cy="228" r="5" fill="#8e8a60"/>
        <path d="M829 278v171l-13 9h26" stroke="#343d3a" stroke-width="5" fill="none"/>
        <path d="M829 276v107m-10-107h22m-22 53h22m-22 54h22" stroke="#a69e76" stroke-width="4"/>
        <path d="M822 ${s.intake==="shut"?383:s.intake==="slat"?329:276}h16" stroke="#c6a869" stroke-width="7"/>
        <g transform="translate(802 323)">
         <path data-air-rag="" d="${flag}" fill="#bd9c76" stroke="#775b45" stroke-width="2">
         ${reduce||d.wind===0?"":'<animateTransform attributeName="transform" type="rotate" values="0;4;0" dur=".9s" repeatCount="indefinite"/>'}</path>
        </g>
       </g>
       <path d="M623 445h201l-27 37H649Z" fill="#424744" stroke="#252e2c" stroke-width="4"/>
       <path d="M660 452l17 24m22-24 15 25m21-25 12 25m25-25 10 24" fill="none" stroke="#252f31" stroke-width="5"/>
       <path d="M633 450h180m-163 28h146" fill="none" stroke="#8d907f" opacity=".7" stroke-width="1.6"/>`, "",
      doorHit(hs,"warm-to-hall",b.hall,"Return to the vestibule")+doorHit(hs,"warm-to-room",b.room,"Enter the warming workroom")
       +hs("warm-intake",614,214,224,216,`Set the weather intake. It is ${s.intake==="slat"?"half open":s.intake}.`,"v_warm-intake"));
  }
  function quilt(x,y,color){
    return `<g transform="translate(${x} ${y})"><path d="M0 0l64-7 51 11-10 51-98 5Z" fill="${color}" stroke="#342b21" stroke-width="4"/>
      <path d="M11 11l89 1M13 22l82 5M13 33l79 6m-78 8 76 6m-76-41 20 41m1-42 22 43m1-43 18 44m0-44 18 41" fill="none" stroke="#b6a67e" opacity=".54" stroke-width="2"/></g>`;
  }
  function sweep(open){
    const hasMaps=Settings.get("quality")!=="low";
    const cloth="M14 47q17-19 37-15l36-12 51 13 32-2q-8 24 16 39l-34 11-64-12-32 16L7 74Z";
    return `<g id="v_warm-debris" data-warm-debris="${open?"lifted":"down"}" transform="translate(548 565)">
      <path d="M4 69q56-42 121-32t106 13-36 31q-83 16-154 5Z" fill="#322726" opacity=".72" pointer-events="none"/>
      <path d="M83 42q23-10 53 3l43 2 20 13-34 12-48-5-43 3-24-11Z" fill="#542a2b" opacity=".72"/>
      <path d="M139 49q26 3 43 17m-85-3 17-5m54 9 13 6" stroke="#8c4844" fill="none" opacity=".54" stroke-width="2"/>
      <g transform="translate(${open?-36:0} ${open?7:0})${open?" rotate(-11 100 45)":""}">
        <path d="${cloth}" fill="#605545" stroke="#302b24" stroke-width="2.5"/>
        ${hasMaps?`<path d="${cloth}" fill="url(#warm-fibre)" style="mix-blend-mode:soft-light" opacity=".82"/>`:""}
        <path d="M15 72q38-30 75-31l31 11 43-12m-117 36 29-13 56 8" fill="none" stroke="#a8916c" opacity=".54"/>
        ${Array.from({length:19},(_,i)=>`<path d="M${17+i*6} ${73-i%6*2}l${i%5-2} ${4+i%4}" stroke="#938363" opacity=".5"/>`).join("")}
      </g>
      <path d="M173 83l14-12 11 9-10 8Zm-10 8 10-5 5 6-10 2Zm43-25 8-5 9 3-7 7Z" fill="#a4a098" stroke="#44413b" stroke-width="1.2"/>
      <path d="M189 75l4 4m16-14 6-2" stroke="#495861" stroke-width="2.1"/>
    </g>`;
  }
  function workroomScars(quality){
    const hi=quality!=="low";
    return `<g data-warm-stone-wear pointer-events="none">
      <path d="M458 496q57-13 98-16l18 5-16 10-46 5 19 7-52 8-27-2Z" fill="#2d2822" opacity=".52"/>
      <path d="M472 497l51-4 20 5-39 5-12 5-29-3Z" fill="#61453a" opacity=".51"/>
      <path d="M499 519l13-3-2 4-10 4-8-2Zm-31 10 11-7 5 3-7 5Z" fill="#775147" opacity=".53"/>
      <path d="M1115 631q27-12 49-10 22 0 37-19l12 1-10 20-23 12-50 4Z" fill="#1c211d"/>
      <path d="M1161 626l39-23 8-.7-21 16-13 7Z" fill="#78664f" stroke="#38342b" stroke-width="1.3"/>
      <path d="M1117 632l36-5 11 4-4 3-41 3Z" fill="#635d4e" stroke="#35382f" stroke-width="1.2"/>
      ${hi?'<path d="M474 500l17 1 15-4m12 31 14-4M1120 634l8-2m45-8 22-14" fill="none" stroke="#ad8469" opacity=".42" stroke-width="1.05"/>':""}
    </g>`;
  }
  function workroom(hs,s,d,side,reduce,debris){
    const b=pieces.warmroom, x={wall:506,middle:609,rail:710}[s.screen], mark=side==="wall"?506:710;
    return layers("The Warming Workroom","warmroom",
      `<path d="M493 229v-74q0-10 10-10h264q10 0 10 10v74M493 192h284" fill="none" stroke="#211e1c" stroke-width="17"/>
      <path d="M493 228v-73q0-10 10-10h264q10 0 10 10v73M493 192h284" fill="none" stroke="#736452" stroke-width="8"/>
      <path d="M488 220h10m274 0h10m-231-81v12m141-12v12m-141 35v12m141-12v12" stroke="#494032" stroke-width="4"/>
      ${Settings.get("quality")==="low"?"":'<path d="M486 226V145h200v4H497v77Z M755 141h26v85h-5v-77h-21Z" fill="url(#warm-rust)" opacity=".62" style="mix-blend-mode:soft-light"/>'}
      ${FixtureLight.hang("warm-task-lamp",716,166,{wide:.9,roof:85,enamel:"#7c755c"})}`,
      `${workroomScars(Settings.get("quality"))}${port("warm-to-hall",b.hall,"VESTIBULE")}${port("warm-to-yard",b.yard,"YARD")}${frame(b.niche,13,opening("warm-to-recess",b.niche,d.cleared?"warmrecess":null))}
       <path d="M${mark-13} 516l16-30h98l21 30Z" fill="#403b30" opacity=".72" stroke="#877858" stroke-width="3"/>
       <path d="M491 519h314" stroke="#423f35" stroke-width="8"/>
       <g id="v_warm-screen" data-warm-screen="${s.screen}" transform="translate(${x} 297)">
        <ellipse cx="48" cy="223" rx="59" ry="10" fill="#18221e" opacity=".65"/>
        <path d="M-3 0h103v208H-3Z" fill="url(#warm-canvas)" stroke="#272921" stroke-width="7"/>
        ${Settings.get("quality")==="low"?"":'<path d="M1 4h94v199H1Z" fill="url(#warm-fibre)" opacity=".61" style="mix-blend-mode:soft-light"/>'}
        <path d="M12 4q-8 68 1 197m20-196q14 93 0 197m33-197q-9 90 0 193m22-193q9 90 0 197" fill="none" stroke="#8a8970" opacity=".44" stroke-width="4"/>
        <path d="M5 208v12m85-12v12" stroke="#554b34" stroke-width="4"/><circle cx="7" cy="221" r="7" fill="#1a1d19"/><circle cx="91" cy="221" r="7" fill="#1a1d19"/>
       </g>
       <g id="v_warm-relief" data-warm-relief="${s.relief}">${ribs(827,222,101,112)}
        <path d="${s.relief?'M826 220h103l-14 19h-74Z':'M826 220h103v112H826Z'}" fill="#6e6853" stroke="#3a392b" stroke-width="5"/>
        <path d="M871 259v107" stroke="#ac9874" stroke-width="3"/><ellipse cx="871" cy="373" rx="9" ry="14" fill="#7e7051" stroke="#332f25" stroke-width="3"/>
        <path d="${d.backwash?'M934 305l20 24-24-5Z':d.cleared?'M934 305l15-23-4 26Z':'M934 305v20l-5-7Z'}" fill="#b09874"/>
       </g>${sweep(debris)}`,
      current(d,reduce),
      doorHit(hs,"warm-to-hall",b.hall,"Return to the vestibule")+doorHit(hs,"warm-to-yard",b.yard,"Go to the service yard")
       +doorHit(hs,"warm-to-recess",b.niche,d.cleared?"Walk into the cleared recess":"The low opening is choked with soot")
       +hs("warm-screen",x-9,291,117,226,`Roll the canvas screen. It is at the ${s.screen}. Floor wear lies at the ${side}.`,"v_warm-screen")
       +hs("warm-relief",829,215,107,176,s.relief?"Close the high relief flap":"Pull open the high relief flap","v_warm-relief")
       +hs("warm-debris",513,581,262,87,debris?"Examine the stain beside the moved sacking":"Lift the torn sacking","v_warm-debris"));
  }
  function recess(hs,s){
    const b=pieces.warmrecess;
    const rail=s.witness?`<g id="v_warm-etta-rail">
      <path d="M1048 482V261L1171 248V482Z" fill="#1c1a19" stroke="#635348" stroke-width="7"/>
      <path d="m1053 478 39-75 75-1v76Z" fill="#43392f"/>
      <path d="m1083 478 32-75m17 75 18-75" fill="none" stroke="#997551" stroke-width="2"/>
      <path d="M1050 264h119m-118 5 111-12" fill="none" stroke="#6b5540" stroke-width="3"/>
      <circle cx="1123" cy="291" r="4" fill="#a98a52"/>
      </g>`:"";
    return layers("The Warming Recess","warmrecess",
      `${FixtureLight.hang("warm-recess-lamp",757,161,{wide:1.1,roof:83,enamel:"#75553c"})}
        <path d="M459 196h518v295H459Z" fill="#4f4940" stroke="#363731" stroke-width="8"/>
        <path d="M464 497h517l51 129H422Z" fill="#625344" opacity=".65"/>`,
      `${port("warm-to-room",b.room,"WORKROOM")}${rail}
       <path d="M500 436h428v34H500Z" fill="#715743" stroke="#4d4734" stroke-width="6"/>
       <path d="M510 470v67m390-67v67" stroke="#46392b" stroke-width="11"/>
       <g id="v_warm-cloths">${quilt(543,421,"#896750")}${quilt(776,416,"#576c65")}</g>
       <g id="v_warm-witness" data-warm-witness="${s.witness||"waiting"}">
        <path d="M672 383q46 13 88-4l-16 50-72 2Z" fill="#74604e" opacity=".66"/>
        <path d="M677 380l55-10 34 13-15 36-71 6Z" fill="#b9a37d" stroke="#70593e" stroke-width="4"/>
        <path d="M691 387l40-8m-36 16 54-9m-52 17 34-5m-29 13 45-6" fill="none" stroke="#705947" stroke-width="1.3"/>
        <path d="M589 260q22 9 32 6m181 5q32 8 50-6" stroke="#231d19" stroke-width="6" stroke-linecap="round"/>
        <path d="M591 261l28 6m187 4 42-6" stroke="#ba9f6e" stroke-width="2.1" stroke-linecap="round"/>
       </g>`,
      "",doorHit(hs,"warm-to-room",b.room,"Return to the workroom")+hs("warm-witness",539,353,358,103,"Read the names left between the folded cloths","v_warm-witness")+(s.witness?hs("warm-etta-rail",1043,247,133,237,"Follow Etta’s service rail","v_warm-etta-rail"):""));
  }
  return {hatch,entry:()=>opening("warm-entry",hatch,"warmvestibule"),vestibule,yard,workroom,recess};
})();
