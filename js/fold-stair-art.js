/* Original projected masonry, paper walls, and presswork. Hotspots follow their live passages. */
const FoldStairArt = (() => {
  const glyph=FoldStair.glyph;
  const mark=(key,x,y,w,h,label)=>[key,x,y,w,h,label];
  const id=name=>"v_fold-"+name;
  const motion=name=>RoomArt.consume(name)&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
  const led=(x,y,low=false)=>`<path d="M${x} 0v${y-23}" stroke="#211c1b" stroke-width="8"/>
    <ellipse cx="${x}" cy="${y+143}" rx="347" ry="296" fill="url(#fold-light)" pointer-events="none" opacity="${low?.58:1}"/>
    <path d="M${x-44} ${y}l19-25h50l19 25Z" fill="#785947" stroke="#39251e" stroke-width="6"/>
    <path d="M${x-34} ${y+4}h68" stroke="#e2ae78" stroke-width="7"/>`;
  function arch(name,x,y,w,type="stairs"){
    const live=type!=="void";
    return `<g transform="translate(${x} ${y})" id="${id(name)}" data-fold-passage="${type}">
      <path d="M0 315V91Q4 21 ${w/2} 3Q${w-3} 25 ${w} 91v224Z" fill="${live?"#302b29":"#181619"}" stroke="#b18c6e" stroke-width="8"/>
      <path d="M11 308V95q2-58 ${w/2-11}-80 ${w/2-11} 22 ${w/2-11} 80v213Z" fill="${type==="paper"?"#a18674":"#232126"}"/>
      <path d="M10 309V96Q13 33 ${w/2} 16q-${w*.38} 42-${w*.38} 83v210Z" fill="#76594f" opacity=".7"/>
      <path d="M${w-10} 308V94Q${w-14} 37 ${w/2} 16q${w*.37} 40 ${w*.37} 80v212Z" fill="#14141b" opacity=".68"/>
      ${type==="stairs"?`<path d="M13 304l${w*.34} -135h${w*.12}l${w*.32} 135Z" fill="#a88a72"/>
        ${Array.from({length:5},(_,i)=>`<path d="M${24+i*9} ${287-i*22}h${w-47-i*18}" stroke="#47352d" stroke-width="5"/>
          <path d="M${26+i*9} ${283-i*22}h${w-54-i*18}" stroke="#dec2a0" stroke-width="1.6" opacity=".58"/>`).join("")}`:""}
      ${type==="paper"?`<path d="M12 223l${w-25} 51v27H12Z" fill="#403335" opacity=".72"/>
        <path d="M12 219h${w-24}M12 299h${w-24}" stroke="#504444" stroke-width="5"/>`:""}
      ${live?`<path data-fold-thread="${type==="paper"?"still":"pulled"}" d="${type==="paper"?"M23 109v69":"M23 109q3 41 23 63"}"
        fill="none" stroke="#d7bda0" stroke-width="3.2" stroke-linecap="round"/>`:""}
      ${!live?`<path d="M17 116l${w-36} 159m-10-173-48 194" stroke="#564047" stroke-width="6" opacity=".48"/>`:""}
    </g>`;
  }
  function view(scene,hs,details,spots,wall,back=""){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-fold-view="${scene}" data-fold-phase="${FoldStair.mode()}">
     <defs>
       <linearGradient id="fold-wall" x2="100%" y2="100%"><stop stop-color="${wall}"/><stop offset="1" stop-color="#35292d"/></linearGradient>
       <linearGradient id="fold-floor" x2="0%" y2="100%"><stop stop-color="#7e6759"/><stop offset="1" stop-color="#322729"/></linearGradient>
       <radialGradient id="fold-light"><stop stop-color="#f2bf8b" stop-opacity=".46"/><stop offset="1" stop-color="#f2bf8b" stop-opacity="0"/></radialGradient>
     </defs>
     <g id="layer-back">
      <rect width="1280" height="720" fill="#272125"/>
      <path d="M141 111H1139V487H141Z" fill="url(#fold-wall)"/>
      <path d="M0 0l141 111v376L0 720zm1280 0-141 111v376l141 233z" fill="#362b31"/>
      <path d="M0 720h1280l-141-233H141Z" fill="url(#fold-floor)"/>
      <path d="M145 113h987M142 487h995M116 533h1040M76 590h1133M39 656h1215m-958-169L174 720m328-233-45 233m233-233 16 233m192-233 94 233" stroke="#342a2a" stroke-width="6" fill="none"/>
      ${Settings.get("quality")==="low"?"":`<g stroke="#bc997f" opacity=".23">${Array.from({length:86},(_,i)=>{
        const x=(i*127+147)%1270,y=124+i*37%515;return `<path d="M${x} ${y}l${7+i*9%25} ${i%3-1}"/>`;
      }).join("")}</g>`}${back}
     </g><g id="layer-mid">${details}</g><g id="layer-front"></g>
     <g id="hotspots">${spots.filter(Boolean).map(([name,x,y,w,h,label,target])=>hs(target?name:"fold-"+name,x,y,w,h,label,target||id(name))).join("")}</g>
    </svg>`;
  }
  function court(hs){
    const state=FoldStair.mode(), alive=state==="paper", safe=state==="open";
    const tier=Settings.get("quality"), shift=motion("court-fold-change");
    const spots=[mark("tray",37,151,161,338,"Return to the Cold Tray"),mark("relay",1074,152,168,345,"Enter the Relay Cell")];
    const rim=alive?arch("face",573,162,173,"paper"):arch(safe?"stair":"shut",573,162,173,safe?"stairs":"void");
    const paper=shift&&!alive?FoldWatchArt.shift({kind:safe?"restore":"collapse",x:573,y:162,width:173,tier}):"";
    if(alive||safe)spots.push(mark(alive?"face":"stair",568,158,181,324,alive?"Enter the paper lobby":"Climb the restored tenants’ stair"));
    const rows=FoldStair.edition().strips;
    const jambs=alive?rows.map((row,i)=>{
      const x=279+i*278;
      spots.push(mark("jamb-"+i,x-5,522,188,95,row.map(n=>FoldStair.names[n]).join(" · ")));
      return `<g id="${id("jamb-"+i)}" data-fold-jamb="${row.join("")}" transform="translate(${x} 530)" color="#241d1e">
        <path d="M0 2h174l-6 58H-6Z" fill="#bd9871" stroke="#634736" stroke-width="7"/>
        ${row.map((n,j)=>glyph(n,21+j*56,31)).join("")}</g>`;
    }).join(""):"";
    const fork=!FoldStair.get("fork")?`<g id="${id("fork")}"><path d="M325 373h143l17 37-179 8Z" fill="#614738" stroke="#a67f5b" stroke-width="5"/>
      <path d="M348 393h83m-33 0v-18h48m-49 18 13 8" fill="none" stroke="#d0ae79" stroke-width="7" stroke-linecap="round"/></g>`:"";
    if(fork)spots.push(mark("fork",306,350,179,70,"Take the spring fork"));
    const watcher=state==="shut"
      ? `<defs>${FoldWatchArt.gradients()}</defs>${FoldWatchArt.watcher({tier,motion:shift&&tier!=="low"})}`
      : "";
    return view("court",hs,`${arch("tray",43,155,148)}${arch("relay",1081,157,151)}${rim}${paper}
      ${watcher}${jambs}${fork}`,spots,"#84675c",led(661,168,state==="shut"));
  }
  function relay(hs){
    const state=FoldStair.mode(), alive=state==="paper", jam=state==="shut";
    const rewind=motion("relay-fold-rewind")&&alive
      ? FoldWatchArt.shift({kind:"rewind",x:1048,y:157,width:166,tier:Settings.get("quality")}) : "";
    const spots=[mark("court",56,152,170,340,"Return to the Fold Court"),mark("under",420,199,242,136,"Read the underside of the stair")];
    if(alive)spots.push(mark("back",1041,155,186,344,"Enter the back of the paper lobby"));
    if(!FoldStair.get("shoe"))spots.push(mark("shoe",335,432,170,93,"Take the wax foot"));
    if(jam)spots.push(mark("hide",726,266,270,281,"Hide behind the baffle"));
    const row=FoldStair.edition().underside;
    const props=`${arch("court",63,155,150)}${arch("back",1048,157,166,alive?"paper":"void")}${rewind}
      <g id="${id("under")}" color="#49382d"><path d="M425 209h234v116H425Z" fill="#b89977" stroke="#554131" stroke-width="7"/>
      <path d="M442 231h197m-197 70h192" stroke="#86694f" stroke-width="3"/>
      ${row.map((n,j)=>glyph(n,465+j*75,270,1.18)).join("")}</g>
      <path d="M309 446h220l28 86H294Z" fill="#6d5146" stroke="#42322d" stroke-width="7"/>
      <path d="M314 530l-4 68m213-68 14 70" stroke="#4c3a32" stroke-width="11"/>
      ${!FoldStair.get("shoe")?`<g id="${id("shoe")}"><path d="M350 473q4-27 57-32 52 3 72 27l-19 29-98 5Z" fill="#b69971" stroke="#735642" stroke-width="5"/><path d="M369 481l34-16 46 6" stroke="#705844" stroke-width="5" fill="none"/></g>`:""}
      <g id="${id("hide")}"><path d="M739 313l119-40 138 34v233l-126 15-131-31Z" fill="#846154" stroke="#473431" stroke-width="8"/>
      <path d="M866 281v267m-112-208 96-25m-95 54 98-25m37-24 94 22m-94 8 93 18" fill="none" stroke="#a98169" stroke-width="5"/>
      <path d="M752 527v33m231-25v33" stroke="#463332" stroke-width="8"/></g>`;
    return view("relay",hs,props,spots,"#735651",led(535,165));
  }
  function lobby(hs){
    const props=`${arch("court",62,153,156)}${arch("relay",1061,153,156)}
      <g id="${id("wall")}"><path d="M329 161h621v322H329Z" fill="#9b7a72" stroke="#5d463e" stroke-width="9"/>
      <path d="M370 434l173-191 131 149 77-140v182Z" fill="#372c2e" opacity=".72"/>
      <path d="M357 433h530m-456-29h370m-411-38h350m-285-38h275" stroke="#c6a287" stroke-width="5" opacity=".51"/>
      <path d="M457 448h431m-376-237 291 10" stroke="#493535" stroke-width="5" stroke-dasharray="15 8"/></g>`;
    return view("lobby",hs,props,[mark("court",55,145,170,348,"Return to the Fold Court"),mark("relay",1055,145,174,346,"Exit into the Relay Cell"),mark("wall",324,150,634,333,"Inspect the painted stair and its shadow")],"#a28379",led(843,182));
  }
  function stair(hs){
    const props=`${arch("court",55,156,165)}
      <g id="${id("banister")}"><path d="M231 523l497-79 303-75-99 118-562 145Z" fill="#866550" stroke="#4e3b35" stroke-width="7"/>
      ${Array.from({length:9},(_,i)=>`<path d="M${277+i*66} ${519-i*11}l${105-i*8} 31" stroke="#372c2a" stroke-width="6"/>`).join("")}
      <path d="M284 418l672-173 38 16-678 192Z" fill="#b58668" stroke="#533c33" stroke-width="7"/>
      <path d="M311 447v150m158-196v162m189-207v159m170-206v156m127-198v136" stroke="#6c4a3a" stroke-width="15"/>
      ${Array.from({length:11},(_,i)=>`<path d="M${465+i*24} ${384-i*6}l7 14" stroke="#523129" stroke-width="3"/>`).join("")}
      <path d="M927 275l60-16 39 19-78 26Z" fill="#d0ae84" stroke="#5c4431" stroke-width="5"/></g>`;
    return view("stair",hs,props+OffsetRoom.entryArt(),[mark("court",50,150,177,341,"Return to the Fold Court"),mark("banister",298,248,744,198,"Inspect the real banister"),OffsetRoom.entryMark()],"#8c7167",led(833,158));
  }
  const trayArt=()=>FoldStair.available()?arch("entry",270,168,116):"";
  const traySpot=hs=>FoldStair.available()?hs("fold-entry",264,166,128,317,"Enter the Fold Court",id("entry")):"";
  return {court,relay,lobby,stair,trayArt,traySpot};
})();
