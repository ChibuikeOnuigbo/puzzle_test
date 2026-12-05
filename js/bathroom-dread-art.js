/* Fixed-stage environmental wear. Noninteractive marks belong to either the
   plaster, tile walls, or floor plane; no texture requests or motion. */
"use strict";
const BathroomDreadArt = (() => {
  const rooms = {
    plaster: "M150 104H842V300H150ZM1115 104H1280V300H1115Z",
    tile: "M0 300H1280V556H0Z",
    floor: "M0 560H1280V720H0Z"
  };
  function flecks(n, seed, x, y, w, h, ink) {
    let value = seed >>> 0;
    const rand = () => ((value = (Math.imul(1664525, value) + 1013904223) >>> 0) / 2 ** 32);
    return Array.from({length:n}, () => {
      const px=x+rand()*w,py=y+rand()*h,rx=.42+rand()*2.25,ry=.25+rand()*1.05;
      return `<ellipse cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${ink}" opacity="${(.17+rand()*.42).toFixed(2)}"/>`;
    }).join("");
  }
  function behind(tier="high",phase="untouched") {
    const cleaned=phase==="cleaned";
    const high=tier==="high", mid=tier==="medium", detailed=high||mid;
    return `<g data-bathroom-wear="${tier}" data-bath-housekeeping="${phase}" aria-hidden="true" pointer-events="none">
      <defs>
        ${Object.entries(rooms).map(([id,d])=>`<clipPath id="bath-wear-${id}"><path d="${d}"/></clipPath>`).join("")}
        <radialGradient id="bath-seep" cx="48%" cy="48%" r="56%">
          <stop stop-color="#787459" stop-opacity=".43"/><stop offset=".74" stop-color="#575943" stop-opacity=".20"/><stop offset="1" stop-color="#343c38" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="bath-residue" x2="22%" y2="100%">
          <stop stop-color="#5c2b27" stop-opacity=".88"/><stop offset=".58" stop-color="#72312e" stop-opacity=".73"/><stop offset="1" stop-color="#492526" stop-opacity=".21"/>
        </linearGradient>
        <radialGradient id="bath-scum">
          <stop stop-color="#181918" stop-opacity=".79"/><stop offset=".75" stop-color="#22231d" stop-opacity=".40"/><stop offset="1" stop-color="#34372c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <g clip-path="url(#bath-wear-plaster)" data-bath-damp-plaster="">
        <path d="M267 300Q262 280 295 272L302 244Q317 216 353 213Q374 191 442 197L479 181Q525 186 567 211L576 239Q592 256 610 300Z" fill="url(#bath-seep)" opacity=".75"/>
        <path d="M288 286q33-36 82-31l29-18 64 3 51-16 25 7-27 12-36-2-35 14-50-3-35 19-27 4-18 24Z" fill="#272b25" opacity=".48"/>
        <path d="M324 273l20-5 6-11 38-1 22-13 23 1m-32 9 13 11 1 8m46-21 29-15 22 3 8-8" stroke="#6f7360" stroke-width=".9" fill="none" opacity=".38"/>
        <path d="M1178 98q-24 48-18 87l-14 56 8 83 63-22q-22-53-12-108z" fill="url(#bath-seep)" opacity=".91"/>
        ${detailed?flecks(high?40:18,842,299,231,211,68,"#9a9674"):""}
      </g>
      <g clip-path="url(#bath-wear-tile)" data-bath-tile-wear="">
        <ellipse cx="1139" cy="514" rx="123" ry="74" fill="url(#bath-scum)" opacity=".89"/>
        <ellipse cx="207" cy="534" rx="164" ry="62" fill="url(#bath-scum)" opacity=".86"/>
        <path d="M2 543q83-9 143-4t194 7l46 10H0Z" fill="#23251f" opacity=".66"/>
        <path d="M873 300h20l-3 27 1 25-8 30-6 4 5-31-6-22zM1083 300h15l3 27-9 22-2 20-6 6 4-36-7-19z" fill="#252a22" opacity=".48"/>
        <path d="M884 303v28l-4 21v12m208-61 4 15-3 20m-208-1-3 12m291 63-1 47-5 18" fill="none" stroke="#858575" stroke-width="1.25" stroke-linecap="round" opacity=".37"/>
        <path d="M293 306h55v18l-14 7-16-2-14 9-12-12Z" fill="#25302e" stroke="#76817a" stroke-width=".92"/>
        <path d="M300 314l20-4 14 3-8 10-18 1zM1157 458l13-8 21 2-3 12-17 5z" fill="#646253" opacity=".76"/>
        <path d="M589 376l14 13-11 14 7 8-5 13m8-35 17 1 14 10m523 33-17 11 7 14-21 12 6 4" fill="none" stroke="#182123" stroke-width="1.2" opacity=".88"/>
        ${cleaned?`<g data-bath-wiped-wall="" fill="none" stroke="#81867a" stroke-opacity=".35" stroke-width="1.1">
          <path d="M1108 432q30-8 61-12m-54 18q24-7 51-9m-42 14q18-5 32-7"/>
          <path d="M1140 437v9m9-13v7" stroke="#63403a" stroke-opacity=".75"/>
        </g>`:`<g data-bath-blood-trace="wall">
          <!-- The wiped mark breaks at grout; thin remnants run downward. -->
          <path d="M1119 416l9-6 18 1 12-5 7 3-11 6-9 1-7 6-12 2-10 4zM1116 431l11-2 13-8 8 1-12 10-9 1-10 5zM1122 440l10-6 5 3-5 5-8 4z" fill="url(#bath-residue)"/>
          <path d="M1143 419q-3 7-2 13v7m-15 2v11m22-38-1 9m-39 8-4 2" fill="none" stroke="#713733" stroke-width="1.2" stroke-linecap="round" opacity=".64"/>
          ${detailed?flecks(high?15:7,444,1106,412,58,30,"#82413a"):""}
        </g>`}
        ${detailed?flecks(high?50:22,486,1068,462,182,92,"#8b8a6c"):""}
      </g>
      <g clip-path="url(#bath-wear-floor)" data-bath-floor-wear="">
        <path d="M1280 567l-168 16-133 7 81 15 75 3 145-15zm0 29l-202 10 49 9 153-3Z" fill="#273237" opacity=".54"/>
        <ellipse cx="1041" cy="646" rx="157" ry="45" fill="url(#bath-scum)" opacity=".64"/>
        <path d="M1088 653q28-9 72-7l14 4-31 4-46 1zm31 11q42-9 91-3l-29 5-43 2Z" fill="#687572" opacity=".25"/>
        ${cleaned?`<g data-bath-mop-trace="" fill="none" stroke="#88958b" stroke-linecap="round">
          <path d="M1092 652q37-21 85-13m-77 16q37-17 79-13m-67 16q31-14 69-12" stroke-width="2" opacity=".27"/>
          <path d="M1132 649q17-4 32-3m-62 7 14-6m63-4 12 1" stroke-width="1" opacity=".46"/>
        </g>`:`<g data-bath-blood-trace="floor">
          <path d="M1131 620l12-3 17 2 11-2 5 4-13 3-12-1-7 3-8-1-13 3 2-4zM1123 630l17-4 5 3-14 4-10 1-8-1zm-10 7l8-2 4 1-6 3-7 1zM1095 648l9-3 3 2-5 3-10 1zM1081 660l6-2 3 2-5 2-6 1z" fill="url(#bath-residue)"/>
          <path d="M1144 625l14-4 7 1m-37 10 7-2m-38 19 6-2" fill="none" stroke="#895048" stroke-width="1.1" opacity=".51"/>
          ${detailed?flecks(high?19:8,772,1082,621,95,44,"#8c4540"):""}
        </g>
        <g data-bath-discarded-linen="">
          <path d="M334 627l32-10 32 4 15 10-13 8-46 2-20-5Z" fill="#0b1111" opacity=".79"/>
          <path d="M337 625l13-1 13-11 22 4 5 5 13 3 8 8-16-1-9 5-18-2-11 4-17-6z" fill="#555249" stroke="#282722" stroke-width="1.3"/>
          <path d="M347 628l16-10 11 4 4 7 9-3 13 5m-44 6 14-6 14 1" fill="none" stroke="#8a7f67" opacity=".54" stroke-width="1.15"/>
          ${high?'<path d="M367 623l6 2m17 4 8 1m-49-2 5 2" stroke="#383833" opacity=".91" stroke-width="1.1"/>':""}
        </g>`}
        <path d="M1109 604l6-3 7 2-1 3-10 1zm53 26l9-5 9 3-6 5-8 1zm-743 32 12-4 9 3-7 5z" fill="#76766c" stroke="#3d4542" stroke-width=".8"/>
        <path d="M1164 632l7-2 8-2m-748 35 6-1" fill="none" stroke="#aba897" stroke-width=".9" opacity=".53"/>
      </g>
    </g>`;
  }
  function folded(phase) {
    return phase==="cleaned"?`<g data-bath-folded-cloth="" aria-hidden="true" pointer-events="none">
      <path d="M163 471q15-6 42-3l9 9-48 3Z" fill="#171b19" opacity=".71"/>
      <path d="M166 464l30-2 13 5-1 7-43 2-2-6Z" fill="#817967" stroke="#403a2f" stroke-width="1.25"/>
      <path d="M165 469q15 1 42-2m-38 6 35-2" fill="none" stroke="#b6a084" stroke-width=".95" opacity=".66"/>
    </g>`:"";
  }
  return {behind,folded};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BathroomDreadArt;
