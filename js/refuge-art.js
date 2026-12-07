/* Original interior artwork. Hardware, slings and shadows share their surface group. */
const RefugeArt = (() => {
  const has = Refuge.has;
  function arch(id,x,y,w,h) {
    return `<g id="v_${id}" transform="translate(${x} ${y})">
      <path d="M0 ${h}V70Q0 11 ${w/2} 3Q${w} 11 ${w} 70v${h-70}Z" fill="#21241e" stroke="#7c6951" stroke-width="11"/>
      <path d="M12 ${h}l29-91h${w-90}l38 91Z" fill="#595345"/>
      <path d="M10 ${h-2}h${w-22}m-${w-35} -22h${w-49}m-${w-59} -22h${w-67}m-${w-75} -22h${w-83}" fill="none" stroke="#9a8969" stroke-width="5" opacity=".58"/>
      <path d="M6 87v${h-102}m${w-12}-${h-102}v${h-102}" stroke="#b39365" fill="none" stroke-width="2" opacity=".42"/>
    </g>`;
  }
  const westBox={x:376,y:198,width:160,height:288};
  const westArt = () => Refuge.available() ? `<g data-wall-frame="363,185,186,301">${RoomArt.threshold("refuge-entry",westBox,{leaf:false,stone:"#716554",receiving:"refugeloft"})}</g>` : "";
  const westSpot = hs => Refuge.available() ? RoomArt.doorHit(hs,"refuge-entry",westBox,
    "Follow the hammock cloth through the open loft passage") : "";
  function frame(view, objects, spots, warm, caught=false) {
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-refuge-view="${view}">
      <defs>
        <linearGradient id="refuge-wall" x2="97%" y2="92%"><stop stop-color="${warm?"#43382e":"#2f3b36"}"/><stop offset=".49" stop-color="${warm?"#79593a":"#526154"}"/><stop offset="1" stop-color="#332e28"/></linearGradient>
        <linearGradient id="refuge-floor" x2="0%" y2="100%"><stop stop-color="#615749"/><stop offset="1" stop-color="#272822"/></linearGradient>
        <linearGradient id="refuge-felt"><stop stop-color="#4e4f3d"/><stop offset=".55" stop-color="#787459"/><stop offset="1" stop-color="#484735"/></linearGradient>
        <radialGradient id="refuge-lamp"><stop stop-color="#f1ba73" stop-opacity=".48"/><stop offset=".65" stop-color="#c5874f" stop-opacity=".12"/><stop offset="1" stop-color="#e3a66c" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="layer-back">
        <rect width="1280" height="720" fill="#2b2921"/>
        <path d="M139 82h990v412H139Z" fill="url(#refuge-wall)"/>
        <path d="M0 0l139 82v412L0 720Zm1280 0-151 82v412l151 226Z" fill="#3c3830"/>
        <path d="M0 720l139-226h990l151 226Z" fill="url(#refuge-floor)"/>
        <g stroke="#343128" stroke-width="5" opacity=".71" fill="none">
          <path d="M136 91h998M135 485h1002M111 537h1057M72 590h1129M41 646h1212M11 701h1256m-923-205-131 224m331-224-62 224m253-224 62 224m134-224 197 224"/>
          ${Array.from({length:11},(_,i)=>`<path d="M${154+i*88} 99v381"/>`).join("")}
        </g>
        ${Settings.get("quality")==="low"?"":`<g fill="none" stroke="#b49b72" opacity=".27">${Array.from({length:113},(_,i)=>{
          const x = (i*197+131)%1240, y=105+(i*47)%591; return `<path d="M${x} ${y}l${i%19+10} ${i%5-2}"/>`;
        }).join("")}</g>`}
        <ellipse cx="${warm?538:748}" cy="276" rx="587" ry="392" fill="url(#refuge-lamp)"/>
        <path d="M${warm?541:752} 0v112" fill="none" stroke="#333024" stroke-width="8"/>
        <path d="M${warm?503:714} 142l13-32h51l14 32Z" fill="#86684b" stroke="#443329" stroke-width="5"/>
        <path d="M${warm?509:720} 145h68" stroke="#e6c18a" stroke-width="8"/>
        ${caught?'<path d="M1089 191q-23-34-49 1l-12 58-42 95-31 138h143l7-71-10-147Z" fill="#26201b"/><path d="M1063 197q-13 6-9 34m10-18 13 3" fill="none" stroke="#7c5e43" stroke-width="3"/><path d="M997 339q29 12 61-9" fill="none" stroke="#514133" stroke-width="10"/>':""}
      </g>
      <g id="layer-mid">${objects}</g>
      <g id="layer-front"><path d="M0 720v-53l103 48 28 5Zm1280 0v-90l-146 90Z" fill="#292722" opacity=".58"/></g>
      <g id="hotspots">${spots}</g></svg>`;
  }
  function hit(hs,id,x,y,w,h,label) { return hs("refuge-"+id,x,y,w,h,label,"v_refuge-"+id); }
  function hammock(x,y,w,adult=false) {
    return `<g id="v_refuge-${adult?"tall":"small"}-hammock" transform="translate(${x} ${y})">
      <path d="M-38 115q${w/2} 44 ${w+76} 3l-40 63H17Z" fill="#2b2921" opacity=".59"/>
      <path d="M0 -128v153M${w} -135V29" stroke="#4a392d" stroke-width="8"/>
      <path d="M0 24q${w*.52} ${adult?141:108} ${w} 5-8 43-${w*.47} 63-73 5-${w*.39}-34Z" fill="url(#refuge-felt)" stroke="#3a3026" stroke-width="7"/>
      <path d="M4 34q${w*.5} 111 ${w-8} 4m-${w-47} 29 12 10m${w-83} -10-9 14" fill="none" stroke="#afa281" stroke-width="3" opacity=".68"/>
      <path d="M3 20l-6 11m${w+3}-6-2 12" stroke="#c1a675" stroke-width="7"/>
      ${adult?"":`<rect x="${w*.43}" y="88" width="18" height="12" rx="3" fill="none" stroke="#c9a36a" stroke-width="4"/>`}
    </g>`;
  }
  function loft(hs) {
    const {small,tall} = Refuge.pattern();
    const mark = i => 592 + i * 24;
    const things = `${arch("refuge-west",92,179,139,327)}
      ${arch("refuge-walk",1039,180,155,335)}
      ${hammock(345,330,193)}${hammock(654,304,226,true)}
      <g id="v_refuge-canvas">
        <path d="M551 170l224-12 21 141-244 11Z" fill="#8a7451" stroke="#453729" stroke-width="7"/>
        <path d="M563 177l205-12 17 125-220 9Z" fill="#b29a72"/>
        <path d="M585 269v-8h12v10Zm7 3h170" fill="none" stroke="#554835" stroke-width="3"/>
        ${Array.from({length:8},(_,i)=>`<path d="M${mark(i)} 269v9" stroke="#5f4c36" stroke-width="2"/>`).join("")}
        <path d="M${mark(small)-8} 225q0-13 9-13 11 9 9 26h-18Zm${mark(tall)-mark(small)-2} -22 7-12 14 2 5 46h-27Z" fill="#786343"/>
      </g>
      <g id="v_refuge-screen"><path d="M244 287l87-38v284l-87 30Z" fill="#453e32" stroke="#322a22" stroke-width="9"/>
        <path d="M252 294l71-32v249l-71 36Z" fill="url(#refuge-felt)"/>
        <path d="M265 302v217m19-229v223m20-234v215" fill="none" stroke="#393b30" stroke-width="3" opacity=".66"/>
        <path d="M314 392q35-16 29 41l-5 41" fill="none" stroke="#c5a16b" stroke-width="7"/>
        ${has("snag")?'<path d="M337 462v32" stroke="#e0ac6a" stroke-width="8"/>':""}
      </g>
      ${has("yoke")?"":'<g id="v_refuge-yoke"><path d="M486 551l112-11 19 9-84 20-48-3Z" fill="#21231c"/><path d="M493 550l47-19 42-5 19 9-27 4-14-2-62 23Z" fill="#8f7754" stroke="#574935" stroke-width="4"/><path d="M567 533l13-3" stroke="#c3a775" stroke-width="3"/></g>'}`;
    const spots = hit(hs,"west",82,162,158,349,"Return to the West Bedroom")
      + hit(hs,"walk",1022,177,178,349,"Cross into the balance walk")
      + hit(hs,"canvas",546,155,254,149,"Read the hanging canvas tracing")
      + hit(hs,"screen",244,263,115,298,"Reach the unload strap behind the felt screen")
      + (has("yoke")?"":hit(hs,"yoke",470,496,147,94,"Take the split yoke beneath the hammock"));
    return frame("loft",things+HeldStoolRoom.homeArt(),spots+HeldStoolRoom.homeSpot(hs),true);
  }
  function walk(hs) {
    const raised=has("lifted"), snag=has("snag"), brake=has("brake");
    const {stop}=Refuge.pattern();
    const things=`${arch("refuge-loft",67,164,160,334)}
      ${arch("refuge-stair",1042,182,150,335)}
      ${!raised?'<g data-refuge-shutter="closed"><path d="M1047 240h143v266h-143Z" fill="#544b3c" stroke="#332e27" stroke-width="6"/><path d="M1050 272h137m-137 33h137m-137 33h137m-137 33h137m-137 33h137m-137 33h137" stroke="#806c4e" stroke-width="5"/></g>':''}
      <path d="M250 537q368-85 837-33l57 70-563 55-377-35Z" fill="#282b26" opacity=".63"/>
      <path d="M239 510l131-70 660-3 68 107-604 24-274-33Z" fill="#77705b" stroke="#423d32" stroke-width="9"/>
      <g id="v_refuge-rail"><path d="M439 234h452v47H439Z" fill="#a48b61" stroke="#574f3b" stroke-width="5"/>
        <path d="M465 262h383" stroke="#54482f" stroke-width="3"/>
        ${Array.from({length:10},(_,i)=>`<path d="M${469+i*40} 254v17" stroke="#5c5038" stroke-width="3"/>`).join("")}
        <rect x="${462+(stop-1)*40}" y="241" width="16" height="17" fill="none" stroke="#423c2b" stroke-width="4"/>
      </g>
      <g id="v_refuge-winch">
        <path d="M563 389l288-26 39 93-332 31Z" fill="#837052" stroke="#433a2e" stroke-width="7"/>
        <path d="M581 458v86m273-92v72M612 387V262m185 115V262" stroke="#514635" stroke-width="13" fill="none"/>
        <ellipse cx="721" cy="402" rx="79" ry="42" fill="#353a33" stroke="#575141" stroke-width="6"/>
        <rect x="662" y="361" width="104" height="74" rx="28" fill="#847253" stroke="#544837" stroke-width="5"/>
        <path d="M685 369q19 25 0 58m24-59q18 27 0 61m26-62q14 25 0 59" stroke="#b69a6f" fill="none" stroke-width="4"/>
        <path d="M772 389h21v-23h17" fill="none" stroke="#ae946e" stroke-width="7"/>
        ${raised?'<path d="M643 340q54-40 91-9 42 24 69-19" stroke="#80775c" fill="none" stroke-width="11"/>':""}
      </g>
      <g id="v_refuge-brake"><path d="M292 419l157-12v110l-157 12Z" fill="#554b36" stroke="#473c2e" stroke-width="7"/>
        <path d="M351 482l${brake?"46-42":"-17-72"}" stroke="#bb9a60" fill="none" stroke-width="12" stroke-linecap="round"/>
        <circle cx="351" cy="479" r="13" fill="#9f8156" stroke="#473c2e" stroke-width="4"/>
        <path d="M306 503q56-18 126-3" fill="none" stroke="#7e795c" stroke-width="8"/>
      </g>
      ${!has("heel")?'<g id="v_refuge-heel"><path d="M331 310l63-20 50 7-8 22-86 22Z" fill="#79725a" stroke="#483f32" stroke-width="5"/><path d="M339 313l52-16 42 4" fill="none" stroke="#aca081" stroke-width="4"/></g>':""}
      ${raised?'<g id="v_refuge-sleeve"><path d="M885 510l34-18 109-7 16 30-145 29Z" fill="#352b22" opacity=".65"/><path d="M895 506l30-26 91-4 10 28-121 32Z" fill="#ae9369" stroke="#6a593d" stroke-width="5"/><path d="M910 508l20-18 76-6" stroke="#ccba8d" fill="none" stroke-width="3"/><path d="M937 509l15-22m18 15 16-19" stroke="#74583e" stroke-width="4"/></g>':""}
      ${snag?'<path data-refuge-catcher="down" d="M834 288v217h27V288m-59 28h88" fill="#927452" stroke="#504231" stroke-width="8"/>':""}`;
    const spots=hit(hs,"loft",57,156,176,348,"Return to the refuge loft")
      + hit(hs,"rail",432,218,471,96,"Inspect the fixed rail stop")
      + (!has("heel")?hit(hs,"heel",304,269,133,99,"Take the padded heel off the rail hook"):"")
      + (!raised?hit(hs,"brake",276,407,184,143,brake?"Release the felt brake":"Hold the drum with the felt brake")
        + hit(hs,"winch",545,325,317,219,"Set the lifting cradle"):"")
      + (raised?hit(hs,"sleeve",859,452,176,109,"Take Mara’s contact sleeve from under the cradle")
        + hit(hs,"stair",1053,182,142,327,"Take the revealed service stair to the West Bedroom"):"");
    return frame("balance-walk",things,spots,false,snag);
  }
  return {westArt,westSpot,loft,walk};
})();
