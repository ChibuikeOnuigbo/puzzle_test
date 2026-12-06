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
  return {bounds,bend};
})();
