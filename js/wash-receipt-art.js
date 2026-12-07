/* Original pantry/washhouse staging. No texture downloads, props and paths share their room coordinates. */
const WashReceiptArt=(()=>{
  const id=name=>"v_stock-"+name;
  const spot=(name,x,y,w,h,label)=>[name,x,y,w,h,label];
  function portal(name,x,y,w,h,up=false){
    return `<g id="${id(name)}" transform="translate(${x} ${y})" data-wall-frame="${[x,y,w,h].join(",")}">
      <path d="M0 0h${w}v${h}H0Z" fill="#343633" stroke="#796954" stroke-width="9"/>
      <path d="M9 10h${w-18}v${h-20}H9Z" fill="#262629" stroke="#443a35" stroke-width="5"/>
      <path d="M10 11l${w*.22} 30v${h-65}L10 ${h-12}Z" fill="#635347" opacity=".76"/>
      ${up?`<g data-pantry-return-stair="up">
        <path d="M${w*.30} 45h${w*.41}v111h-${w*.41}Z" fill="#3e413b"/>
        <path d="M${w*.32} 49h${w*.37}v104h-${w*.37}Z" fill="#727166"/>
        <path d="M${w*.40} 93h${w*.18}v46h-${w*.18}Z" fill="#94806b" opacity=".46"/>
        ${Array.from({length:10},(_,i)=>{
          const k=i/10,n=(i+1)/10,row=t=>148+(h-160)*t**1.28,
           x=t=>w*(.295-.234*t),right=t=>w-x(t),hy=row(k),by=row(n);
          return `<path d="M${x(k)} ${hy}h${right(k)-x(k)}l${right(n)-right(k)} ${by-hy}H${x(n)}Z" fill="${i%2?"#49453b":"#514c42"}"/>
           <path d="M${x(k)+1} ${hy}H${right(k)-1}" fill="none" stroke="${i<4?"#979078":"#77705b"}" stroke-width="${.8+k*1.4}"/>`;
        }).join("")}
        <path d="M${w*.29} 123L17 ${h-33} M${w*.71} 123L${w-17} ${h-33}" fill="none" stroke="#655b4a" stroke-width="4"/>
      </g>`:`<path d="M20 ${h-14}l${w*.25} -75h${w*.17}l${w*.34} 75Z" fill="#796e55"/>
      ${[0,1,2].map(i=>`<path d="M${27+i*10} ${h-25-i*20}h${w-50-i*21}" stroke="#46392f" stroke-width="5"/>`).join("")}`}
      <path d="M2 2h${w-6}M4 5v${h-10}" stroke="#b49b76" stroke-width="4" opacity=".44"/></g>`;
  }
  function scene(name,hs,wall,props,spots,extra=""){
    const quality=Settings.get("quality"), hi=quality==="high", isWash=name==="wash";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-stock-room="${name}" data-door-wall="28,88,1252,491" data-stock-jam="${Number(!!WashReceipt.get("jam"))}">
    <defs>
      <linearGradient id="stock-wall" x2="1" y2="1"><stop stop-color="${wall}"/><stop offset="1" stop-color="#363135"/></linearGradient>
      <linearGradient id="stock-floor" x2="0" y2="1"><stop stop-color="#726d5e"/><stop offset="1" stop-color="#343338"/></linearGradient>
      <linearGradient id="stock-copper" x2=".8" y2="1"><stop stop-color="#c29a6d"/><stop offset=".41" stop-color="#81655b"/><stop offset="1" stop-color="#494343"/></linearGradient>
      <radialGradient id="stock-lamp"><stop stop-color="#ebc08e" stop-opacity=".38"/><stop offset="1" stop-color="#e4bf8f" stop-opacity="0"/></radialGradient>
    </defs>
    <g id="layer-back">${isWash?ServiceRoomArt.backdrop(true,quality):`
      <rect width="1280" height="720" fill="#282a2b"/>
      <path d="M28 88h1224v403H28Z" fill="url(#stock-wall)"/>
      <path d="M0 0l28 88v403L0 696Zm1280 0-28 88v403l28 205Z" fill="#363638"/>
      <path d="M0 720v-24l28-205h1224l28 205v24Z" fill="url(#stock-floor)"/>
      <path d="M28 163h1224M28 234h1224M28 305h1224M28 377h1224M28 449h1224M28 490h1224M95 556h1090M53 625h1174M11 692h1258" stroke="#403b3b" stroke-width="4" fill="none"/>
      <path d="M298 491 180 720m334-229-37 229m243-229 45 229m151-229 122 229" fill="none" stroke="#403b3b" stroke-width="5"/>
      ${hi?`<g stroke="#8b8775" opacity=".44">${Array.from({length:60},(_,i)=>{
        const x=155+(i*131)%964,y=104+(i*37)%364;return `<path d="M${x} ${y}l${5+i%17} ${i%3-1}"/>`;
      }).join("")}</g>`:""}
      <ellipse cx="649" cy="321" rx="413" ry="329" fill="url(#stock-lamp)" pointer-events="none"/>
      <path d="M648 0v95m-47 29 22-29h51l22 29Z" fill="#8a7059" stroke="#3d3332" stroke-width="7"/>
      <path d="M611 126h74" stroke="#f0c990" stroke-width="7"/>
    `} </g><g id="layer-mid">${props}</g><g id="layer-front">${isWash?ServiceTraces.art("wash",quality):""}</g>
    <g id="hotspots">${spots.map(([key,x,y,w,h,label])=>hs("stock-"+key,x,y,w,h,label,id(key))).join("")}${isWash?ServiceTraces.spot("wash",hs):""}${extra}</g></svg>`;
  }
  function pantry(hs,preview=false){
    const extra=ReturnedServingsRoom.entry(hs,preview),hasReturn=!!extra.art;
    const jam=!!WashReceipt.get("jam"), clip=!WashReceipt.get("clip");
    const spots=[spot("kitchen",63,159,174,335,"Return to the Kitchen"),spot("wash",1042,159,174,335,"Enter the Washhouse"),
      spot("ledger",410,171,262,140,"Read the stock ledger")];
    if(clip)spots.push(spot("clip",442,365,145,111,"Take the copper clip"));
    if(jam)spots.push(spot("muffler",721,255,238,260,"Close the pantry muffler"));
    return scene("pantry",hs,"#777563",`${portal("kitchen",68,164,164,327,true)}${portal("wash",1047,164,164,327)}${extra.art}
        ${FurnitureArt.shelfFrame("stock-rack",278,332,hasReturn?532:666,231,[357,466,549])}
        <path d="M433 383v170" stroke="#796249" stroke-width="9"/>
        ${Array.from({length:7},(_,i)=>`<path d="M${302+i*17} 389h12l2 65h-17Z" fill="${["#82765e","#5f6c66","#6d4b46"][i%3]}" stroke="#483630" stroke-width="3"/>`).join("")}
        <g id="${id("ledger")}"><path d="M419 181h248v119H419Z" fill="#a89275" stroke="#57463c" stroke-width="7"/>
          <path d="M439 204h197m-194 16h197m-198 18h116m-112 34h162" stroke="#6d5546" stroke-width="4"/>
          <path d="M441 253h75m51-23 47 40" stroke="#896159" stroke-width="5"/></g>
        ${clip?`<g id="${id("clip")}"><path d="M456 406l52-26 65 18-16 35-70 16Z" fill="url(#stock-copper)" stroke="#4d3a37" stroke-width="6"/>
          <path d="m477 411 29-15 46 13-8 15-47 11Z" fill="#453a39"/><path d="m457 409 24 7" stroke="#e9bb88" stroke-width="4"/></g>`:""}
        <g id="${id("muffler")}" ${hasReturn?'transform="translate(207 111) scale(.60 .83)"':""}><path d="M728 262h221v247H728Z" fill="#343237" stroke="#69564e" stroke-width="8"/>
          <path d="M761 315q2-37 78-44 65 14 73 44l18 99-20 26H760l-17-25Z" fill="url(#stock-copper)" stroke="#4d3c3b" stroke-width="6"/>
          <path d="M761 424h147m-104 8 39 25 32-25" stroke="#d6a675" stroke-width="5" fill="none"/>
          <path d="M731 358l57-16 39 33v119h-96Z" fill="#66585b" stroke="#433c43" stroke-width="5"/>
          ${jam?'<path d="M850 292q9-22 29-27m-14 40 27-20" stroke="#d8a179" stroke-width="7" fill="none"/><circle cx="921" cy="282" r="7" fill="#c77c65"/>':""}</g>`,spots,extra.hit);
  }
  function wash(hs){
    const jam=!!WashReceipt.get("jam"), wet=!WashReceipt.get("paper");
    const state=jam?"jammed":WashReceipt.get("filed")?"filed":WashReceipt.get("fit")?"seated":"empty";
    const view=WashReceipt.get("view")||{};
    const spots=[spot("pantry",63,159,174,335,"Return to the Cold Pantry"),spot("cradle",408,178,291,139,"Read the drain cradle"),spot("rinse",751,263,77,66,"Turn the rinse valve")];
    if(UnderpaintRoom.enabled())spots.push(spot("underpaint",1051,159,174,335,"Walk to the underpaint studio"));
    if(wet)spots.push(spot("paper",834,206,180,143,"Take the wet carbon"));
    if(!jam&&WashReceipt.pending())spots.push(spot("carrier",393,348,476,218,"Work the receipt carrier"));
    return scene("wash",hs,"#617473",`${ServiceRoomArt.shedDoor(id("pantry"),"stockpantry",68,164,164,327)}${UnderpaintRoom.entryArt()}
      ${ServiceRoomArt.washBench(Settings.get("quality"))}
      <g id="${id("cradle")}"><path d="M416 190h274v107H416Z" fill="url(#srv-paper)" stroke="#63554d" stroke-width="4"/>
        <path d="M431 213h245m-231 62h210" stroke="#70604f" stroke-width="4"/>
        <path d="M514 259a34 28 0 1 1 50-18l13-10m-10 21-3-12" fill="none" stroke="#654b48" stroke-width="5"/>
        <path d="M436 217h49v45h-49m174-40h46v37h-46" stroke="#9c876d" stroke-width="4" fill="none"/></g>
      ${wet?`<g id="${id("paper")}" transform="translate(182 0) scale(.75 1)"><path d="M891 219h200v118H891Z" fill="url(#srv-metal)" stroke="#48463f" stroke-width="4"/>
        <path d="m910 232 146 12 23 79-163-5-13-31Z" fill="url(#srv-paper)" stroke="#60534b" stroke-width="2"/>
        <path d="M927 257l100 12m-98 12 110 12m-92 4 88 10" stroke="#896962" stroke-width="3" fill="none"/>
        <path d="M924 219v18m112-18v21" stroke="#c1a27b" stroke-width="10" stroke-linecap="round"/>
        <path d="M936 312q20 9 50 4m26 8 31-3" fill="none" stroke="#6e5140" stroke-width="2.5" opacity=".68"/></g>`:""}
      <g id="${id("carrier")}">${WashStockFixtures.mounted(state,WashReceipt.edition(),view)}</g>`,spots);
  }
  // The existing passage goes down. Keep its upper mouth on the real
  // floor, away from the sink, table, fridge and the edge navigation.
  const entry=Object.freeze({id:"stock-entry",x:923,y:586,w:181,h:85,kind:"stair",label:"PANTRY",trim:"wood",rail:true});
  const entryArt=()=>WashReceipt.canVisit()?FloorHatchArt.draw(entry):"";
  const entrySpot=hs=>WashReceipt.canVisit()?hs("stock-entry",entry.x-5,entry.y-20,entry.w+10,entry.h+24,"Go down to the Cold Pantry",id("entry")):"";
  return {pantry,wash,entryArt,entrySpot};
})();
