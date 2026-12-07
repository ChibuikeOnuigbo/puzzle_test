/* Shared interior geometry. Coordinates are in the 1280 × 720 stage. */
const RoomArt = (() => {
  const doorRatio = 0.36;
  const motion = new Set();
  let previewDepth=0;
  const maps = {};

  const layout = {
    staff: { x: 855, y: 178, width: 132, height: 322 },
    projection: { x: 39, y: 158, width: 126, height: 342 },
    linen: { x: 268, y: 160, width: 118, height: 316 },
    front: { x: 335, y: 170, width: 147, height: 322 },
    lodger: { x: 810, y: 156, width: 142, height: 320 },
    bathExit: { x: 12, y: 150, width: 127, height: 330 },
    spareExit: { x: 1133, y: 172, width: 133, height: 328 },
  };

  function aperture(width, height) {
    return `data-door-width="${width}" data-door-height="${height}"`;
  }

  function doorCaption(label, x, y, { lens = false, width = 54, fixed = false } = {}) {
    return `<g ${fixed ? 'data-door-fixed-mark="sign"' : 'data-door-mounted="label"'}>
      ${lens ? "" : `<rect x="${x-width/2}" y="${y-13.5}" width="${width}" height="20" rx="2" fill="#29231e" stroke="#a88b65"/>`}
      <text x="${x}" y="${y}" text-anchor="middle" fill="#d6c2a6" font-size="${lens ? 10.5 : 9}" font-family="system-ui,sans-serif"
        ${lens ? 'data-roomlabel="1"' : ""}>${label}</text>
    </g>`;
  }

  function frontFace(content, open, moving, face = "front") {
    // Front-mounted writing disappears at edge-on. Never paint it backwards on the rear.
    return `<g data-door-face="${face}" visibility="${open ? "hidden" : "visible"}">
      ${moving ? `<animate attributeName="visibility" values="${open ? "visible;hidden;hidden" : "hidden;visible;visible"}"
        keyTimes="0;.55;1" calcMode="discrete" dur=".41s" fill="freeze"/>` : ""}
      ${content}
    </g>`;
  }

  function latchSet(x,y){
    return `<g data-door-mounted="handle" transform="translate(${x} ${y})">
     <path d="M-5-13Q5-16 6-10V10Q5 15-5 13Z" fill="#513928" stroke="#271c18" stroke-width="1.75"/>
     <path d="M-4-12Q4-14 4-9v17" fill="none" stroke="#bd9666" stroke-width="1.6"/>
     <circle cy="-9" r="1" fill="#e1b882"/><circle cy="9" r="1" fill="#e1b882"/>
     <path d="M1-2q-7 1-14-1q-4-1-4 2t4 3q7 0 14-1Z" fill="#756047" stroke="#34251b" stroke-width="1.2"/>
     <path d="M-13-1L1-1" stroke="#d0aa76" stroke-width="1.4"/>
    </g>`;
  }

  function door(id, { x, y, width, height }, { label, color = "#624d3a", ajar = false, moving = false, receiving = "", leafFinish = "" } = {}) {
    const floor = y + height, hingeId = `v_${id}-opening`;
    const plate = label ? doorCaption(label,width/2,30.5) : "";
    return `<g id="v_${id}" ${aperture(width, height)} data-door-pose="${ajar ? "ajar" : "closed"}">
      <path d="M${x - 9} ${floor}V${y - 9}H${x + width + 9}V${floor}Z" fill="#211a16" stroke="#15120f" stroke-width="4"/>
      <path d="M${x - 5} ${floor - 5}V${y - 5}H${x + width + 5}" fill="none" stroke="#ab8965" stroke-width="2" opacity=".48"/>
      <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#171816"/>
      ${ajar && receiving && typeof DoorwayView !== "undefined"
        ? DoorwayView.slot(receiving,{x,y,width,height},{stageX:x+width/2}) : ""}
      ${ajar ? `<path d="M${x + 9} ${floor}l-22 38h${width + 38}l-26 -38Z" fill="#c7a67c" opacity=".15"/>` : ""}
      <defs><clipPath id="${hingeId}"><rect x="${x}" y="${y}" width="${width + 1}" height="${height}"/></clipPath></defs>
      <g clip-path="url(#${hingeId})">
        ${hinge(x,y,ajar,moving,[.24,.14],`
          <rect width="${width}" height="${height}" fill="${color}"/>
          <rect x="13" y="58" width="${width-26}" height="${height-82}" rx="2" fill="#171311" opacity=".24"/>
          <path d="M14 ${height-25}V59h${width-28}" fill="none" stroke="#211815" stroke-width="2" opacity=".65"/>
          <path d="M14 ${height-25}h${width-28}V59" fill="none" stroke="#b99c76" stroke-width="1.5" opacity=".32"/>
          <path d="M${width-4} 2v${height-3}" stroke="#392921" stroke-width="5"/>
          <path d="M4 4v${height-7}" stroke="#aa8a66" stroke-width="2" opacity=".5"/>
          ${[height*.25,height*.74].map(v=>`<g data-door-mounted="hinge"><rect x="0" y="${v-6}" width="11" height="12" rx="1.2" fill="#664e3d" stroke="#2b211c"/><circle cx="6.5" cy="${v}" r="1.35" fill="#be986b"/></g>`).join("")}
          ${leafFinish}
          ${latchSet(width-15,height*.54)}
          ${plate}`)}
      </g>
      <path d="M${x - 6} ${floor}h${width + 12}" stroke="#ac8b63" stroke-width="2.5" opacity=".44"/>
    </g>`;
  }

  // Outer casing, lining, stop, leaf and hardware share one measured profile.
  // Inset changes shrink both rims of the arch, not only the uprights.
  function threshold(id, box, options={}) {
    const {x,y,width:w,height:h}=box;
    if(![x,y,w,h].every(Number.isFinite)||w<34||h<65||w>h||!/^[-a-zA-Z0-9_]+$/.test(id))throw TypeError("Invalid threshold geometry");
    const arched=options.arch!==false, open=options.open!==false, leaf=options.leaf!==false;
    const moving=leaf&&options.moving===true,flip=options.hinge==="right", trim=Math.min(11,w*.081);
    const r=arched?Math.min(w*.48,h*.24):0, skin=options.wood||"#5d4639",stone=options.stone||"#766653";
    const prefix="v-"+id+"-joinery", inner=trim+4, leafInset=inner+1.8, handed=flip?-1:1;
    const fmt=n=>+n.toFixed(3);
    const profile=(a,b,wide,tall,rise)=>{
      const cx=a+wide/2,spring=b+rise,bottom=b+tall;
      if(!rise)return `M${fmt(a)} ${fmt(bottom)}V${fmt(b)}H${fmt(a+wide)}V${fmt(bottom)}Z`;
      return `M${fmt(a)} ${fmt(bottom)}V${fmt(spring)}C${fmt(a)} ${fmt(b+rise*.42)} ${fmt(cx-wide*.27)} ${fmt(b)} ${fmt(cx)} ${fmt(b)}C${fmt(cx+wide*.27)} ${fmt(b)} ${fmt(a+wide)} ${fmt(b+rise*.42)} ${fmt(a+wide)} ${fmt(spring)}V${fmt(bottom)}Z`;
    };
    const rim=profile(-trim,-trim,w+2*trim,h+trim,r?r+trim:0);
    const reveal=profile(trim,trim,w-2*trim,h-trim,r?Math.max(1,r-trim):0);
    const bore=profile(inner,inner,w-2*inner,h-inner,r?Math.max(1,r-inner):0);
    const leafW=w-2*leafInset,leafH=h-leafInset-2,leafR=r?Math.max(1,r-leafInset):0;
    const outline=profile(0,0,leafW,leafH,leafR), stile=Math.max(6,leafW*.097), latch=leafW-stile*.95;
    const handleY=Math.max(leafR+20,leafH*.55), crestHeight=leafR+Math.max(15,leafH*.065);
    const planks=Array.from({length:5},(_,i)=>{
      const u=i*leafW/5,n=leafW/5;
      return `<rect x="${fmt(u)}" width="${fmt(n+.15)}" height="${leafH}" fill="${shade(skin,.76+((i*13)%6)*.078)}"/>`+
        `<path d="M${fmt(u+n-.7)} 4V${leafH}" stroke="#251a19" stroke-width="1.4" opacity=".68"/><path d="M${fmt(u+n+1)} 4V${leafH}" stroke="#a48266" stroke-width=".75" opacity=".31"/>`;
    }).join("");
    const preset=Settings.get("quality");
    const grain=Array.from({length:preset==="high"?48:preset==="medium"?16:0},(_,i)=>{
      const a=fmt(3+(i*41%73)/73*(leafW-6)),b=fmt(8+(i*37%113)/113*(leafH-25)),len=5+(i*11)%26;
      return `<path data-threshold-grain d="M${a} ${b}q${(i%3-1)*3.1} ${fmt(len/2)} ${(i%5-2)*.85} ${len}" fill="none" stroke="${i%3?"#bf986e":"#201518"}" stroke-width="${i%3?1:1.4}" opacity="${i%3?.13:.4}"/>`;
    }).join("");
    const hingeY=[leafH*.32,leafH*.76];
    const leafScrews=hingeY.map(v=>`<g fill="#695746" stroke="#251c18" stroke-width="1">
      <rect x="0" y="${v-6}" width="${Math.max(9,leafW*.13)}" height="12" rx="1.6"/>
      <circle cx="${Math.max(6,leafW*.084)}" cy="${v}" r="1.6" fill="#b39571"/>
    </g>`).join("");
    const pins=hingeY.map(v=>`<rect data-door-hinge-pin x="${flip?w-leafInset-1.95:leafInset-1.95}" y="${leafInset+v-7}" width="3.9" height="14" rx="1.8" fill="#aa8b68" stroke="#302221"/>`).join("");
    const hardware=latchSet(latch,handleY);
    const xhinge=flip?w-leafInset:leafInset, opening=Math.max(.12,Math.min(.39,options.swing??.25));
    const slab=leaf?`<g clip-path="url(#${prefix}-opening)"><g transform="translate(${xhinge} ${leafInset}) scale(${handed} 1)">
     ${hinge(0,0,open,moving,[opening,-.21],`<g clip-path="url(#${prefix}-slab)">
       ${planks}${grain}<path data-door-outline d="${outline}" fill="none" stroke="#2d201e" stroke-width="6"/>
       <path d="M${stile} ${crestHeight}h${leafW-stile*2}v${leafH-crestHeight-18}H${stile}Z" fill="#30211c" opacity=".3" stroke="#211a17" stroke-width="2"/>
       <path d="M${stile} ${leafH-18}h${leafW-stile*2}V${crestHeight}" fill="none" stroke="#a58467" opacity=".44" stroke-width="1.7"/>
       <path d="M0 ${leafH-16}h${leafW}v11H0Z" fill="#3a2d28" opacity=".62"/>${leafScrews}${hardware}
     </g>`)}
    </g></g>`:"";
    const wedges=arched?Array.from({length:7},(_,i)=>{
      const a=i*Math.PI/6, px=w/2-Math.cos(a)*(w/2+4),py=r-Math.sin(a)*(r+4);
      return `<path d="M${fmt(px)} ${fmt(py)}l${fmt(Math.cos(a)*9)} ${fmt(Math.sin(a)*9)}" stroke="#3c332e" stroke-width="1.7" opacity=".72"/>`;
    }).join(""):"";
    return `<g id="v_${id}" transform="translate(${x} ${y})" data-fitted-threshold="${arched?"arch":"rect"}"
        ${aperture(fmt(w-2*inner),fmt(h-inner))}${options.wallFrame===true?` data-wall-frame="${x},${y},${w},${h}"`:""} data-door-pose="${!leaf?"passage":open?"ajar":"closed"}" data-hinge-side="${flip?"right":"left"}">
      <defs><clipPath id="${prefix}-opening"><path d="${bore}"/></clipPath><clipPath id="${prefix}-slab"><path d="${outline}"/></clipPath>
        <linearGradient id="${prefix}-depth" x2="0%" y2="100%"><stop stop-color="#1b151b"/><stop offset=".58" stop-color="#201c21"/><stop offset="1" stop-color="#43342c"/></linearGradient>
        <linearGradient id="${prefix}-casing" x2="100%" y2="18%"><stop stop-color="${shade(stone,.88)}"/><stop offset=".34" stop-color="${shade(stone,1.21)}"/><stop offset=".77" stop-color="${stone}"/><stop offset="1" stop-color="${shade(stone,.65)}"/></linearGradient>
      </defs>
      <path data-door-aperture d="${bore}" fill="url(#${prefix}-depth)"/>
      ${options.receiving && (open||!leaf||moving) && typeof DoorwayView!=="undefined"
        ? DoorwayView.slot(options.receiving,{x:inner,y:inner,width:w-2*inner,height:h-inner},{stageX:x+w/2,cut:prefix+"-opening"}) : ""}
      <g clip-path="url(#${prefix}-opening)" opacity="${options.receiving&&(open||!leaf||moving)?".14":"1"}"><path d="M${inner-2} ${h}l${w*.29} -${h*.23}h${w*.24}L${w-inner} ${h}Z" fill="#4b3d34" opacity=".5"/><path d="M${w*.34} ${h*.76}h${w*.32}" stroke="#6c5844" opacity=".38" stroke-width="2"/>${options.apertureDetail||""}</g>
      <path data-door-casing fill="url(#${prefix}-casing)" fill-rule="evenodd" d="${rim} ${reveal}" stroke="#302a27" stroke-width="2.4"/>
      <path fill="#58493b" fill-rule="evenodd" d="${reveal} ${bore}" stroke="#261f1d" stroke-width="1.6"/>
      <path d="${rim}" fill="none" stroke="${shade(stone,1.23)}" stroke-width="1.2" opacity=".53"/>
      <path d="${reveal}" fill="none" stroke="#a29077" stroke-width="1.1" opacity=".39"/>
      ${wedges}${slab}${leaf?pins:""}
      <path data-door-sill d="M${-trim} ${h}H${w+trim}l${trim*.55} 9H${-trim*1.55}Z" fill="#4a4139" stroke="#2c2522" stroke-width="2"/>
      <path d="M${-trim} ${h}H${w+trim}" stroke="#a1907c" stroke-width="1.8" opacity=".72"/>
    </g>`;
  }

  function doorHit(hs, id, { x, y, width, height }, label) {
    return hs(id, x - 6, y - 6, width + 12, height + 8, label, "v_" + id);
  }

  function hinge(x, y, open, moving, swung, content) {
    const lean = Math.atan(swung[1]) * 180 / Math.PI;
    const frames = (a, b, c) => (open ? [a, b, c] : [c, b, a]).join(";");
    const midpoint = swung[0] < 0 ? .025 : (1 + swung[0]) / 2;
    const animate = (type, values) => moving ? `<animateTransform attributeName="transform" type="${type}" values="${values}" keyTimes="0;.55;1" dur=".41s" fill="freeze"/>` : "";
    return `<g data-door-leaf transform="translate(${x} ${y})">
      <g transform="scale(${open ? swung[0] : 1} 1)">${animate("scale", frames("1 1", `${midpoint} 1`, `${swung[0]} 1`))}
        <g transform="skewY(${open ? lean : 0})">${animate("skewY", frames(0, lean * .5, lean))}${content}</g>
      </g>
    </g>`;
  }

  function shade(hex, factor) {
    const rgb = hex.slice(1).match(/../g).map(c => Math.min(255, Math.round(parseInt(c, 16) * factor)));
    return "#" + rgb.map(n => n.toString(16).padStart(2, "0")).join("");
  }

  // Crisp highlights at the join, heavier shadows under cloth and no blur.
  function ramp(id, color, stops, x2 = "0%", y2 = "100%") {
    return `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${stops.map(([at, value]) =>
      `<stop offset="${at}" stop-color="${shade(color, value)}"/>`).join("")}</linearGradient>`;
  }

  function bed(id, { x, y, scale = 1, width = 1, wood = "#6d4d36", linen = "#b6a889", blanket = "#696b50", throwColor = "#795248", drift = 0 } = {}) {
    // Keep the headboard parallel to the back wall. The mattress widens toward
    // the camera; lateral drift follows each room's floorboards.
    const p = (u, v, z) => {
      const depth = v / 296;
      const across = (u - 105) * width * (.87 + depth * .24);
      return [+(x + (across + depth * drift) * scale).toFixed(1),
        +(y + (v * .44 - z) * scale).toFixed(1)];
    };
    const points = coords => coords.map(c => p(...c).join(",")).join(" ");
    const mid = (a,b) => a.map((v,i)=>(v+b[i])/2);
    const contour = coords => `M${p(...mid(coords.at(-1),coords[0]))} ` +
      coords.map((pt,i)=>`Q${p(...pt)} ${p(...mid(pt,coords[(i+1)%coords.length]))}`).join(" ") + "Z";
    const shape = (d,fill,stroke="none",sw=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw*scale}" stroke-linejoin="round"/>`;
    const panel = (coords, fill, stroke = shade(wood,.47), sw = 2) =>
      shape("M"+points(coords).split(" ").join("L")+"Z",fill,stroke,sw);
    const edge = (coords, color, sw = 1.5) => `<polyline points="${points(coords)}" fill="none" stroke="${color}" stroke-width="${sw * scale}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const curve = (a,b,c,color,sw) => shape(`M${p(...a)} Q${p(...b)} ${p(...c)}`,"none",color,sw);
    const stitch = (coords,color,sw=.92) => `<g stroke-dasharray="2 2.8">${edge(coords,color,sw)}</g>`;
    const gd=id+"-furniture";
    const use=key=>`url(#${gd}-${key})`;
    const high=Settings.get("quality")==="high";
    const detail=Settings.get("quality")!=="low";
    const foot = (u,v,h) => {
      const toe=[[u+1,v,0],[u+12,v,0],[u+13,v,h-7],[u+17,v,h-2],[u+16,v,h],[u-2,v,h],[u-3,v,h-9],[u,v,h-15]];
      return shape(contour(toe),use("wood"),shade(wood,.43),1.8) +
        panel([[u+11,v,0],[u+18,v+8,0],[u+19,v+8,h],[u+14,v,h]],shade(wood,.5),shade(wood,.41),1) +
        edge([[u+3,v,5],[u+2,v,h-18],[u+1,v,h-13]],shade(wood,1.2),1.2);
    };
    const pad = [[4,14,73],[29,12,77],[181,12,77],[215,18,75],[218,269,76],[211,294,73],[26,296,72],[3,284,72]];
    const seam = [[6,22,68],[4,136,67],[5,264,66],[16,283,65],[79,288,65],[161,290,64],[211,288,65]];
    const quilt = [[5,101,78],[53,92,81],[138,104,77],[210,92,83],[220,210,77],[219,278,76],
      [214,292,61],[163,301,58],[74,302,62],[18,299,59],[2,291,58],[-3,224,65],[-4,147,64]];
    const quiltD=contour(quilt);
    const scotch = [[5,218,82],[86,215,82],[170,209,84],[221,209,80],[220,256,76],[204,272,70],[124,263,80],[28,270,79],[0,266,64],[-3,246,68]];
    const pillow = (a,b,depth) => {
      const m=(a+b)/2, base=[[a,24,81],[a+18,19,89],[b-10,18,90],[b,35,84],[b+5,56,83],
        [b-1,77+depth,81],[m+12,81+depth,84],[a+4,80,80],[a-7,67,79],[a-6,40,83]];
      const pip=base.map(([u,v,z])=>[u+(m-u)*.07,v+(53-v)*.08,z+1]);
      return shape(contour(base.map(([u,v,z])=>[u+2,v+5,z-5])),shade(linen,.54),shade(linen,.46),1.2)+
        shape(contour(base),use("pillow"),shade(linen,.68),.85)+
        shape(contour(pip),"none",shade(linen,1.26),.75)+
        curve([a+4,30,86],[m,23,94],[b-6,29,89],shade(linen,1.34),1.2)+
        curve([a-2,53,83],[a+18,54,91],[a+11,68,87],shade(linen,.79),1.12)+
        curve([b-2,68,85],[b-18,64,94],[b-36,69,92],shade(linen,.86),.9);
    };
    const shadow=contour([[-23,-9,0],[218,-14,0],[248,45,0],[256,189,0],[270,286,0],[230,319,0],
      [161,316,0],[46,324,0],[-15,317,0],[-35,271,0]]);
    const floorContact=footU=>shape(contour([[footU-12,280,0],[footU+27,289,0],[footU+30,307,0],[footU-10,312,0]]),"#15100d");
    const folds=[
      [[8,105,77],[63,166,84],[38,226,79]],
      [[39,99,83],[114,151,89],[76,238,79]],
      [[80,100,80],[135,147,89],[117,204,82]],
      [[172,102,82],[138,155,94],[186,224,82]],
      [[211,101,82],[188,175,85],[215,208,77]],
      [[12,166,83],[84,174,84],[137,147,88]],
    ];
    return `<g id="v_${id}" data-furniture="bed">
      <defs>
        ${ramp(gd+"-wood",wood,[[0,.88],[.15,1.3],[.25,1.05],[.74,.91],[1,.54]],"89%","100%")}
        ${ramp(gd+"-cloth",blanket,[[0,1.26],[.36,1.07],[.69,.89],[1,.65]],"75%","100%")}
        ${ramp(gd+"-throw",throwColor,[[0,1.28],[.32,1.11],[.75,.93],[1,.68]],"24%","100%")}
        ${ramp(gd+"-pillow",linen,[[0,1.27],[.36,1.18],[.68,1],[1,.71]],"40%","100%")}
        ${ramp(gd+"-ticking",linen,[[0,.95],[.24,.83],[.77,.63],[1,.50]],"35%","100%")}
        <clipPath id="${gd}-quilt"><path d="${quiltD}"/></clipPath>
      </defs>
      <g opacity=".64">${shape(shadow,"#1c1612")}</g>
      <g opacity=".8">${floorContact(4)}${floorContact(202)}</g>
      ${foot(13,17,63)}${foot(187,26,62)}
      ${shape(contour([[-8,0,57],[-7,0,157],[0,0,165],[65,0,159],[99,0,170],[132,0,166],[192,0,160],[224,0,163],[228,0,57]]),use("wood"),shade(wood,.40),3)}
      ${curve([-4,1,159],[101,1,151],[221,1,158],shade(wood,1.33),2.7)}
      ${[9,76,145].map(u => shape(contour([[u,0,70],[u+58,0,70],[u+56,0,146],[u+3,0,146]]),shade(wood,.73),shade(wood,.48),2) +
        edge([[u+4,0,72],[u+55,0,72],[u+55,0,141]],shade(wood,1.17),1.05)).join("")}
      ${panel([[0,10,42],[0,296,42],[0,296,69],[0,10,69]],use("wood"))}
      ${panel([[211,10,42],[211,296,42],[211,296,70],[211,10,70]],shade(wood,.55))}
      ${shape(contour(pad.map(([u,v,z])=>[u,v+1,z-15])),shade(linen,.49),shade(linen,.39),1)}
      ${shape(contour(pad),use("ticking"),shade(linen,.51),1.8)}
      ${curve([7,29,75],[7,156,67],[8,277,68],shade(linen,1.21),1.4)}
      ${detail?stitch(seam,shade(linen,1.07)):edge(seam,shade(linen,.85),.92)}
      ${width>1.12?pillow(13,104,1)+pillow(114,204,-2):pillow(26,181,5)}
      ${shape(quiltD,use("cloth"),shade(blanket,.47),1.8)}
      <g clip-path="${use("quilt")}">
        ${folds.slice(0,detail?6:3).map(([a,b,c])=>curve(a,b,c,shade(blanket,.57),3.8) +
          curve(a.map((v,i)=>i===0?v-4:v),b.map((v,i)=>i===0?v-4:v),c.map((v,i)=>i===0?v-4:v),shade(blanket,1.24),1.3)).join("")}
        ${high?Array.from({length:19},(_,i)=>curve([6,107+i*9,77],[114,99+i*9,78],[218,110+i*9,79],shade(blanket,i%2?.87:1.10),.72)).join(""):""}
      </g>
      ${curve([0,154,62],[3,259,55],[61,299,61],shade(blanket,.64),1.4)}
      ${curve([83,299,60],[151,301,56],[213,289,62],shade(blanket,1.17),1.18)}
      ${shape(contour(scotch),use("throw"),shade(throwColor,.57),1.2)}
      ${curve([5,221,81],[117,215,86],[219,215,81],shade(throwColor,1.42),1.9)}
      ${detail?stitch([[4,258,69],[33,264,78],[93,260,80],[148,260,80],[197,264,76],[216,254,72]],shade(throwColor,1.36)):""}
      ${high?Array.from({length:18},(_,i)=>{const u=15+i*11,v=267+(i%4===0?-1:2),z=76+(i%4);
        return curve([u,v,z],[u+2,v+5,z-4],[u+1,v+7,z-6],shade(throwColor,i%2?.58:1.18),.86);}).join(""):""}
      ${foot(4,293,92)}${foot(202,293,92)}
      ${shape(contour([[9,296,44],[216,296,43],[214,296,54],[215,296,82],[199,296,87],[90,296,85],[11,296,88]]),use("wood"),shade(wood,.47),2)}
      ${curve([10,297,85],[111,296,90],[215,297,83],shade(wood,1.46),2.3)}
      ${detail?Array.from({length:5},(_,i)=>curve([29,297,59+i*3],[108-i*4,297,49+i*4],[189,297,58+i*2],shade(wood,.66+i*.08),.9)).join(""):""}
      ${[22,195].map(u=>`<circle cx="${p(u,297,66)[0]}" cy="${p(u,297,66)[1]}" r="${1.7*scale}" fill="${shade(wood,1.41)}" stroke="${shade(wood,.46)}"/>`).join("")}
    </g>`;
  }

  function chair(id, x, y, { wood = "#67452c", fabric = "#766a46", pose = "intact", moving = false } = {}) {
    const gd = id+"-furniture";
    const f = key => `url(#${gd}-${key})`;
    const detail=Settings.get("quality")!=="low";
    const leg=(x,y,lx,ly,color)=>`<path d="M${x} ${y}L${lx} ${ly}q2 4 7 0l${x-lx+4} ${y-ly}Z" fill="${color}" stroke="#241913" stroke-width="2"/>`;
    const materials = `<defs>${ramp(gd+"-frame",wood,[[0,.58],[.29,1.36],[.57,.94],[1,.49]],"100%","25%")}${ramp(gd+"-pile",fabric,[[0,1.33],[.4,1.09],[.72,.75],[1,.62]],"81%","100%")}</defs>`;
    const base = `<g id="v_${id}" transform="translate(${x} ${y})" data-furniture="chair" data-prop-pose="${pose}">${materials}`;
    if(pose==="fallen") return base+`
      <path d="M-50-11q43-16 107 0l8 14q-32 15-91 9-27-4-40-8Z" fill="#211713" opacity=".73"/>
      <g data-chair-fragments>
        ${moving?'<animateTransform attributeName="transform" type="translate" values="0 -19;0 1;0 -3;0 0" keyTimes="0;.6;.78;1" dur=".34s" fill="freeze"/>':""}
        <path d="M-54-32l9-17 62 14 18 15-9 13-74-10Z" fill="${f("frame")}" stroke="#2a1e17" stroke-width="3"/>
        <path d="M-48-34l13-7 48 13 5 11-65-12Z" fill="${f("pile")}" stroke="#9e805d" stroke-width="1.5"/>
        <path d="M-14-19q27-18 47-8l20 5 6 12Q19 9-25-2Z" fill="${f("pile")}" stroke="#32261b" stroke-width="3"/>
        <path d="M-17-4Q20 6 53-13" stroke="#b39d75" stroke-width="1.5" stroke-dasharray="2 2" fill="none"/>
        <path d="M-54 0l38-23 11 4-4 8-34 21-12-3Zm86 1 19-15 10 2-2 5-19 15Z" fill="${f("frame")}" stroke="#2a1e17" stroke-width="2"/>
        <path d="M-31-9l9-7 2 3 7-4m53 20 9-6" fill="none" stroke="#c19a69" stroke-width="1.5"/>
        <path d="M-6 9l6-3" stroke="#ad8a54" stroke-width="2" stroke-linecap="round"/>
      </g></g>`;
    return base+`
      <path d="M-46-1q19-9 77-6 37 1 32 8-22 9-74 11-41-2-35-13Z" fill="#1f1814" opacity=".71"/>
      ${leg(-32,-104,-37,-12,shade(wood,.64))}${leg(19,-99,28,-8,shade(wood,.61))}
      <path d="M-34-80l57 4m-56 21 57 5" fill="none" stroke="#302319" stroke-width="5"/>
      <path d="M-39-115q5-29 2-51 3-8 9-3l4 54zm62 1q-9-31-10-54l9-1 11 55Z" fill="${f("frame")}" stroke="#2a1e17" stroke-width="2"/>
      <g data-chair-rail ${pose==="cracked"?'transform="rotate(5 -33 -166)"':""}>
        <path d="M-35-169q23-17 52-9l7 9-52 13Z" fill="${f("frame")}" stroke="#2a1e17" stroke-width="2"/>
        ${detail?'<path d="M-31-172q27-12 44-5" fill="none" stroke="#a6825a" opacity=".66"/>':""}
        ${pose==="cracked"?'<path d="M-3-179l-2 5 3 5-5 5m5-5 6-5" fill="none" stroke="#2b1c14" stroke-width="1.8"/><path d="M-2-179l-2 5 3 5-4 4" fill="none" stroke="#b08b62" stroke-width=".7"/>':""}
      </g>
      <path d="M-26-155q19-5 42-8l4 30-49 9Z" fill="${f("pile")}" stroke="#392b1f" stroke-width="3"/>
      <path d="M-24-152q21-5 38-7l3 24-44 8Z" fill="none" stroke="#a39470" stroke-width="1.3"/>
      ${leg(-23,-87,-27,0,f("frame"))}${leg(35,-83,45,3,f("frame"))}
      <path d="M-25-88q26 4 61 5l12-16-68-5-18 13Z" fill="${f("frame")}" stroke="#2c2118" stroke-width="3"/>
      <path d="M-34-102q3-11 14-10 30 3 53-4 12 2 15 14l-9 9q-37 8-67 1-9-2-6-10Z" fill="${f("pile")}" stroke="#342a1d" stroke-width="2"/>
      <path d="M-31-101q27 12 71 2m-62-12q17 6 29 5 13-2 23-5" fill="none" stroke="#aea17f" opacity=".75" stroke-width="1.35"/>
      ${detail?`<path d="M-28-98q25 9 65 0m-61-52q18-5 34-7" fill="none" stroke="#c2a881" stroke-width=".85" stroke-dasharray="1.8 2"/>
        <path d="M-25-91q12 2 35 2m33 77-2-27" fill="none" stroke="#a6825a" opacity=".66"/>
        <circle cx="-9" cy="-145" r="1.8" fill="#453726"/><circle cx="6" cy="-149" r="1.8" fill="#453726"/>`:""}
    </g>`;
  }

  function garden(x, y, width, height, tier, reverse = false) {
    const atlas = GUEST_GARDEN[tier] || GUEST_GARDEN.high;
    if (!maps[tier]) {
      const paths = atlas.palette.map(() => "");
      for (const [row, line] of atlas.rows.entries()) {
        for (let start = 0; start < line.length;) {
          let end = start + 1;
          while (line[end] === line[start]) end++;
          const span = end - start;
          paths[parseInt(line[start], 32)] += `M${start} ${row}h${span}v1H${start}Z`;
          start = end;
        }
      }
      maps[tier] = paths.map((d, i) => d ? `<path d="${d}" fill="${atlas.palette[i]}"/>` : "").join("");
    }
    const place = reverse ? x + width + 4 : x - 4;
    return `<g data-window-depth=".65"><g transform="translate(${place} ${y - 4}) scale(${(reverse ? -1 : 1) * (width + 8) / atlas.width} ${(height + 8) / atlas.height})" shape-rendering="crispEdges">${maps[tier]}</g></g>`;
  }

  function trigger(id) { motion.add(id); }
  function preview(build) {
    previewDepth++;
    try{return build();}finally{previewDepth--;}
  }
  function consume(id) { return previewDepth===0 && motion.delete(id) && !Settings.get("reducedMotion"); }
  function clearMotion() { motion.clear(); }

  return { doorRatio, layout, aperture, door, threshold, latchSet, doorHit, doorCaption, frontFace, hinge, bed, chair, garden, trigger, consume, clearMotion, preview };
})();
