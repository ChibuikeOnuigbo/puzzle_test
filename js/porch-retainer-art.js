// House 17: original porch inspection art and physical controls.
const PorchRetainerArt = (() => {
  const screw = (x, y, r = 6) => `<g transform="translate(${x} ${y})">
    <circle r="${r + 1}" fill="#241c16"/><circle r="${r}" fill="url(#pr-screw)"/>
    <path d="M-${r - 2} 2L${r - 2} -2" stroke="#322318" stroke-width="1.4"/></g>`;
  const leaf = (x, mark, notch) => `<g transform="translate(${x} 171)" data-paper="${mark}">
    <path d="M-19 3h13l3 ${notch}h8l3 -${notch}h13v62H-21z" fill="#1a1310" opacity=".55"/>
    <path d="M-20 0h13l3 ${notch}h8l3 -${notch}h13l-1 59-6 5h-32z" fill="url(#pr-paper)" stroke="#453325" stroke-width="1.2"/>
    <path d="M-17 24h30m-29 5h28m-26 19h25m-26 4h17" stroke="#6d533f" stroke-width=".65" opacity=".64"/>
    <text y="44" text-anchor="middle" fill="#33251c" font-size="23" font-family="Georgia,serif">${mark}</text>
  </g>`;
  function art() {
    const quality = Settings.get("quality");
    const flecks = Array.from({length: quality === "high" ? 142 : 58}, (_, i) => {
      const x=93+i*149%388, y=59+i*37%185, f=2+i%8;
      return `<path d="M${x} ${y}l${f} ${i%5-2}" stroke="${i%3 ? "#39291d" : "#caab78"}" stroke-width="${i%4 ? .65 : 1.25}" opacity="${.12+(i%5)/38}"/>`;
    }).join("");
    const grain = Array.from({length:18},(_,i)=>{
      const y = 35+i*14;
      return `<path d="M8 ${y}q143 ${i%2 ? -15 : 13} 265 1t286 -2" fill="none" stroke="${i%3 ? "#2c241d" : "#5a4330"}" opacity=".55"/>`;
    }).join("");
    return `<svg class="porch-retainer-art" viewBox="0 0 560 288" aria-hidden="true">
      <defs>
        <radialGradient id="pr-wood"><stop stop-color="#49362a"/><stop offset="1" stop-color="#1c1716"/></radialGradient>
        <linearGradient id="pr-brass" x1=".08" x2=".92" y1="0" y2="1"><stop stop-color="#a48152"/><stop offset=".24" stop-color="#6c563b"/><stop offset=".51" stop-color="#827054"/><stop offset=".72" stop-color="#4a3b2d"/><stop offset="1" stop-color="#2f281f"/></linearGradient>
        <linearGradient id="pr-key" x2=".15" y2="1"><stop stop-color="#e2c38b"/><stop offset=".48" stop-color="#8f6f45"/><stop offset=".58" stop-color="#513d2c"/><stop offset="1" stop-color="#c09963"/></linearGradient>
        <radialGradient id="pr-screw" cx=".35" cy=".28"><stop stop-color="#bfa678"/><stop offset="1" stop-color="#655036"/></radialGradient>
        <linearGradient id="pr-paper" x2=".64" y2="1"><stop stop-color="#d0b48a"/><stop offset=".57" stop-color="#b59a73"/><stop offset="1" stop-color="#806448"/></linearGradient>
        <radialGradient id="pr-touch"><stop stop-color="#7b5b41"/><stop offset="1" stop-color="#37291f"/></radialGradient>
        <clipPath id="pr-plate-clip"><path d="M98 52H456l24 22v155l-20 19H95l-16-16V71z"/></clipPath>
      </defs>
      <path d="M5 13l548 6v252l-543 2-6-16Z" fill="url(#pr-wood)" stroke="#241c19" stroke-width="4"/>
      ${grain}
      <ellipse cx="278" cy="233" rx="212" ry="27" fill="#110f0d" opacity=".62"/>
      <path d="M101 56h361l24 20v156l-18 21H89l-16-16V77z" fill="#3c2e21" stroke="#231c17" stroke-width="5"/>
      <path d="M98 52H456l24 22v155l-20 19H95l-16-16V71z" fill="url(#pr-brass)" stroke="#866f50" stroke-width="2"/>
      <g clip-path="url(#pr-plate-clip)">${flecks}<path d="M78 69l274 -32 45 35-310 52z" opacity=".17" fill="#d2ad76"/>
      <path d="M320 133q70-28 154 23l35 109h-89l-97-15Z" opacity=".20" fill="#4d5542"/></g>
      <path d="M106 79h194v75H105z" fill="#30251d" stroke="#241b16" stroke-width="3"/>
      <path d="M111 85h183v62H111z" fill="#4d4031"/>
      <path d="M107 152h189" stroke="#9d7e54" stroke-width="2"/>
      <g data-key-metal>
        <path d="M163 98a16 16 0 1 0 15 24h63v7h13v-9h10v7h12v-14l-10-5h-88a16 16 0 0 0-15-10Zm0 7a8 8 0 1 1 0 16 8 8 0 1 1 0-16Z" fill="#221914" opacity=".75" transform="translate(2 4)"/>
        <path d="M163 98a16 16 0 1 0 15 24h63v7h13v-9h10v7h12v-14l-10-5h-88a16 16 0 0 0-15-10Zm0 7a8 8 0 1 1 0 16 8 8 0 1 1 0-16Z" fill="url(#pr-key)" fill-rule="evenodd" stroke="#33251b" stroke-width="1.2"/>
        <path d="M186 111h77m-106-8q5-4 12-1" stroke="#dac091" opacity=".48"/>
      </g>
      <g data-holding-jaw><path d="M207 75h24v49l-5 5h-13l-6-5Z" fill="url(#pr-key)" stroke="#463627" stroke-width="2"/>${screw(219,86,4)}</g>
      <path d="M119 172h166v60H119Z" fill="#3d2d23" stroke="#946f4b" stroke-width="2"/>
      ${leaf(147,"L",4)}${leaf(202,"M",7)}${leaf(257,"R",11)}
      <path d="M121 198h163v-37H121z" pointer-events="none" fill="none" stroke="#b29161" opacity=".28"/>
      <ellipse cx="378" cy="172" rx="66" ry="59" fill="#211d18" opacity=".46"/>
      <circle cx="377" cy="157" r="50" fill="#494138" stroke="#423223" stroke-width="5"/>
      <circle cx="377" cy="157" r="46" fill="url(#pr-touch)" stroke="#95805e" stroke-width="2"/>
      <path d="M337 136q40-53 80 0" fill="none" stroke="#bd9b65" opacity=".61"/>
      <path d="M348 158h-21l5-5m-5 5 5 5M406 158h21l-5-5m5 5-5 5" stroke="#ccb285" stroke-width="1.8" fill="none" opacity=".78"/>
      <g data-retainer-handle>
        <path d="M371 154v-48q-9-3-9-12a15 15 0 0 1 30 0q0 9-9 12v48z" fill="#1e1813" opacity=".62" transform="translate(3 5)"/>
        <path d="M371 154v-48q-9-3-9-12a15 15 0 0 1 30 0q0 9-9 12v48z" fill="url(#pr-key)" stroke="#52402b" stroke-width="2"/>
        <circle cx="377" cy="157" r="12" fill="url(#pr-screw)" stroke="#493725" stroke-width="2"/>
      </g>
      ${screw(103,69)}${screw(453,70)}${screw(104,231)}${screw(456,227)}
    </svg>`;
  }
  function panel() {
    return art() + `<div class="porch-retainer-hot" role="group" aria-label="Receipt leaves">
      ${["L","M","R"].map((mark, i) => `<button type="button" class="porch-leaf porch-leaf-${i}" data-fit-leaf="${mark}" aria-label="Fit receipt leaf ${mark}" aria-pressed="false">Fit leaf ${mark}</button>`).join("")}
      <button type="button" class="porch-lever porch-pull-left" data-pull-lever="left" aria-label="Pull lever left">Pull left</button>
      <button type="button" class="porch-lever porch-pull-right" data-pull-lever="right" aria-label="Pull lever right">Pull right</button>
    </div>`;
  }
  return { panel };
})();
