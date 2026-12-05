/* Dining room layers: old pigment and wear go behind every live prop. */
const DiningDread = (() => {
  const meshes = Object.create(null);
  function mesh(tier) {
    const name=tier==="low"?"low":"high";
    if(!meshes[name]){
      const {palette,rows}=DINING_PORTRAIT[name];
      const paths=palette.map(()=>"");
      rows.forEach((row,y)=>{
        for(let x=0;x<row.length;){
          let e=x+1;
          while(e<row.length&&row[e]===row[x])e++;
          const i=parseInt(row[x],32);
          paths[i]+=`M${x} ${y}h${e-x}v1H${x}Z`;x=e;
        }
      });
      meshes[name]=paths.map((d,i)=>d?`<path d="${d}" fill="${palette[i]}"/>`:"").join("");
    }
    return meshes[name];
  }
  function canvas(x,y,w,h,tier){
    const {rows}=DINING_PORTRAIT[tier==="low"?"low":"high"];
    return `<g data-dining-canvas="${tier==="low"?"low":"high"}" transform="translate(${x} ${y}) scale(${w/rows[0].length} ${h/rows.length})" shape-rendering="crispEdges" pointer-events="none">${mesh(tier)}</g>`;
  }
  const inset=tier=>`${canvas(0,0,76,106,tier)}
    <path data-dining-abrasion d="M16 49l3 4-2 6 3 7-2 7 4 4m-7-19 4 4m0 7 5 3m-4-19 5-2" fill="none" stroke="#a38d71" stroke-width=".75" opacity=".51"/>`;
  const painting=(tier,glazed=true)=>`<g data-dining-painted-face>
    <path d="M0 0h96v126H0Z" fill="#33271d" stroke="#201915" stroke-width="5"/>
    <path d="M4 4h88v118H4Z" fill="#826243" stroke="#b19365" stroke-width="2"/>
    <path d="M8 8h80v110H8Z" fill="#201c19"/>
    <g transform="translate(10 10)">${inset(tier)}</g>
    <path d="M11 11h74m-74 2v102m76-104v104" stroke="#b39375" opacity=".51" stroke-width="1.3" fill="none"/>
    ${glazed?'<path data-dining-glare d="m13 49 70-25m-70 45 70-25" stroke="#d3c2a2" stroke-width="1.3" opacity=".25"/>':""}
  </g>`;
  function broken(tier){
    // The canvas belongs to the fallen frame plane, including when the glass is shattered.
    return `<g transform="matrix(1 .10 1.18 .46 720 518)" data-dining-fallen-inset><g transform="scale(1.105 .189)">${inset(tier)}</g></g>`;
  }
  const defs=()=>`<defs>
    <pattern id="dining-paper" width="88" height="112" patternUnits="userSpaceOnUse">
      <rect width="88" height="112" fill="#575044"/>
      <path d="M13 0v112M72 0v112" stroke="#343027" opacity=".46" stroke-width="4"/>
      <path d="M17 0v112M68 0v112" stroke="#877354" opacity=".52" stroke-width="2"/>
      <path d="M44 1 64 28 44 56 24 28ZM44 57 64 84 44 112 24 84Z" stroke="#3e4739" fill="#595b48" stroke-width="1.8"/>
      <path d="M44 12v32m0-15q-19-12-8-8 8 1 8 8 9-13 14-5-5 4-14 5m0 10q-11-14-14-9m14 9q13-11 16-8M44 68v30m0-12q-10-15-14-8m14 8q9-9 17-7" stroke="#7f8064" fill="none" opacity=".58" stroke-width="1.8"/>
    </pattern>
    <linearGradient id="dining-paper-wear" x2="0" y2="1"><stop stop-color="#2c2420" stop-opacity=".68"/><stop offset=".36" stop-color="#28251c" stop-opacity="0"/><stop offset=".74" stop-color="#41362b" stop-opacity=".09"/><stop offset="1" stop-color="#28211c" stop-opacity=".84"/></linearGradient>
    <linearGradient id="dining-oak" x2="0" y2="1"><stop stop-color="#514136"/><stop offset=".51" stop-color="#33291f"/><stop offset="1" stop-color="#262019"/></linearGradient>
    <radialGradient id="dining-lower-pool"><stop stop-color="#cba875" stop-opacity=".22"/><stop offset="1" stop-color="#dcb17c" stop-opacity="0"/></radialGradient>
  </defs>`;
  function wall(quality,archive) {
    return `<g data-dining-wall pointer-events="none">
      <rect width="1280" height="388" fill="url(#dining-paper)"/>
      <rect width="1280" height="392" fill="url(#dining-paper-wear)"/>
      <path d="M0 375h1280v125H0Z" fill="url(#dining-oak)"/>
      <path d="M0 373h1280v8H0Zm0 18h1280v3H0Zm0 94h1280v6H0Z" fill="#6f5845"/>
      ${Array.from({length:10},(_,i)=>{const x=17+i*130;return `<path d="M${x} 407h109v61H${x}Z" fill="#342b22" stroke="#4e3d2d" stroke-width="3"/><path d="M${x+4} 410h100m-100 2v52" stroke="#766047" stroke-width="1.5" opacity=".38"/>`;}).join("")}
      <path d="M0 7h1280v39H0Z" fill="#27211b" opacity=".78"/><path d="M0 44h1280" stroke="#8b7454" opacity=".49" stroke-width="4"/>
      <path d="M817 329q22-15 48 1l8-12 31 11 17 29-22 5-15 11-58-5Z" fill="#302e27" opacity=".7"/>
      ${archive?'<path d="m814 332 23 16 19-8 36 23 23-2m-43-30 11 15 17-5" stroke="#948473" fill="none" opacity=".57" stroke-width="2"/>':""}
      ${quality==="low"?"":`<path d="M65 117l11 18-4 24 22 28m271 22 9 13-12 9 11 39m730-150-7 30 12 11-8 18m-694 82 13 49m386-159 3 19-8 15" stroke="#a08769" opacity=".43" stroke-width="1.65" fill="none"/>
        <g fill="none" stroke="#b39a75" opacity=".27">${Array.from({length:24},(_,i)=>{const x=(i*193+37)%1268,y=49+(i*61)%310;return `<path d="M${x} ${y}q11-2 ${9+i%13} 3"/>`;}).join("")}</g>`}
    </g>`;
  }
  function floor(archive){
    return `<g data-dining-floor pointer-events="none">
    <ellipse cx="661" cy="554" rx="569" ry="106" fill="url(#dining-lower-pool)"/>
    <path d="M0 515h1280m-1280 31h1280m-1280 42h1280m-1280 56h1280m-1280 68h1280" stroke="#231b17" opacity=".41" stroke-width="1.6"/>
    <path d="M913 591q43-12 60-8l8 6-27 7-24 5-23 14-27 1 20-12 17-7-13-3Zm56-17 13-2 14 4-20 4Z" fill="#592e30" opacity="${archive?.77:.56}"/>
    <path d="M906 615q25-16 59-20M923 600q23-12 53-14m-85 34 18-7" stroke="#784347" stroke-width="2.4" fill="none" opacity=".45"/>
    <path d="M0 499h1280v3H0Z" fill="#201a15" opacity=".79"/>
    </g>`;
  }
  return { defs,wall,floor,painting,broken };
})();
