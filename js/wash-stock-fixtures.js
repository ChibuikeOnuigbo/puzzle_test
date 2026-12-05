/* Shared original copper, paper, and felt artwork for the two Washhouse views. */
const WashStockFixtures=(()=>{
  const wearCache=new Map();
  const p=(prefix,name)=>`url(#${prefix}-${name})`;
  function defs(id){
    const grad=(name,stops,xy='x2=".16" y2="1"')=>`<linearGradient id="${id}-${name}" ${xy}>${stops.map(([at,color])=>`<stop offset="${at}" stop-color="${color}"/>`).join("")}</linearGradient>`;
    return `<defs>
      ${grad("metal",[[0,"#d4ad78"],[.2,"#927452"],[.36,"#5d4e43"],[.68,"#3a3632"],[1,"#796453"]])}
      ${grad("edge",[[0,"#c8a781"],[.34,"#625143"],[.85,"#3a3030"],[1,"#19181d"]])}
      ${grad("well",[[0,"#222526"],[.72,"#353332"],[1,"#57463a"]])}
      ${grad("paper",[[0,"#ddbe91"],[.3,"#bb9d76"],[.68,"#a68868"],[1,"#786251"]],'x2=".72" y2="1"')}
      ${grad("felt",[[0,"#682f33"],[.4,"#472c31"],[.77,"#2f272c"],[1,"#231e25"]])}
      ${grad("red",[[0,"#c27a64"],[.48,"#853e3d"],[1,"#42282c"]])}
    </defs>`;
  }
  function wear(kind,x,y,w,h){
    const low=Settings.get("quality")==="low", key=`${kind}:${x}:${y}:${w}:${h}:${low}`;
    if(wearCache.has(key))return wearCache.get(key);
    const seed=kind==="paper"?19:kind==="felt"?37:11;
    const colors=kind==="paper"?["#6a4f3b","#eacc98","#866957"]:kind==="felt"?["#1a171d","#88515b","#472b33"]:["#b9a07e","#345751","#272523"];
    let m=seed;
    const rand=()=>{m=(Math.imul(m,1664525)+1013904223)>>>0;return m/4294967296;};
    const d=colors.map(()=>[]);
    for(let i=0;i<(low?45:140);i++){
      const a=x+rand()*w, b=y+rand()*h, len=.25+rand()*3.9, tilt=(rand()-.5)*1.8;
      d[i%3].push(`M${a.toFixed(1)} ${b.toFixed(1)}l${len.toFixed(1)} ${tilt.toFixed(1)}`);
    }
    const svg=`<g aria-hidden="true" pointer-events="none" opacity="${kind==="paper"?.34:.48}" data-carrier-wear="${kind}">${d.map((paths,i)=>`<path d="${paths.join("")}" fill="none" stroke="${colors[i]}" stroke-width="${i===0?.38:.66}"/>`).join("")}</g>`;
    wearCache.set(key,svg);return svg;
  }
  const screw=(x,y,r=3.1)=>`<g transform="translate(${x} ${y})"><circle r="${r+.6}" fill="#2a2728"/><circle r="${r}" cy="-.45" fill="#a08463"/><path d="m-${r-1} 1 ${2*r-2} -2" stroke="#3d302b" stroke-width=".8"/></g>`;
  function body(id){
    return `<g pointer-events="none">
      <path d="M13 16l11-8h194l15 12v108l-10 12H23l-11-10Z" fill="#1d1b20"/>
      <path d="M15 12h205l11 10v103l-11 11H24l-11-10V24Z" fill="${p(id,"metal")}" stroke="#362d29" stroke-width="2.8"/>
      <path d="M21 29l6-13h188l11 10m0 90-8 15H29l-11-10" fill="none" stroke="#ad8a66" opacity=".8" stroke-width="1"/>
      ${wear("metal",26,19,191,109)}
      <path d="M35 17h174v108H35Z" fill="${p(id,"well")}" stroke="#292629" stroke-width="3"/>
      <path d="M36 123h173" stroke="#a98262" opacity=".67" stroke-width="1.5"/>
      ${screw(24,23)}${screw(220,23)}${screw(24,122)}${screw(220,122)}
    </g>`;
  }
  const posts=[[64,37],[179,37],[179,107],[64,107]];
  function paper(id, plate, back){
    const [a,b]=posts[plate.clip];
    const nearTop=b<72,nearLeft=a<120;
    // The clip sits beside the physical notch cut from the currently visible face.
    const x=nearLeft?42:201, y=nearTop?23:121;
    const left=39,right=205,top=20,bottom=124, n=nearTop?16:-16;
    let polygon=`M${left} ${top}H${right}V${bottom}H${left}Z`;
    if(nearTop&&nearLeft)polygon=`M${left+17} ${top}H${right}V${bottom}H${left}V${top+15}Z`;
    if(nearTop&&!nearLeft)polygon=`M${left} ${top}H${right-17}L${right} ${top+15}V${bottom}H${left}Z`;
    if(!nearTop&&nearLeft)polygon=`M${left} ${top}H${right}V${bottom}H${left+17}L${left} ${bottom-15}Z`;
    if(!nearTop&&!nearLeft)polygon=`M${left} ${top}H${right}V${bottom-15}L${right-17} ${bottom}H${left}Z`;
    return `<g data-receipt-face="${back?"pressed":"ink"}">
      <path d="${polygon}" transform="translate(1 2)" fill="#131519" opacity=".88"/>
      <path d="${polygon}" fill="${p(id,"paper")}" stroke="#635044" stroke-width="1"/>
      <clipPath id="${id}-paper-cut"><path d="${polygon}"/></clipPath>
      <g clip-path="url(#${id}-paper-cut)">
      ${wear("paper",40,20,164,103)}
      <path d="M40 72h164m-82-49v99" stroke="#785c49" stroke-width="1.1" opacity=".65"/>
      <path d="M43 73h156m-76-46v91" stroke="#dfbf90" opacity=".52" stroke-width=".65"/>
      <path d="M90 51h64m-61 5h55m-60 31h68m-63 5h54" fill="none" stroke="#7f654f" opacity=".29" stroke-width=".7"/>
      ${posts.map(([gx,gy], i)=>{
        const oy=gy<72?8:-8;
        return `<circle cx="${gx}" cy="${gy+oy}" r="15.5" fill="${back?"#372f2c":"#563938"}" stroke="#896e57" stroke-width="1.2"/>
          <g transform="translate(0 ${oy})">${WashReceipt.glyph(plate.place[i],gx,gy)}</g>`;
      }).join("")}</g>
      <path d="M${x} ${y}l${nearLeft?13:-13} ${n}l${nearLeft?4:-4} -4l${nearLeft?-13:13} ${-n}Z" fill="#d6a672" stroke="#5f4231" stroke-width="1.2" data-carrier-clip/>
    </g>`;
  }
  function catchTab(id,corner){
    const [x,y]=[[43,21],[195,21],[195,123],[43,123]][corner];
    const a=corner===0||corner===3 ? -1:1,b=corner<2?1:-1;
    return `<path d="M${x} ${y}l${a*11} 0v${b*11}l${-a*11} ${-b*5}Z" fill="#d6b07a" stroke="#49372d" stroke-width="1.2" data-carrier-catch/>`;
  }
  function inspection(plate,back,dock,description){
    const id="wash-bench";
    return `<svg role="img" aria-label="${description}" viewBox="0 0 244 144" data-stock-clip="${plate.clip}" data-stock-mounted="${plate.place.join("")}" data-stock-back="${Number(back)}">
      ${defs(id)}${body(id)}${paper(id,plate,back)}${catchTab(id,dock)}
      <path d="M3 83h25v11H4Z" fill="${p(id,"edge")}" stroke="#413129" stroke-width="1.3"/>
      <path d="M214 85h14l9-7h4v13h-15l-9 7h-3Z" fill="${p(id,"edge")}" stroke="#413129" stroke-width="1.4"/>
    </svg>`;
  }
  function cradle(corner,reverse,label){
    const id="wash-cradle";
    return `<svg role="img" aria-label="${label}" viewBox="0 0 244 145" data-stock-cradle="${corner}" data-stock-reverse="${Number(reverse)}">
      ${defs(id)}${body(id)}
      <path d="M50 33h144v79H50Z" fill="#655a4c" opacity=".35"/>
      ${[0,1,2,3].map(i=>{const [a,b]=posts[i];return `<rect x="${a-12}" y="${b-11}" width="24" height="22" rx="4" fill="#292629" stroke="#806652" stroke-width="1.4"/>`;}).join("")}
      ${catchTab(id,corner)}
      <path d="${reverse?"M149 74a27 27 0 1 0-9 19m3-14-3 15 15-2":"M95 74a27 27 0 1 1 9 19m-3-14 3 15-15-2"}" stroke="#19191e" transform="translate(0 1.5)" stroke-width="4.7" fill="none"/>
      <path d="${reverse?"M149 74a27 27 0 1 0-9 19m3-14-3 15 15-2":"M95 74a27 27 0 1 1 9 19m-3-14 3 15-15-2"}" stroke="#d3b58a" stroke-width="3.2" fill="none"/>
    </svg>`;
  }
  function mounted(mode,ed,view){
    const id="wash-mount", plate=WashReceipt.display(ed,!!view.back,view.rotate||0);
    const fitted=mode==="seated",blocked=mode==="jammed",filed=mode==="filed";
    return `<g data-carrier-state="${mode}" pointer-events="none">${defs(id)}
      <path d="M412 471l68-93 284 3 117 78-54 65-336 14-82-34Z" fill="#211e22" opacity=".75"/>
      <path d="M424 425l55-62h274l97 57-10 55-39 44-311 10-69-55Z" fill="${p(id,"edge")}" stroke="#3a302e" stroke-width="5"/>
      <g transform="matrix(1.42 .018 -.23 .81 462 373)">
        ${body(id)}
        ${fitted||blocked?paper(id,plate,!!view.back):""}
        ${catchTab(id,ed.dock)}
        ${blocked?`<g transform="rotate(-7 130 81)" data-carrier-jam-shutter><path d="M28 62h200v38H28Z" fill="#221e24" transform="translate(0 4)"/>
          <path d="M26 61h201l3 36H27Z" fill="${p(id,"felt")}" stroke="#503739" stroke-width="2"/>${wear("felt",29,63,193,31)}<path d="M31 92h194" stroke="#a27467" stroke-width="1.8" opacity=".61"/></g>`:""}
        <path d="M218 46q15 2 16 13v29h-12V65q0-5-7-6Z" fill="${p(id,"edge")}" stroke="#382e2c" stroke-width="2"/>
        <g data-carrier-arm transform="rotate(${filed?-52:blocked?28:-7} 222 103)">
          <path d="M218 103l8-2 20-20 5 4-20 25h-13Z" fill="#332b29"/>
          <path d="M216 98h10l20-23 7 7-21 24h-14Z" fill="${p(id,"edge")}" stroke="#3e3027" stroke-width="1.5"/>
          <circle cx="249" cy="78" r="5.5" fill="${p(id,"metal")}" stroke="#43362b" stroke-width="1.4"/>
        </g>
      </g>
      <path d="M846 424q21 24 32-6v-48" stroke="#59493d" stroke-width="7" fill="none"/>
      <path d="M846 422q20 20 30-6v-45" stroke="#a18362" stroke-width="2.6" fill="none"/>
      ${blocked?`<circle cx="805" cy="400" r="8" fill="${p(id,"red")}" stroke="#3a2a27" stroke-width="2"/>`:""}
      ${filed?'<path d="M510 478q56 9 105 2" fill="none" stroke="#b08f66" opacity=".75" stroke-width="2"/>':""}
    </g>`;
  }
  return {inspection,cradle,mounted};
})();
