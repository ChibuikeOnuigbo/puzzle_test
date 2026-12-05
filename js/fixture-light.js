/* Period fixture silhouettes. The glass centre is the scene's optical origin. */
"use strict";
const FixtureLight = (() => {
  const hang=(name,x,y,{lit=true,roof=8,wide=1,enamel="#3b4840",spill=null}={})=>{
    const sx=x, sy=y;
    return `<g data-fixture="${name}" data-fixture-on="${lit}" data-emitter="${sx},${sy}" ${spill?`data-fixture-spill="${spill.join(",")}"`:""}>
      <rect x="${x-15}" y="${roof-3}" width="30" height="8" rx="3" fill="#221d1d" stroke="#726151" stroke-width="1.7"/>
      <path d="M${x} ${roof+4}V${y-37}" stroke="#241b1e" stroke-width="6"/><path d="M${x-1} ${roof+5}V${y-38}" stroke="#887563" stroke-width="1.4"/>
      <g transform="translate(${x} ${y}) scale(${wide})">
        <defs><linearGradient id="${name}-coat"><stop stop-color="#1b201d"/><stop offset=".46" stop-color="${enamel}"/><stop offset=".72" stop-color="#556052"/><stop offset="1" stop-color="#242321"/></linearGradient>
        <radialGradient id="${name}-glass"><stop stop-color="${lit?"#fff2bf":"#695e50"}"/><stop offset=".56" stop-color="${lit?"#f0c276":"#413735"}"/><stop offset="1" stop-color="#362e2a"/></radialGradient><radialGradient id="${name}-bloom"><stop stop-color="#ffc77d" stop-opacity=".35"/>
        <stop offset=".34" stop-color="#d7a268" stop-opacity=".19"/><stop offset="1" stop-color="#d7a268" stop-opacity="0"/></radialGradient></defs>
        ${lit?`<ellipse cx="0" cy="4" rx="49" ry="24" fill="url(#${name}-bloom)" class="fixture-bloom"/>`:""}
        <path d="M-9-46h18v20H-9Z" fill="#2b2422" stroke="#856f53" stroke-width="2"/>
        <path d="M-12-35q4-4 24 0 6 11 16 19l14 6-2 8q-40 12-80 0l-2-8 14-6q10-8 16-19Z" fill="url(#${name}-coat)" stroke="#25211e" stroke-width="2.7"/>
        <path d="M-37-9q13-4 23-16m24-6q10 13 23 19" fill="none" stroke="#887763" stroke-width="1.5" opacity=".76"/>
        <ellipse cy="-3" rx="39" ry="8.5" fill="#1d1b1c" stroke="#ab9170" stroke-width="1.7"/>
        <ellipse cy="-2" rx="35" ry="6" fill="url(#${name}-glass)" opacity="${lit?.88:.44}"/>
        <g class="fixture-glass"><ellipse cy="0" rx="12" ry="6.5" fill="${lit?"#ffdfa1":"#514a42"}" stroke="${lit?"#f1b777":"#211c21"}" stroke-width="1.6"/>
        <path d="M-7 0q7 3 14 0" stroke="${lit?"#fff1c7":"#6a5c52"}" fill="none" stroke-width="1.3"/></g>
        <path d="M-36-8l7 1m47-8 5 3m-40-14 3-2m17-2 6 1" stroke="#ba9c79" stroke-width="1.2" opacity=".6" class="fixture-detail"/>
      </g>
    </g>`;
  };
  const desk=(name,x,y,lit=true,finish="#514f3c")=>`<g transform="translate(${x} ${y})" data-fixture="${name}" data-fixture-on="${lit}" data-emitter="${x},${y}">
    <ellipse cy="23" rx="22" ry="4" fill="#252123" stroke="#80725b" stroke-width="1.4"/>
    <path d="M0-24v45m-2-6h4" stroke="#3b312b" stroke-width="6"/><path d="M-2-20v37" stroke="#ab906f" stroke-width="1.2"/>
    <path d="M-11-29h22q2 14 13 23v4q-24 8-48 0v-4q11-9 13-23Z" fill="${finish}" stroke="#241e20" stroke-width="1.9"/>
    <path d="M-17-7l7-16" stroke="#a48464" stroke-width="2"/><ellipse cy="-2" rx="23" ry="4.2" fill="#28222a" stroke="#907657"/>
    <ellipse rx="9" ry="3.7" fill="${lit?"#ffdda1":"#584a44"}" class="fixture-glass"/>
    <path d="M13 2q-2 6 2 11" fill="none" stroke="#957048" stroke-width="1.2"/><circle cx="15" cy="14" r="1.6" fill="#bb9867"/></g>`;
  const hand=(name,x,y,{lit=true,scale=1}={})=>`<g transform="translate(${x} ${y}) scale(${scale})" data-fixture="${name}" data-fixture-on="${lit}" data-emitter="${x},${y}">
    <path d="M-17-17q-10-31 17-31t17 31" stroke="#151518" stroke-width="4" fill="none"/><path d="M-18-23q-3-24 17-24" stroke="#8c7763" stroke-width="1.2" fill="none"/>
    <path d="M-20-19q20-13 40 0v8h-40Z" fill="#51483e" stroke="#262125" stroke-width="2"/>
    <path d="M-11-14q-10 11-5 24l10 7h12l10-7q5-13-5-24Z" fill="${lit?"#846744":"#393637"}" stroke="#292427" stroke-width="2"/>
    <g class="fixture-glass"><ellipse rx="10" ry="12" fill="${lit?"#e1b576":"#544b42"}"/><path d="M0-7q-9 11 0 15 7-3 0-15Z" fill="${lit?"#ffe8b5":"#665c51"}"/></g>
    <path d="M-20-15q-6 22 4 34m36-34q6 22-4 34M-22 8q23 10 44 0" fill="none" stroke="#292729" stroke-width="2.5"/>
    <path d="M-15 13h30l6 10q-20 7-42 0Z" fill="#625042" stroke="#2a2527" stroke-width="2"/>
    <path d="M-15 22q15 5 29 0m-6-35q6 7 3 14" fill="none" stroke="#bea083" stroke-width="1.2" class="fixture-detail"/></g>`;
  return {hang,desk,hand};
})();
