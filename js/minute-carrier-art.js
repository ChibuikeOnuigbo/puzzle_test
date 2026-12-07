/* Original cool-metal press rooms. The guard and carrier stay on their physical rails. */
const MinuteCarrierArt = (() => {
  const id=name=>"v_minute-"+name;
  const spot=(name,x,y,w,h,label)=>[name,x,y,w,h,label];
  function step(key,x,y,w,type="open"){
    const gate=type==="gate";
    return `<g id="${id(key)}" transform="translate(${x} ${y})" data-minute-passage="${type}">
      <path d="M0 321V51l20-45h${w-40}l20 45v270Z" fill="#5e5145" stroke="#332b29" stroke-width="7"/>
      <path d="M12 309V56l16-38h${w-56}l16 38v253Z" fill="#24262a"/>
      <path d="M12 309V56l16-38h${w-56}L42 69v240Z" fill="#82725d" opacity=".55"/>
      <path d="M31 307l${w*.23} -99h${w*.15}l${w*.28} 99Z" fill="${gate?"#3b3835":"#86735b"}"/>
      ${gate?`<path d="M16 105h${w-32}v190H16Z" fill="#433836" stroke="#645048" stroke-width="5"/>
        ${Array.from({length:6},(_,i)=>`<path d="M${25+i*(w-49)/5} 110v179" stroke="#a17c5c" stroke-width="5"/>`).join("")}`:
        Array.from({length:4},(_,i)=>`<path d="M${w*(.24+.065*i)} ${293-i*20}h${w*(.54-.13*i)}" stroke="#40362f" stroke-width="4"/>`).join("")}
    </g>`;
  }
  function view(name,hs,wall,props,spots,front=""){
    const low=Settings.get("quality")==="low";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-minute-room="${name}" data-minute-phase="${MinuteCarrier.phase()}">
    <defs>
      <linearGradient id="minute-wall" x2="1" y2=".46"><stop stop-color="${wall}"/><stop offset="1" stop-color="#29252a"/></linearGradient>
      <linearGradient id="minute-floor" x2="0" y2="1"><stop stop-color="#6a5d52"/><stop offset="1" stop-color="#353037"/></linearGradient>
      <linearGradient id="minute-steel" x2=".7" y2="1"><stop stop-color="#8f8573"/><stop offset=".43" stop-color="#55595c"/><stop offset="1" stop-color="#302e35"/></linearGradient>
      <radialGradient id="minute-light"><stop stop-color="#dfb083" stop-opacity=".35"/><stop offset="1" stop-color="#efbb88" stop-opacity="0"/></radialGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="#28262c"/>
      <path d="M143 86h988v393H143Z" fill="url(#minute-wall)"/>
      <path d="M0 20l143 66v393L0 680Zm1280 0-149 66v393l149 201Z" fill="#373038"/>
      <path d="M0 720v-40l143-201h988l149 201v40Z" fill="url(#minute-floor)"/>
      <path d="M143 478h987M112 520h1050M75 571h1125M40 623h1189M9 679h1260m-973-200L177 720m338-241-39 241m238-241 37 241m142-241 112 241" stroke="#332d33" stroke-width="7" fill="none"/>
      <path d="M143 84h990m-990 47h990m-990 328h990" stroke="#8e7869" stroke-width="7" opacity=".46"/>
      ${low?"":`<g stroke="#bba08c" opacity=".24">${Array.from({length:65},(_,i)=>{
        const x=(91+i*117)%1230,y=111+(i*49)%574;
        return `<path d="M${x} ${y}l${5+(i*11)%32} ${i%3-1}"/>`;
      }).join("")}</g>`}
      <ellipse cx="619" cy="304" rx="375" ry="327" fill="url(#minute-light)" pointer-events="none"/>
      <path d="M618 0v120" stroke="#271f24" stroke-width="7"/><path d="M573 139l23-22h46l23 22Z" fill="#85644d" stroke="#413036" stroke-width="6"/>
      <path d="M581 141h74" stroke="#e8b782" stroke-width="7"/>
    </g><g id="layer-mid">${props}</g><g id="layer-front" pointer-events="none">${front}</g>
    <g id="hotspots">${spots.map(([key,x,y,w,h,label])=>hs("minute-"+key,x,y,w,h,label,id(key))).join("")}</g></svg>`;
  }
  function rack(hs){
    const jam=MinuteCarrier.phase()==="jam", frame=!MinuteCarrier.get("frame");
    const spots=[spot("master",43,145,158,339,"Return to the master reel"),spot("gantry",1052,140,183,343,"Enter the Splice Gantry"),
      spot("rubbing",403,177,234,120,"Read the rack's contact rubbing")];
    if(frame)spots.push(spot("frame",385,359,250,97,"Take the split carrier"));
    if(jam)spots.push(spot("rewind",716,366,251,215,"Duck under the rack to the rewind wheel"));
    return view("rack",hs,"#7b665f",`${step("master",49,150,143)}${step("gantry",1059,146,160)}
      <path d="M276 337h690v225H276Z" fill="#392f33" stroke="#31252b" stroke-width="7"/>
      <path d="M279 343h692v25H279Zm-1 117h408v27H278Zm0 91h692v17H278Z" fill="url(#minute-steel)" stroke="#392f33" stroke-width="6"/>
      <path d="M280 369v194m225-187v171m182-170v184m275-183v180" stroke="#81725c" stroke-width="14"/>
      ${Array.from({length:8},(_,i)=>`<path d="M${296+i*21} ${423+i%2*6}l13-43 9 3-7 58Z" fill="${["#958362","#5a5656","#817469"][i%3]}"/>`).join("")}
      <g id="${id("rubbing")}"><path d="M406 184h224l-7 103-218-8Z" fill="#ad967e" stroke="#665047" stroke-width="6"/>
      <path d="M421 206h186m-178 17h180m-183 28h69" fill="none" stroke="#5c453d" stroke-width="5" opacity=".75"/>
      <path d="m489 248 14 9m7-15 15 11m9-17 14 7m8-10 12 12" stroke="#765247" stroke-width="7"/></g>
      ${frame?`<g id="${id("frame")}"><path d="M392 403l58-30 177 10-26 38-150 11Z" fill="#b6a58a" stroke="#593f38" stroke-width="6"/>
        <path d="M445 405l27-19 122 3-15 18-130 9Z" fill="#3e3037"/>
        <path d="M429 407l-14-12m187 16 16-16" stroke="#d3b393" stroke-width="5"/></g>`:""}
      <g id="${id("rewind")}"><path d="M708 373h248v181H708Z" fill="#28232a"/>
        <path d="M714 375h133l-15 176H709Z" fill="#5a484f" stroke="#342934" stroke-width="7"/>
        <path d="M722 402h97m-102 31h98m-99 30h94m-97 32 94 2" stroke="#78616a" stroke-width="5" opacity=".52"/>
        <circle cx="902" cy="507" r="31" fill="#544445" stroke="#9b835f" stroke-width="6"/>
        <path d="m883 527 23-26 15-14m-10 30-19-23" stroke="#b6a17a" stroke-width="5"/></g>`,spots);
  }
  function gantry(hs){
    const phase=MinuteCarrier.phase(), opened=phase==="through", jam=phase==="jam", comb=!MinuteCarrier.get("comb");
    const spots=[spot("rack",54,146,171,348,"Return to the Stock Rack"),
      spot("rule",422,165,341,147,"Read the underside of the knife")];
    if(!opened&&!jam)spots.push(spot("feed",419,347,444,201,"Set the press feed"));
    if(opened)spots.push(spot("mouth",1037,143,187,346,"Cross to the Delivery Mouth"));
    if(comb)spots.push(spot("comb",855,193,159,126,"Take the backing comb"));
    return view("gantry",hs,"#62595b",`${step("rack",60,150,151)}${step("mouth",1047,150,164,opened?"open":"gate")}
      <path d="M282 306h703v47H282Z" fill="url(#minute-steel)" stroke="#302832" stroke-width="9"/>
      <path d="M290 346v257m680-249v247" stroke="#42373c" stroke-width="19"/>
      <path d="M352 621 575 507h447l-71 114Zm-32-16 237-123h487" fill="url(#minute-steel)" stroke="#473b3f" stroke-width="7"/>
      <path d="M349 598 565 488m-4 133 158-130m-20 125 110-125m40 130 76-131m32 109 58-107" fill="none" stroke="#9a8970" stroke-width="6"/>
      <g id="${id("rule")}"><path d="M435 179h307l12 93-19 23H434Z" fill="#b19b81" stroke="#52413f" stroke-width="7"/>
        <path d="M452 203h268m-265 59h255" stroke="#755b52" stroke-width="4"/>
        <path d="M460 217h49v32h-49Zm62 0h49v32h-49Zm62 0h49v32h-49Zm62 0h49v32h-49Z" fill="#675150"/>
        <path d="M471 238h23m37-11 15 17m49-1 23-13m37 9h18" stroke="#d1b79a" stroke-width="4"/></g>
      ${comb?`<g id="${id("comb")}"><path d="M853 247h147v29H853Z" fill="#665654" stroke="#302831" stroke-width="6"/>
      <path d="M870 252q32-18 101-14l10 19-81 16Z" fill="#ad987e" stroke="#53434a" stroke-width="4"/>
      <path d="M900 254v20m45-24v17" stroke="#d0ae85" stroke-width="9"/></g>`:""}
      <g id="${id("feed")}"><path d="M432 393h341l81 55-27 104H448L418 459Z" fill="url(#minute-steel)" stroke="#373035" stroke-width="9"/>
        <path d="M479 412h271l53 34H459Z" fill="#85766b" stroke="#463940" stroke-width="6"/>
        <path d="M467 460h330v64H467Z" fill="#3a353e" stroke="#725951" stroke-width="5"/>
        <circle cx="526" cy="490" r="11" fill="#ad835b"/><circle cx="734" cy="490" r="11" fill="#ad835b"/>
        <path d="M550 490h156" stroke="#947867" stroke-width="5"/></g>
      ${jam?'<g data-minute-guard><path d="M782 347h238v218H782Z" fill="#564145" fill-opacity=".83" stroke="#472e36" stroke-width="10"/><path d="M790 369h219m-213 41h204m-215 42h226m-222 46h218m-220 43h227" stroke="#ae835f" stroke-width="8"/><path d="M808 347v222m54-222v222m58-222v222m56-222v222" stroke="#a1735d" stroke-width="6"/></g>':""}`,spots);
  }
  function mouth(hs){
    const done=MinuteCarrier.filed();
    const spots=[spot("back",48,146,160,353,"Go back along the rail"),spot("file",370,314,534,230,"Inspect the intact print")];
    if(done)spots.push(spot("shortcut",1037,150,175,351,"Take the passage to the master reel"));
    return view("mouth",hs,"#6b625a",`${step("back",56,151,145)}${step("shortcut",1044,155,158,done?"open":"gate")}
      <path d="M242 605q327-84 769-6l-69 60-631 10Z" fill="#28242b" opacity=".71"/>
      <g id="${id("file")}"><path d="M328 495 452 346h324l158 123-39 63-488 31Z" fill="url(#minute-steel)" stroke="#473741" stroke-width="10"/>
      <path d="M435 461 504 394h230l111 62-84 53-319 9Z" fill="#343037" stroke="#74615e" stroke-width="6"/>
      <path d="m499 449 122-44 147 31-68 56-174-11Z" fill="#c5aa85" stroke="#6f5348" stroke-width="5"/>
      <path d="M546 449l18-11 103 10m-39 18v-26l29-2v26m-21 0v-15h10v15m28-22 33 5" stroke="#76554b" fill="none" stroke-width="4"/>
      <text x="588" y="464" fill="#634943" font-family="Georgia" font-size="24">17</text>
      <path d="M409 552v73m480-98v75" stroke="#514148" stroke-width="17"/></g>`,spots);
  }
  const entryArt=()=>MinuteCarrier.available()&&!MinuteCarrier.filed()?step("entry",819,273,132):"";
  const entrySpot=hs=>MinuteCarrier.available()&&!MinuteCarrier.filed()
    ? hs("minute-entry",804,273,163,321,"Enter the under-press passage",id("entry")):"";
  return {rack,gantry,mouth,entryArt,entrySpot};
})();
