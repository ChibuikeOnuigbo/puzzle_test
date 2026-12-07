/* Surface pieces traced from original material studies. Geometry stays in
 * the floor plane; wall, grate and door openings never intercept the art. */
"use strict";
const SluiceTracesArt = (() => {
  const bounds = Object.freeze({x:117,y:542,w:151,h:94});
  const pool="M139 605c5-6 18-9 28-9l17-4 17-12 7-1-7 10 18-2 11-5 8 2-13 9-22 6 27-1 4 4-37 8-14-2-9 4-15-3-12 2Z";
  const tow="M234 604c33 1 64 17 88 27l-5 3 22 3q32 13 61 15l11 4 16-3 10 4 28-4c40-5 43-12 73-13l9 2 10-4 33 1 8 5-27 3-12-2-23 5-14-2-31 8-14-1-20 5-26-1-7 3-37-3-14-5-16 1-26-9-16-1-16-8-11-1-20-8-10-5-17-2Z";
  const marks=[[134,620,4.3,1.7],[156,626,3.1,1.4],[175,615,2.3,1.2],[182,621,1.6,.76],[221,616,3.5,1.4],[248,621,5.3,1.6],[294,634,3.0,1.3],[399,662,3.7,1.44],[571,646,2.4,1]];
  const wood="M135 583l18-33 58-9 19 7 10 27-30 14-14-5-9 6-39 5Z";
  function bend(quality,wet){
    const detail=quality!=="low";
    const droplets=marks.slice(0,detail?marks.length:5).map(([x,y,rx,ry],i)=>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${i%2?"#481f21":"#611f20"}" opacity=".94"/>${detail?`<path d="M${x-rx*.45} ${y-ry*.45}q${rx*.46} -.65 ${rx*.92} -.26" stroke="#b56d58" opacity=".55" stroke-width=".72"/>`:""}`).join("");
    return `<g id="v_sluice-smear" data-sluice-smear data-sluice-residue="${wet?"fresh":"dry"}">
      <defs>
        <linearGradient id="sluice-stain-oil" x2="27%" y2="100%"><stop stop-color="#68312d"/><stop offset=".22" stop-color="#471e20"/><stop offset=".58" stop-color="#271417"/><stop offset="1" stop-color="#4e2122"/></linearGradient>
        <linearGradient id="sluice-crate-oak" x2="68%" y2="100%"><stop stop-color="#7a664a"/><stop offset=".38" stop-color="#534532"/><stop offset="1" stop-color="#24231b"/></linearGradient>
        <clipPath id="sluice-oak-edges"><path d="${wood}"/></clipPath>
      </defs>
      <path d="${pool}" fill="#22201e" stroke="#291e1d" stroke-width="4" opacity=".85"/>
      <path d="${pool}" fill="url(#sluice-stain-oil)" opacity="${wet?.97:.72}"/>
      ${wet?`<g data-sluice-drag-path><path d="${tow}" fill="url(#sluice-stain-oil)" opacity=".84"/>
        <path d="M240 607q26 7 42 15m14 5 29 12m53 14q12 4 29 4m20-1 11 3 28-4m15-3 22-4m28-5q20-3 40-2" stroke="#9d5a4b" opacity="${detail?.42:.28}" fill="none" stroke-width="1.2"/></g>`:""}
      ${droplets}
      ${detail?`<path d="M148 604q9-3 22-4l29-9m7 6 18-3m-43 12 16-1" fill="none" stroke="#ca7863" stroke-width=".95" opacity="${wet?.62:.37}"/>`:""}
      <g data-sluice-broken-wood>
        <ellipse cx="188" cy="589" rx="65" ry="10" fill="#131411" opacity=".70"/>
        <path d="M137 585l12 10 42-2 11-6 15 2 23-13v5l-23 13-15-1-12 6-41 1-15-9Z" fill="#30291f"/>
        <path d="${wood}" fill="url(#sluice-crate-oak)" stroke="#27241a" stroke-width="2.3"/>
        ${detail?`<image data-sluice-oak-grain href="art/sluice-fauna/drag-wood-${quality}.webp" x="134" y="541" width="108" height="56" clip-path="url(#sluice-oak-edges)" preserveAspectRatio="none" opacity=".78" style="mix-blend-mode:soft-light"/>`:""}
        <path d="M153 552l58-10 18 7m-79 20 36-9 42-3m-88 29 31-8 27 3m6-19 7 6 10-2" stroke="#9b8663" opacity=".58" stroke-width="1.2" fill="none"/>
        <path d="M145 574l30-8 29-1 24-7m-88 24 38-6 23 .5 17-6" stroke="#27251b" stroke-width="2" fill="none"/>
        <path d="M224 548l-3 8 10 4m-45 30 9-6 8 3" stroke="#bca179" stroke-width="1.1" fill="none"/>
        <path d="M238 580l14-5 7 3-12 4Z" fill="#6e593a" stroke="#2e2920" stroke-width="1.1"/>
        ${detail?'<circle cx="155" cy="560" r="1.6" fill="#231c18"/><circle cx="149" cy="577" r="1.6" fill="#231c18"/><path d="M157 562l6-2m-9 19 12-2" stroke="#b07955" opacity=".61"/>':""}
      </g>
    </g>`;
  }
  const lanternBounds=Object.freeze({x:1116,y:502,w:112,h:102});
  function serviceDebris(quality,right){
    const detailed=quality!=="low";
    const pieces=[[364,575,1,.42],[398,591,.78,-.25],[466,628,1.19,-.36],[684,624,1.25,.7],[734,639,.58,-.12],[1093,563,.8,.6],[1186,660,1.2,.65]];
    return `<g pointer-events="none" data-sluice-service-debris>
      <defs>
        <linearGradient id="sluice-glazed-chip" x2="23%" y2="100%"><stop stop-color="#a79b75"/><stop offset=".25" stop-color="#777963"/><stop offset=".57" stop-color="#41483e"/><stop offset="1" stop-color="#242c26"/></linearGradient>
        <linearGradient id="sluice-leather" x2="20%" y2="100%"><stop stop-color="#7a5643"/><stop offset=".4" stop-color="#43332a"/><stop offset="1" stop-color="#261d1b"/></linearGradient>
      </defs>
      <path d="M1134 600q25-11 47-10l28-4 23 8-11 8-36 3-23-1-37 6Z" fill="#191714" opacity=".69"/>
      <path d="M1162 598q22-8 39-9l22 3-7 4-14 2-13 3-12-1-20 3Z" fill="#60312b" opacity=".6"/>
      ${pieces.slice(0,detailed?7:4).map(([x,y,k,t],i)=>`<g transform="matrix(${k} ${t*.16} ${t*.41} ${k*.81} ${x} ${y})">
        <path d="M-18 3 13-7 24 0 16 10-16 10Z" fill="#151917" opacity=".8"/>
        <path d="M-16 2-9-7 3-10 14-6 19-1 12 5 6 4-3 8-12 6Z" fill="url(#sluice-glazed-chip)" stroke="#262a22" stroke-width="1.5"/>
        ${detailed?'<path d="M-13 1l5-6 11-3 9 4m-7 8-8 3" fill="none" stroke="#c6b890" opacity=".44"/>':""}
      </g>`).join("")}
      <g id="v_sluice-lantern" data-sluice-lantern="${right?"upright":"fallen"}">
        <ellipse cx="1185" cy="592" rx="36" ry="8" fill="#111310" opacity=".83"/>
        <g transform="translate(1185 588) rotate(${right?-4:-63})">
          <path d="M-17-55q-8-13 4-18 9-4 18 1 9 6 2 17" stroke="#746348" fill="none" stroke-width="3.6"/>
          <path d="M-15-55h26l12 10-10 4h-34l-7-3Z" fill="#746348" stroke="#281f17" stroke-width="2.4"/>
          <path d="M-18-42h34l4 33h-40Z" fill="#293229" stroke="#171d19" stroke-width="2.8"/>
          <path d="M-15-39l14 1-4 11-5 5 2 6-8 5M12-36l-8 12 6 7-2 5 10 1" fill="#5d6d60" opacity=".62" stroke="#99a38a" stroke-width="1"/>
          <path d="M-18-40-21-9m37-31 4 30m-21-31-2 33" stroke="#695944" stroke-width="2.3"/>
          <path d="M-22-10h43l4 7-6 5h-40l-5-5Z" fill="url(#sluice-glazed-chip)" stroke="#25241b" stroke-width="2"/>
          <path d="M-8-14q7-6 9-1 4 2 7-4l-2 9h-15Z" fill="#462824"/>
          ${detailed?'<path d="M-17-46h25m-22 12 3-3m25 7 1 8m-35 19h15m17 0h5" stroke="#b8a57a" fill="none" opacity=".62" stroke-width="1.1"/>':""}
        </g>
      </g>
      <path d="M1090 580q31 8 51 38-24 18-49 12l-42 12-12-19 20-12-8-6Z" fill="#161a16" opacity=".66"/>
      <path d="M1092 580q16 5 28 23l-11 13-29-1-25 13-8-9 23-13-8-8Z" fill="url(#sluice-leather)" stroke="#382721" stroke-width="2"/>
      ${detailed?'<path d="M1081 588l21 3 13 11-8 8-29 1-22 11m9-26 13 2 15-6" fill="none" stroke="#a07857" opacity=".56" stroke-width="1.2" stroke-dasharray="2 2"/>':""}
    </g>`;
  }
  return {bounds,bend,lanternBounds,serviceDebris};
})();
