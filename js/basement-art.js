/* Basement security room: fixed scenery and props only. Puzzle state and hitboxes stay in Rooms. */
const BasementArt = (() => {
  const root = "assets/textures/basement-security/";
  const tier = () => Settings.get("quality") || "high";
  const image = (file,x,y,w,h,opacity=1) =>
    `<image href="${root}${file}.webp" x="${x}" y="${y}" width="${w}" height="${h}" opacity="${opacity}" preserveAspectRatio="none"/>`;
  const gradient = (id, axis, stops) =>
    `<linearGradient id="security-${id}" x2="${axis ? "100%" : "0%"}" y2="${axis ? "0%" : "100%"}">${stops.map(([p,c])=>`<stop offset="${p}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const defs = () => `<defs>
    ${gradient("body",1,[[0,"#18201d"],[.07,"#68705a"],[.23,"#4d5345"],[.79,"#393d32"],[.95,"#545747"],[1,"#20241e"]])}
    ${gradient("tank",1,[[0,"#121b1a"],[.18,"#404941"],[.33,"#6d7261"],[.59,"#4e594f"],[.98,"#222824"]])}
    ${gradient("pipe",0,[[0,"#161713"],[.22,"#68614c"],[.4,"#3c3a2d"],[.81,"#262820"],[1,"#121310"]])}
    ${gradient("floor",0,[[0,"#1b1a16"],[.29,"#40382b"],[1,"#181819"]])}
    ${gradient("stairs",0,[[0,"#1b1c18"],[.64,"#444038"],[1,"#211f1a"]])}
    <radialGradient id="security-wallwash" cy=".28" r=".68"><stop stop-color="#a87342" stop-opacity=".32"/><stop offset="1" stop-color="#2b221b" stop-opacity="0"/></radialGradient>
    <radialGradient id="security-vignette" r=".71"><stop offset=".34" stop-color="#030606" stop-opacity="0"/><stop offset="1" stop-color="#030606" stop-opacity=".63"/></radialGradient>
    <radialGradient id="security-floorwash"><stop stop-color="#b77b44" stop-opacity=".24"/><stop offset="1" stop-color="#936038" stop-opacity="0"/></radialGradient>
    <radialGradient id="security-glass"><stop stop-color="#93ae9b" stop-opacity=".21"/><stop offset="1" stop-color="#020806" stop-opacity=".47"/></radialGradient>
    <pattern id="security-masonry" patternUnits="userSpaceOnUse" width="488" height="294">
     ${tier()==="low"?"":image("masonry",0,0,244,147)+`<g transform="translate(488 0) scale(-1 1)">${image("masonry",0,0,244,147)}</g><g transform="translate(0 294) scale(1 -1)">${image("masonry",0,0,244,147)}</g><g transform="translate(488 294) scale(-1 -1)">${image("masonry",0,0,244,147)}</g>`}
    </pattern>
    <pattern id="security-scan" patternUnits="userSpaceOnUse" width="4" height="3"><path d="M0 .5h4" stroke="#06170d" opacity=".46"/></pattern>
   </defs>`;

  function wall(power){
    const detailed=tier()!=="low", high=tier()==="high";
    return `<path d="M0 0h1280v500H0Z" fill="#24241e"/>
      ${detailed?`<path d="M0 0h1280v500H0Z" fill="url(#security-masonry)" opacity="${high?.57:.35}"/>`:""}
      <path d="M0 130h1280M0 253h1280M0 377h1280M0 494h1280" stroke="#120f0c" opacity=".48" stroke-width="4"/>
      <path d="M0 132h1280M0 255h1280M0 379h1280" stroke="#777058" opacity=".24"/>
      ${[48,280,516,748,984,1212].map((x,i)=>`<path d="M${x} 78v52m115 124v123m-115 0v118m0-361v117" stroke="#0f110e" opacity="${i%2?.4:.63}" stroke-width="3"/>`).join("")}
      <path d="M0 499h1280v221H0Z" fill="url(#security-floor)"/>
      ${detailed?image("concrete",0,500,1280,220,high?.54:.33):""}
      <path d="M0 499h1280" stroke="#181713" stroke-width="7"/>
      <path d="M0 502h1280M394 503l-118 217m586-217 136 217" stroke="#605442" opacity=".31" stroke-width="1.6"/>
      ${power?`<path d="M0 38h1280v462H0Z" fill="url(#security-wallwash)"/><ellipse cx="620" cy="571" rx="510" ry="108" fill="url(#security-floorwash)"/>`:""}
      ${[181,882].map(x=>`<g><path d="M${x} 77h23v423l-8 9h-26l11-13Z" fill="#39362e" stroke="#141613" stroke-width="4"/>
        <path d="M${x+4} 80v414m2-346h14m-14 70h14m-14 70h14m-14 70h14m-14 70h14" fill="none" stroke="#7d6a51" opacity=".49" stroke-width="2"/>
        <path d="M${x+19} 80v418" stroke="#24211c" stroke-width="4"/></g>`).join("")}
      <path d="M0 48h1280v22H0Z" fill="url(#security-pipe)" stroke="#151612" stroke-width="3"/>
      <path d="M0 52h1280" stroke="#85745a" opacity=".44" stroke-width="2"/>
      ${[73,302,583,878,1184].map(x=>`<path d="M${x} 46h14v26h-14z" fill="url(#security-pipe)" stroke="#171814" stroke-width="2"/><path d="M${x+2} 49v20" stroke="#827157" opacity=".55" stroke-width="1.6"/>`).join("")}
      ${FixtureLight.hang("basement-pendant",640,126,{roof:54,lit:power,wide:1.04,enamel:"#474838",spill:[640,540,392]})}`;
  }

  const bolts = (pts,r=2) => pts.map(([x,y])=>`<circle cx="${x+.7}" cy="${y+.9}" r="${r+1.1}" fill="#111411"/><circle cx="${x}" cy="${y}" r="${r}" fill="#676553"/><path d="M${x-r*.58} ${y+r*.56}l${r*1.16} ${-r*1.12}" stroke="#24221c" stroke-width=".8"/>`).join("");
  function boiler(feed){
    return `<g id="v_boiler"><ellipse cx="269" cy="543" rx="66" ry="14" fill="#0a0c0b" opacity=".54"/>
      <path d="M225 429v120h16l11-108m37 0v108h13l9-107" fill="url(#security-tank)" stroke="#1c211f" stroke-width="4"/>
      <path d="M260 305V266q0-16 16-16h32v-51m-99 281h-7V358" fill="none" stroke="#141613" stroke-width="15"/>
      <path d="M260 305V266q0-16 16-16h32v-51" fill="none" stroke="#655e49" stroke-width="7"/>
      <path d="M211 350c0-43 17-54 54-54 38 0 54 13 54 54v140c-3 20-22 33-54 33-34 0-52-14-54-32Z" fill="url(#security-tank)" stroke="#141815" stroke-width="4"/>
      ${texture("pressure-tank","steel","M213 350c0-41 17-52 52-52 37 0 52 13 52 52v140c-3 18-22 31-52 31-32 0-50-14-52-30Z",212,298,106,224,.42)}
      <path d="M214 350q48 14 102 0m-102 140q53 20 102 0" fill="none" stroke="#899078" opacity=".44" stroke-width="2.6"/>
      <path d="M213 362q53 12 104 0m-103 122q50 20 101 0" fill="none" stroke="#222018" stroke-width="4"/>
      <path d="M227 369v91M311 390l-6 16m-72 64l7 11" fill="none" stroke="#a17555" stroke-width="2.5" opacity=".59"/>
      <circle cx="266" cy="357" r="24" fill="#2b2c23" stroke="#151713" stroke-width="3"/>
      <circle cx="266" cy="356" r="18" fill="#a49672" stroke="#615944" stroke-width="2"/>
      ${Array.from({length:9},(_,i)=>`<path d="M266 341v3" transform="rotate(${-110+i*28} 266 356)" stroke="#37362a" stroke-width="1.2"/>`).join("")}
      <path d="M265 357l8-11" stroke="#7b382e" stroke-width="2"/><circle cx="266" cy="356" r="2.6" fill="#37342a"/>
      <path d="M299 431h18m-9-9v19" stroke="#887253" stroke-width="3"/><circle cx="308" cy="431" r="11" fill="none" stroke="#8b5336" stroke-width="3"/>
      ${feed?`<path d="M325 311q0 32-26 32h-26" fill="none" stroke="#9f8454" stroke-width="4"/><path d="M247 374l-3 4m42-4 4-5" stroke="#b7a27d" stroke-width="2"/>`:""}
      </g>`;
  }

  function breaker(power){
    return `<g id="v_breaker" transform="translate(246 144)">
      <path d="M27 0v-62m13 152v38" stroke="#171a16" stroke-width="12"/>
      <path d="M27 0v-62m13 152v38" stroke="#676853" stroke-width="5"/>
      <path d="M1 8h60l10 7v97H1Z" fill="#242925" stroke="#121612" stroke-width="4"/>
      <path d="M4 10h56v91H4Z" fill="url(#security-tank)" stroke="#666658" stroke-width="1.8"/>
      ${tier()==="high"?image("steel",5,12,53,87,.24):""}
      ${bolts([[10,17],[54,17],[10,94],[54,94]])}
      <path d="M21 35h24v48H21Z" fill="#171b17" stroke="#74674e" stroke-width="2"/>
      <path d="M32 ${power?57:61}v${power?-16:15}" stroke="#b8ad86" stroke-width="7" stroke-linecap="round"/>
      <path d="M23 ${power?44:72}h18" stroke="${power?"#6a956f":"#a3543c"}" stroke-width="4"/>
      <circle cx="34" cy="25" r="4.6" fill="${power?"#b2d093":"#af593f"}" stroke="#232019"/>
    </g>`;
  }

  function bench(){
    return `<g id="v_security-bench">
      <path d="M322 573h558l45 17H311Z" fill="#0c0f0d" opacity=".6"/>
      <path d="M353 405h31v171h-23zM826 406h32l-11 169h-22Z" fill="url(#security-tank)" stroke="#191d19" stroke-width="4"/>
      ${texture("bench-legs","paint","M353 405h31v171h-23zM826 406h32l-11 169h-22Z",352,405,505,171,.48)}
      <path d="M370 521h468v15H370Z" fill="url(#security-body)" stroke="#28281f" stroke-width="3"/>
      <path d="M381 420q6 78 42 76t49-74m306 0q-3 76-33 70l-32-51m92-19q-15 115-74 106" fill="none" stroke="#151a17" stroke-width="4"/>
      <path d="M343 398h533l15 10H330Z" fill="#82735a" stroke="#21231c" stroke-width="2"/>
      <path d="M331 410h559v16H331Z" fill="url(#security-tank)" stroke="#252620" stroke-width="2"/>
      ${tier()!=="low"?image("paint",334,413,552,10,.56):""}
      <path d="M333 409h554M343 422h50m36 0h41m115-1h84m110 0h87" stroke="#b69a70" opacity=".6" fill="none"/>
      ${bolts([[362,418],[847,418],[368,541],[840,540]],2.2)}
    </g>`;
  }

  function crt(i,x,y,on,{time="",returning=false,mark=""}={}){
    const off=i===4, detailed=tier()!=="low", rich=tier()==="high";
    const screen="M15 15Q56 10 98 15Q103 40 98 65Q57 70 15 65Q10 40 15 15Z";
    return `<g id="v_mon${off?5:i}" transform="translate(${x} ${y})${off?" rotate(-7 62 55)":""}" data-security-crt="${on?"on":"off"}">
      <defs><clipPath id="security-glass-${i}"><path d="${screen}"/></clipPath></defs>
      <path d="M2 9l13-8h99l10 11v79l-12 10H0V13Z" fill="#252a24" stroke="#121710" stroke-width="3.5"/>
      <path d="M14 2h98l10 9H5Zm98 10 12 1v78l-12 9Z" fill="url(#security-pipe)"/>
      <path d="M6 10h105v86H5Z" fill="url(#security-body)" stroke="#1e211a" stroke-width="2"/>
      <path d="M9 11h99M8 12v78" stroke="#a39672" opacity=".65"/>
      <path d="M11 12Q56 6 102 12Q108 40 102 69Q57 75 11 69Q4 40 11 12Z" fill="#121913" stroke="#837b61" stroke-width="1.25"/>
      <g clip-path="url(#security-glass-${i})">
        <path d="${screen}" fill="${on?"#254633":"#141b18"}"/>
        ${on&&detailed&&!off?image("crt-"+(i+1),10,10,95,61,rich?.95:.68):""}
        ${off&&returning?`<path d="M19 56h77M35 51V37l17-11 17 11v16" stroke="#a1b08e" stroke-width="2" fill="none"/>`:""}
        <path d="${screen}" fill="url(#security-glass)"/>
        ${on&&rich&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches?
          `<path d="M12 12h88v2H12Z" fill="#afd59b" opacity=".16" data-security-sweep>
            <animateTransform attributeName="transform" type="translate" from="0 -4" to="0 58" dur="${5+i*.8}s" repeatCount="indefinite"/>
          </path>`:""}
        ${on?`<path d="${screen}" fill="url(#security-scan)" opacity="${rich?.77:.46}"/>
          <path d="M14 22h48v10H14ZM62 54h37v11H62Z" fill="#07100b" opacity=".62"/>
          <text x="17" y="30" fill="#c9e6ac" font-family="monospace" font-size="9.5" letter-spacing=".1">CAM 0${i+1}</text>
          <text x="96" y="63" fill="#d2e8b5" font-family="monospace" font-size="10" text-anchor="end">${time}</text>${mark}`:""}
        ${off&&!on?`<path d="M54 41 41 35 28 37 16 17m38 24L55 28l16-17M54 41l11 8 8 16M54 41 41 62M54 41l21-6 23 11m-44-5L31 54" stroke="#8c9688" opacity=".46" fill="none"/>`:""}
        <path d="M16 23Q34 13 57 14L17 30Z" fill="#c3d9b2" opacity=".16"/>
      </g>
      ${[77,81,85,89].map(v=>`<path d="M16 ${v}h29m-28 1h27" stroke="#1a201b" stroke-width="1.9"/>`).join("")}
      ${[65,86].map(v=>`<circle cx="${v}" cy="83" r="6" fill="#272c24" stroke="#827b5e"/><path d="M${v} 79v4" stroke="#b0a281" opacity=".8"/>`).join("")}
      <circle cx="102" cy="85" r="3.8" fill="#182117"/><circle cx="102" cy="85" r="2.1" fill="${on?"#c7ee8a":"#57493a"}"/>
      <path d="M119 31v47m-3-43v40" stroke="#121812" stroke-width="1.7" stroke-dasharray="2 2"/>
      ${bolts([[12,92],[108,93]],1.3)}<path d="M17 98v4h16v-4m55 0v4h15v-4" stroke="#151715" stroke-width="4"/>
    </g>`;
  }

  function floorMonitor(returning){
    return `<g><path d="M392 618q89-7 121 15q28 9 37-34" stroke="#0f1513" stroke-width="7" fill="none"/>
      <path d="M514 635h14" stroke="#797461" stroke-width="3"/>${crt(4,386,536,returning,{time:"6:52",returning})}</g>`;
  }

  function texture(id, file, d, x,y,w,h,opacity){
    if(tier()==="low")return "";
    return `<defs><clipPath id="security-skin-${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#security-skin-${id})">${image(file,x,y,w,h,opacity)}</g>`;
  }

  function opening({id,x,y,w,h,label,right=false}){
    const top=x+w*.23, topW=w*.54, end=y+h;
    const topD=`M${top} ${y}h${topW}L${x+w} ${end}H${x}Z`;
    const inD=`M${top+5} ${y+5}h${topW-10}L${x+w-12} ${end-6}H${x+12}Z`;
    let steps="";
    for(let n=0;n<6;n++){
      const t=n/6,s=(n+1)/6, cy=y+18+(h-25)*s*s, prior=y+18+(h-25)*t*t;
      const xl=top+5+(x-top+9)*(cy-y)/h, xr=x+w-(xl-x);
      steps+=`<path d="M${xl} ${cy}l5 ${prior-cy}H${xr-5}l5 ${cy-prior}Z" fill="${["#0e1410","#191d17","#252720","#302f26","#3d372c","#484032"][n]}"/><path d="M${xl} ${cy}H${xr}" stroke="#a59772" stroke-width="${1+n*.19}" opacity=".56"/>`;
    }
    return `<g id="v_${id}"><path d="${topD}" fill="#5e594a" stroke="#1b1d18" stroke-width="5"/>
      <path d="${inD}" fill="url(#security-stairs)" stroke="#151814" stroke-width="2"/>
      <path d="M${top+7} ${y+8}h${topW-14}l10 10H${top-3}Z" fill="#090e0c"/>
      ${steps}<path d="M${x+4} ${end-1}h${w-8}" stroke="#746b56" stroke-width="3"/>
      <path d="M${top} ${y}v-19m0-2 ${x-top+6} ${h-16}v${36}m${w-12} 0v-36L${top+topW} ${y-21}v21" fill="none" stroke="#242823" stroke-width="5"/>
      <path d="M${top} ${y-21} ${x+6} ${end-36}M${top+topW} ${y-21} ${x+w-6} ${end-36}" fill="none" stroke="#776d53" stroke-width="1.9"/>
      ${bolts([[x+11,end-4],[x+w-11,end-4],[top+9,y+2],[top+topW-8,y+2]],1.5)}
      ${RoomArt.doorCaption(label,right?x+w-55:x+w/2,right?end-4:end+16,{width:right?68:94})}
    </g>`;
  }

  return {defs,wall,boiler,breaker,bench,crt,floorMonitor,texture,opening};
})();
