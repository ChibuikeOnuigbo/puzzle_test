/* Witness artwork: portraits are indexed original paintings; evidence is drawn separately. */
const PaintedWitnessArt = (() => {
  const textureCache = new Map();
  function weave(w, h, count, name) {
    const level = Settings.get("quality") === "high" ? "high" : "low";
    const key = [w,h,count,name,level].join(":");
    if (textureCache.has(key)) return textureCache.get(key);
    let seed = name === "groove" ? 1049 : name === "wood" ? 491 : 871;
    const sample = () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296; };
    const inks = name==="wood" ? ["#bea16c","#29221d","#8d714e"] : ["#d9b984","#302720","#82735a"];
    const paths = ["","",""];
    for (let i=0; i<(level==="high"?count:Math.ceil(count/2.5)); i++) {
      const x=(sample()*w).toFixed(1), y=(sample()*h).toFixed(1);
      const dx=.5+sample()*(name==="wood"?12:5), dy=(sample()-.5)*2.8;
      paths[i%3] += `M${x} ${y}l${dx.toFixed(1)} ${dy.toFixed(1)}`;
    }
    const out = `<g fill="none" stroke-width=".65" opacity=".42" pointer-events="none" data-witness-weave="${name}">${paths.map((d,i)=>`<path d="${d}" stroke="${inks[i]}"/>`).join("")}</g>`;
    textureCache.set(key,out); return out;
  }
  const paintFrame = id => `
    <defs>
      <linearGradient id="${id}-wood" x2=".48" y2="1"><stop stop-color="#a68559"/><stop offset=".18" stop-color="#58432e"/><stop offset=".51" stop-color="#31271f"/><stop offset=".76" stop-color="#826448"/><stop offset="1" stop-color="#473528"/></linearGradient>
      <linearGradient id="${id}-rake"><stop stop-color="#f2c996" stop-opacity=".40"/><stop offset=".38" stop-color="#e4b889" stop-opacity=".24"/><stop offset="1" stop-color="#b08a61" stop-opacity=".04"/></linearGradient>
      <linearGradient id="${id}-floor" x2=".37" y2="1"><stop stop-color="#665b4b"/><stop offset=".55" stop-color="#625141"/><stop offset="1" stop-color="#2b251f"/></linearGradient>
      <linearGradient id="${id}-gesso" x2=".49" y2="1"><stop stop-color="#cead81"/><stop offset=".49" stop-color="#947450"/><stop offset="1" stop-color="#5c4936"/></linearGradient>
      <linearGradient id="${id}-veil"><stop stop-color="#0b1110" stop-opacity=".27"/><stop offset=".19" stop-color="#0b1110" stop-opacity="0"/><stop offset=".81" stop-color="#0b1110" stop-opacity="0"/><stop offset="1" stop-color="#0b1110" stop-opacity=".27"/></linearGradient>
    </defs>`;
  function cast(x) {
    return `<g transform="translate(${x} 0)" data-witness-cast-shadow>
      <path d="M-26 152q18-4 39-1l76 16-5 4-75-4-40-8Z" fill="#231c19" opacity=".32"/>
      <path d="M-22 151 11 150l72 17-17 3-77-6-15-7Z" fill="#24201e" opacity=".92"/>
      <path d="M-16 153h24l52 11-49-3Z" fill="#151413" opacity=".75"/>
    </g>`;
  }
  function recess(id,x) {
    const torn="M-58 17 -39 20 -29 16 -10 21 7 19 26 15 41 20 57 18 61 49 57 76 62 103 58 136 47 149 23 145 8 150 -15 145 -32 150 -49 143 -62 146 -56 111 -61 82 -57 62 -62 37Z";
    return `<g transform="translate(${x} 0)" data-witness-lifted>
      <path d="${torn}" transform="translate(2 2)" fill="#1d1716"/>
      <path d="${torn}" fill="url(#${id}-gesso)" stroke="#735438" stroke-width="1.1"/>
      <clipPath id="${id}-scar"><path d="${torn}"/></clipPath>
      <g clip-path="url(#${id}-scar)"><g transform="translate(-63 20)">${weave(128,131,136,"groove")}</g>
        <path d="M-43 132q23-20 34-42l23-39m-45 77 19-21m-27-79 27 25m-16-28 24 22m-43 65 19-16m44-44 21 63m-6-76 15 28" fill="none" stroke="#e1bf8a" opacity=".41" stroke-width=".87"/>
        <path d="M-38 121 2 68 39 109m-7-1 7 1-2-8" fill="none" stroke="#72553f" stroke-width="1.8" opacity=".65"/>
      </g>
    </g>`;
  }
  function gallery({rake,canLift,erased,forged,titles,surface}){
    const id=surface==="room"?"pw-room":"pw-inspect";
    return `<svg viewBox="0 0 540 206" role="img" aria-label="Oil painting of three night-shift witnesses" xmlns="http://www.w3.org/2000/svg" data-witness-gallery="${surface}" data-witness-rake="${Number(rake)}">
      ${paintFrame(id)}
      <path d="M1 3h536l2 200H2Z" fill="#161412"/>
      <path d="M4 1h533v199H4Z" fill="url(#${id}-wood)" stroke="#634e37" stroke-width="1.5"/>
      <g transform="translate(4 2)">${weave(532,198,180,"wood")}</g>
      <path d="M15 11h511v182H15Z" fill="#1d2926" stroke="#1d1814" stroke-width="3"/>
      <path d="M7 5h526m-1 0v190m-523 0h521" fill="none" stroke="#b89a6c" stroke-width="1" opacity=".61"/>
      <path d="M15 17h510v133H15Z" fill="#35433b"/>
      ${titles.map((title,i)=>{
        const x=105+i*165;
        const lift=canLift && !(erased && i===forged);
        return `<g data-witness-figure="${i}" ${lift?`data-paint-act="lift-${i}" class="paint-figure"`:""}>
            ${erased&&i===forged ? recess(id,x) :
              `<g data-witness-painted-inlay>${PuzzleMaterial.inlay(PAINTED_WITNESS_PLATES[i],x-82.5,17,165,134)}
              <path d="M${x-82.5} 17h165v134h-165Z" fill="url(#${id}-veil)" pointer-events="none"/></g>`}
            ${lift?`<rect x="${x-76}" y="18" width="152" height="132" fill="transparent"/>`:""}
          </g>`;
      }).join("")}
      <path d="M16 149h508v42H16Z" fill="url(#${id}-floor)"/>
      <path d="M19 149h504" stroke="#a78662" opacity=".68" stroke-width="1.2"/>
      <path d="M18 174h506m-437-22-36 37m149-38-16 38m90-38v38m74-38 14 38m74-38 28 37" stroke="#322820" opacity=".42" stroke-width=".87" fill="none"/>
      ${rake ? `<path d="M16 18 526 83v105H17Z" fill="url(#${id}-rake)" pointer-events="none"/>
        ${titles.map((_,i)=>i===forged?"":cast(105+i*165)).join("")}` : ""}
      <path d="M17 175h505v17H17Z" fill="#28221e" opacity=".72"/>
      ${titles.map((title,i)=>`<text x="${105+i*165}" y="188" text-anchor="middle" fill="#e4cea6" font-size="14.5" font-family="Georgia,serif" aria-hidden="true">${erased&&i===forged?"":title}</text>`).join("")}
      <path d="M12 192h516m0-178v178" stroke="#9e7f56" opacity=".63" fill="none" stroke-width="1.1" pointer-events="none"/>
    </svg>`;
  }
  function stencil(reverse,x,mark,glyph) {
    return `<svg class="paint-stencil" viewBox="0 0 240 132" role="img" aria-label="Exposed tracing" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="pw-trace" x2=".71" y2="1"><stop stop-color="#d4b68d"/><stop offset=".49" stop-color="#a98b63"/><stop offset="1" stop-color="#735941"/></linearGradient></defs>
      <path d="M12 17l12-5 20 3 19-4 27 4 8-3 22 2 20-4 29 3 16-4 19 3 21-1 4 21-4 60 2 19-19 8-32-4-18 5-25-3-21 5-20-3-43 1-10-3-24 4 2-21-4-22Z" fill="#29241e" transform="translate(2 3)"/>
      <path d="M12 17l12-5 20 3 19-4 27 4 8-3 22 2 20-4 29 3 16-4 19 3 21-1 4 21-4 60 2 19-19 8-32-4-18 5-25-3-21 5-20-3-43 1-10-3-24 4 2-21-4-22Z" fill="url(#pw-trace)" stroke="#5a4535" stroke-width="1.1"/>
      <g transform="translate(17 20)">${weave(198,90,155,"groove")}</g>
      <path d="M54 85 120 41 186 85" fill="none" stroke="#dabb8a" opacity=".55" stroke-width="2"/>
      <path d="${reverse?"M186 82 120 38 54 82m13-3-13 3 8-13":"M54 82l66-44 66 44m-13-3 13 3-8-13"}" fill="none" stroke="#4b3227" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M${x-15} 92h30l3 22-34 3Z" fill="#594231" stroke="#d4aa7c" stroke-width="1.3" data-witness-chipped-mark/>
      ${glyph(mark,x,104)}
    </svg>`;
  }
  function cube(indices, pigments, glyph,turn) {
    const {Left,Right,Crown}=indices;
    const faces=[
      ["Crown",Crown,"M120 20l79 32-79 33-79-33Z","M55 52l65-25 65 25-65 27Z",120,51,.08],
      ["Left",Left,"M41 52l79 33v79l-79-36Z","M49 65l63 24v64l-63-29Z",81,111,.22],
      ["Right",Right,"M120 85l79-33v76l-79 36Z","M128 89l63-24v59l-63 29Z",159,111,.34]
    ];
    return `<svg class="paint-cube" viewBox="0 0 240 182" role="img" aria-label="Cube: left ${pigments[Left].label}, crown Violet, right ${pigments[Right].label}" xmlns="http://www.w3.org/2000/svg" data-witness-turn="${turn}">
      <defs>
        <radialGradient id="pw-cube-shadow"><stop stop-color="#151012" stop-opacity=".86"/><stop offset="1" stop-color="#151012" stop-opacity="0"/></radialGradient>
        <linearGradient id="pw-cube-metal" x2=".4" y2="1"><stop stop-color="#efd2a9" stop-opacity=".41"/><stop offset=".33" stop-color="#ae8b67" stop-opacity=".12"/><stop offset="1" stop-color="#1e191a" stop-opacity=".73"/></linearGradient>
        ${faces.map(([name,,shape])=>`<clipPath id="pw-cube-${name}"><path d="${shape}"/></clipPath>`).join("")}
      </defs>
      <ellipse cx="120" cy="164" rx="94" ry="15" fill="url(#pw-cube-shadow)"/>
      ${faces.map(([name,i,shape,inset,x,y,shade])=>`<g data-witness-facet="${name}" data-pigment-index="${i}">
        <path d="${shape}" fill="${pigments[i].color}" stroke="#302626" stroke-width="3.1" stroke-linejoin="round"/>
        <g clip-path="url(#pw-cube-${name})"><path d="${shape}" fill="url(#pw-cube-metal)"/>${weave(239,164,103,"metal")}
        <path d="${shape}" fill="#151017" opacity="${shade}"/><path d="${inset}" fill="none" stroke="#d1a981" stroke-width=".8" opacity=".61"/>
        <path d="${inset}" fill="none" stroke="#3a2a25" stroke-width="1.2" opacity=".52" transform="translate(0 1.3)"/></g>
        <circle cx="${x}" cy="${y+.8}" r="14.8" fill="#292027" stroke="#1a141a" stroke-width="1.6"/>
        <path d="M${x-12} ${y+6}a14 14 0 0 0 23 2" stroke="#d4ac89" opacity=".55" fill="none"/>
        ${glyph(i,x,y)}
      </g>`).join("")}
      <path d="M43 52l77-30 77 30m-77 34v74" stroke="#d0a884" opacity=".45" stroke-width="1.15" fill="none" pointer-events="none"/>
    </svg>`;
  }
  return {gallery,stencil,cube};
})();
