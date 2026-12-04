/* The beam and bearer tracks are separate SVG surfaces. Nothing is taken from reference games. */
const BlankTrackArt = (() => {
  const h = BlankTrack.has;
  const id = name => "v_track-"+name;
  const boothArt = () => !BlankTrack.showEntry() ? "" :
    `<g id="v_track-entry"><path d="M27 439V217q0-42 49-50 50 8 50 50v222Z" fill="#232521" stroke="#83755b" stroke-width="8"/>
      <path d="M41 428l13-104h43l16 104Z" fill="#494b40"/><path d="M45 413h64m-61-19h60m-55-23h49" stroke="#978365" stroke-width="4"/>
      <path d="M37 214h81" fill="none" stroke="#c2a576" stroke-width="3"/></g>`;
  const boothSpots = () => BlankTrack.showEntry()? [["track-entry",21,161,108,283,"Follow the open loading passage"]]:[];
  function arch(name,x,y,w=148,deck="steps") {
    return `<g id="${id(name)}" transform="translate(${x} ${y})">
       <path d="M0 331V74Q0 15 ${w/2} 2Q${w} 16 ${w} 74v257Z" fill="#252d2b" stroke="#766852" stroke-width="10"/>
       <path d="M11 328V82q1-46 ${w/2-11}-63 ${w/2-11} 17 ${w/2-11} 63v246Z" fill="#1d2220"/>
       ${deck==="steps"?`<path d="M14 330l${w*.26} -108h${w*.25}l${w*.35} 108Z" fill="#4c5146"/>
         <path d="M19 309h${w-35}m-${w-49}-25h${w-59}m-${w-71}-24h${w-78}" stroke="#867e61" stroke-width="4" opacity=".66"/>`:""}
       <path d="M8 103v214m${w-16}-214v214" stroke="#a59371" fill="none" stroke-width="2" opacity=".45"/>
     </g>`;
  }
  function cage(x,y,w,height) {
    return `<g transform="translate(${x} ${y})"><path d="M0 0h${w}v${height}H0Z" fill="#333a33" fill-opacity=".87" stroke="#514937" stroke-width="8"/>
    ${Array.from({length:8},(_,i)=>`<path d="M${9+i*(w-18)/7} 3v${height-6}" stroke="#71674d" stroke-width="5"/>`).join("")}
    <path d="M3 ${height*.41}h${w-6}m-${w-6} ${height*.41}h${w-6}" stroke="#4a4839" stroke-width="8"/></g>`;
  }
  function fixture(name,x,y,w,hgt, source) {
    return `<g id="${id(name)}" transform="translate(${x} ${y})">
      <rect width="${w}" height="${hgt}" rx="3" fill="#84735a" stroke="#453b2a" stroke-width="7"/>
      <path d="M12 12h${w-24}v${hgt-24}H12Z" fill="#b3a07a" stroke="#665743" stroke-width="2"/>
      <path d="M21 24h37v16h37v23h${w-116}M21 49h26v-16h51v15h${w-119}M21 66h21v-8h49v-34h${w-112}" fill="none" stroke="#61513c" stroke-width="3"/>
      <circle cx="21" cy="24" r="3" fill="#493d31"/><circle cx="${w-21}" cy="63" r="3" fill="#493d31"/>
      ${source?'<path d="M51 81h15m5 0h8m8 0h19" stroke="#594c36" fill="none" stroke-width="2"/>':""}
    </g>`;
  }
  function spot(hs,name,x,y,w,height,label) { return hs("track-"+name,x,y,w,height,label,id(name)); }
  function falloff(x,y,ir=260) { return `<ellipse cx="${x}" cy="${y}" rx="${ir}" ry="${ir*.9}" fill="url(#track-practical)" pointer-events="none"/>`; }
  function lamp(x,y) {
    return `<path d="M${x} 0v${y-21}" stroke="#282b22" stroke-width="8"/>${falloff(x,y,418)}
      <path d="M${x-40} ${y}l15-26h50l15 26Z" fill="#987957" stroke="#453729" stroke-width="6"/>
      <path d="M${x-31} ${y+3}h62" stroke="#e6bf86" stroke-width="7"/>`;
  }
  function view(name,tint,back,props,clicks,front="") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-blank-track-view="${name}">
    <defs>
      <linearGradient id="track-wall" x2="100%" y2="100%"><stop stop-color="${tint[0]}"/><stop offset=".56" stop-color="${tint[1]}"/><stop offset="1" stop-color="${tint[2]}"/></linearGradient>
      <linearGradient id="track-floor" x2="0%" y2="100%"><stop stop-color="#696352"/><stop offset="1" stop-color="#2b2c27"/></linearGradient>
      <radialGradient id="track-practical"><stop stop-color="#efb578" stop-opacity=".68"/><stop offset=".55" stop-color="#c88f61" stop-opacity=".2"/><stop offset="1" stop-color="#ad795b" stop-opacity="0"/></radialGradient>
      <linearGradient id="track-metal" x2="0%" y2="100%"><stop stop-color="#9d8c70"/><stop offset=".47" stop-color="#6e6554"/><stop offset="1" stop-color="#3b3c32"/></linearGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="#292b26"/>
      <path d="M138 112h1007v376H138Z" fill="url(#track-wall)"/>
      <path d="M0 0l138 112v376L0 720Zm1280 0-135 112v376l135 232Z" fill="#383932"/>
      <path d="M0 720h1280l-135-232H138Z" fill="url(#track-floor)"/>
      <path d="M139 110h1003M135 484h1003M107 540h1066M67 605h1134M25 681h1232m-921-193-126 232m357-232-36 232m267-232 40 232m185-232 130 232" stroke="#393a31" stroke-width="6" fill="none"/>
      ${Settings.get("quality")==="low"?"":`<g fill="none" stroke="#b09a78" opacity=".23">${Array.from({length:96},(_,i)=>{
        const x=(97+i*131)%1253, y=142+(i*43)%560; return `<path d="M${x} ${y}l${(i*11)%27+8} ${i%5-2}"/>`;
      }).join("")}</g>`}${back}
    </g><g id="layer-mid">${props}</g><g id="layer-front" pointer-events="none">${front}</g><g id="hotspots">${clicks}</g></svg>`;
  }
  function loading(hs) {
    const props=`${arch("booth",81,162,165)}${arch("points",1030,154,166)}
      ${fixture("near",400,187,232,104,true)}
      <path d="M279 532q261-30 598 7l99 55-492 32-221-31Z" fill="#252721" opacity=".64"/>
      <path d="M310 512l133-69h322l39 36-76 62-410 16Z" fill="#806d51" stroke="#443a2e" stroke-width="8"/>
      <path d="M339 552l8 66m354-77v52" stroke="#5d4c39" stroke-width="12"/>
      ${h("blank")?"":`<g id="v_track-blank"><path d="M445 493l35-23 124 5-26 27Z" fill="#9c987d" stroke="#554e3e" stroke-width="5"/>
      ${Array.from({length:5},(_,i)=>`<circle cx="${478+23*i}" cy="${488+i*.45}" r="3.6" fill="#605542"/>`).join("")}</g>`}
      <g id="v_track-crank"><path d="M872 455l114-17v143l-107 14Z" fill="#586051" stroke="#3d3d31" stroke-width="8"/>
       <circle cx="928" cy="518" r="42" fill="#77674e" stroke="#9c855c" stroke-width="6"/>
       <path d="M921 518l17 14 16-36m-23 29-26-22m36 23 12 22" stroke="#4b4736" stroke-width="7" fill="none"/>
       <path d="M953 501h23v-16" stroke="#b29966" stroke-width="10" fill="none"/>
       ${h("caught")?'<rect x="969" y="462" width="10" height="15" rx="2" fill="#c3875c"/>':""}</g>`;
    const click=spot(hs,"booth",70,151,183,352,"Return to the Projection Booth")
      +spot(hs,"points",1025,150,177,351,"Enter the points gallery")
      +spot(hs,"near",392,179,251,124,"Trace the near-side rails")
      +(h("blank")?"":spot(hs,"blank",424,449,203,96,"Take a punched blank leader"))
      +spot(hs,"crank",857,429,127,177,"Rewind the catch bar from the loading bay");
    return view("loading",["#323833","#5c5444","#302d26"],lamp(574,162),props,click);
  }
  function figure(x,y,turned) {
    return `<g data-track-figure="${turned?"tracking-blank":"blocking"}" transform="translate(${x} ${y})">
      <path d="M-22 13Q-26-17-2-13 22-15 29 17l-18 27-19-2Z" fill="#22241f"/>
      <path d="M-18 39q-34 50-25 132l-23 67h108l-8-68q18-85-10-129Z" fill="#23261f" stroke="#494439" stroke-width="4"/>
      <path d="M-9 70l${turned?"-42 49-15 48":"39 57 28 30"}" stroke="#2d2f26" stroke-width="14" fill="none"/>
      <path d="M-8 10q3-6 15-4" fill="none" stroke="#81725a" stroke-width="2.4"/></g>`;
  }
  function points(hs) {
    const queued=BlankTrack.crossed(), caught=h("caught");
    const back=lamp(560,152)+`<path d="M802 188q111 37 365 12" fill="none" stroke="#645847" stroke-width="22"/>
      <path d="M808 184q111 37 357 11" fill="none" stroke="#a38d6a" stroke-width="5"/>
      ${caught?figure(992,242,false):queued?figure(370,216,true):figure(848,238,false)}`;
    const props=`${arch("load",63,168,156)}
      ${arch("bridge",1049,153,157,queued?"steps":"void")}
      ${!queued?`<g id="beam-fold"><path d="M1054 269h145v212h-145Z" fill="#575342" opacity=".59"/>${cage(1057,248,141,237)}</g>`:""}
      ${caught?'<path data-blank-catch="down" d="M1046 257h159v27h-159ZM1058 260v224m135-224v224" fill="#8e6648" stroke="#493527" stroke-width="9"/>':""}
      ${fixture("far",564,165,249,105,false)}
      <path d="M300 605q235-155 760-115l93 38q-417-11-660 136Z" fill="#262d27" opacity=".75"/>
      <path d="M293 593q316-135 783-96m-774 136q316-136 768-111" stroke="#8e8368" stroke-width="7" fill="none"/>
      <path d="M464 548l48 32m34-58 48 32m52-54 46 34m29-46 51 36m64-36 38 28m57-25 28 33" stroke="#676050" stroke-width="10"/>
      <g id="v_track-throw"><path d="M545 357h253l64 157-298 31-64-34Z" fill="url(#track-metal)" stroke="#4d4738" stroke-width="9"/>
        <path d="M562 370h220l32 112-245 28Z" fill="#706650" stroke="#393628" stroke-width="5"/>
        <path d="M598 399h146m-135 45h150" fill="none" stroke="#b39f74" stroke-width="8"/>
        <path d="M640 411l${queued?"48-37":"-29-39"}m102 73l${queued?"12-45":"-34-45"}" stroke="#dbbb84" stroke-width="9" fill="none" stroke-linecap="round"/>
        <circle cx="638" cy="412" r="13" fill="#665038" stroke="#3b3226" stroke-width="4"/>
      </g>
      ${h("mask")?"":'<g id="v_track-mask"><path d="M350 406l39-22 61 17-30 33-66-2Z" fill="#8b7759" stroke="#4b4031" stroke-width="5"/><path d="M367 409l22-15 41 12-28 18-15-11-14 5Z" fill="#524b3b" stroke="#ba9b70" stroke-width="3"/></g>'}
      ${queued?falloff(355,429,200):falloff(1094,427,145)}`;
    const click=spot(hs,"load",55,156,173,348,"Return to the Loading Bay")
      +spot(hs,"far",555,154,267,128,"Trace the far-side rails")
      +(!h("mask")?spot(hs,"mask",326,367,151,96,"Take the spring mask"):"")
      +spot(hs,"throw",490,338,378,220,"Inspect the manual points")
      +spot(hs,"bridge",1044,146,171,356,queued?"Cross the covered bridge":"Inspect the bridge under the training lamp");
    return view("points",["#343a36","#4e4b3e","#2a302a"],back,props,click);
  }
  function receiving(hs) {
    const done=BlankTrack.done();
    const back=lamp(765,169)+`<path d="M403 209h511M395 194h540" fill="none" stroke="#606650" stroke-width="7"/>
      <path d="M403 179h517v36H403Z" fill="#545343" stroke="#363a32" stroke-width="6"/>
      ${Array.from({length:10},(_,i)=>`<path d="M${427+49*i} 181v31" stroke="#7d745c" stroke-width="4"/>`).join("")}`;
    const props=`${arch("back",69,157,171)}${FoldStairArt.trayArt()}
      ${arch("service",1011,153,177,done?"steps":"void")}${done?"":cage(1017,238,165,245)}
      <g id="v_track-file"><path d="M321 557q280-40 658 3l-70 71-599 10Z" fill="#242b25" opacity=".72"/>
        <path d="M318 495l135-122h379l150 114-71 75-589-10Z" fill="url(#track-metal)" stroke="#443c2e" stroke-width="10"/>
        <path d="M436 435l106-37 223 9 121 68-120 38-326-21Z" fill="#4b524b" stroke="#37372d" stroke-width="8"/>
        <path d="M526 453l47-28 173 11 58 26-71 34-199-20Z" fill="#c3ad83" stroke="#70644d" stroke-width="5"/>
        <path d="M560 456l146 15m-128-31 141 10m-109 27 107 10" stroke="#74674f" stroke-width="3"/>
        <path d="M547 457l-10 10 30 3" fill="none" stroke="#574b38" stroke-width="2"/>
        <path d="M360 552v63m529-55v58" stroke="#565344" stroke-width="16"/>
      </g>`;
    const click=spot(hs,"back",61,146,186,349,"Return across the covered bridge")
      +spot(hs,"file",419,390,470,147,"Inspect the original in the cold tray")
      +FoldStairArt.traySpot(hs)
      +(done?spot(hs,"service",1007,145,187,355,"Take the open service steps to the Booth"):"");
    return view("cold-tray",["#31413c","#4b5e52","#283026"],back,props,click);
  }
  return { boothArt,boothSpots,loading,points,receiving };
})();
