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
  // A shuttered opal dome seals the hot bulb from wet air. The glass and
  // metal stay attached even when the floor lighting is animated away.
  const bathDome=(name,x,y,{lit=true,roof=12}={})=>`<g data-fixture="${name}" data-fixture-on="${lit}" data-emitter="${x},${y+10}" data-fixture-spill="${x},493,225">
    <defs>
      <linearGradient id="${name}-brass" x2=".57" y2="1"><stop stop-color="#3b322a"/><stop offset=".31" stop-color="#8b7758"/><stop offset=".48" stop-color="#baa283"/><stop offset=".8" stop-color="#4a3e37"/><stop offset="1" stop-color="#292625"/></linearGradient>
      <radialGradient id="${name}-opal" cx=".44" cy=".45" r=".58"><stop stop-color="${lit?"#fff1ce":"#9a9484"}"/><stop offset=".59" stop-color="${lit?"#d8ba8b":"#655e54"}"/><stop offset="1" stop-color="${lit?"#8b7764":"#413b35"}"/></radialGradient>
      <radialGradient id="${name}-ceiling"><stop stop-color="#ffe8c4" stop-opacity=".27"/><stop offset=".55" stop-color="#dfb37f" stop-opacity=".08"/><stop offset="1" stop-color="#bd8754" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="${x}" cy="${roof+4}" rx="85" ry="22" fill="#131518" opacity=".39"/>
    <ellipse cx="${x}" cy="${roof}" rx="28" ry="8" fill="#262724" stroke="#80705d" stroke-width="2"/>
    <path d="M${x} ${roof+7}V${y-23}" stroke="#2b2523" stroke-width="11"/><path d="M${x-3} ${roof+10}V${y-22}" stroke="#96836b" stroke-width="2" fill="none"/>
    <g transform="translate(${x} ${y})">
       ${lit?`<ellipse cy="8" rx="82" ry="39" fill="url(#${name}-ceiling)" class="fixture-bloom"/>`:""}
       <path d="M-15-29q15-6 30 0v18h-30Z" fill="url(#${name}-brass)" stroke="#302723" stroke-width="2.3"/>
       <ellipse cy="-9" rx="42" ry="10.4" fill="url(#${name}-brass)" stroke="#2d2925" stroke-width="2.2"/>
       <path d="M-37-7q5 31 37 33 33-3 37-33" fill="#888273" stroke="#4b473d" stroke-width="2"/>
       <path d="M-35-6q6 28 35 29 25-1 34-29" class="fixture-glass" fill="url(#${name}-opal)" stroke="#686050" stroke-width="1.5"/>
       <path d="M-24-5q4 16 13 23m34-23-10 22M-2-3v23" fill="none" stroke="#5f5546" stroke-width="2.4" opacity=".72"/>
       <path d="M-39-9q38 12 78 0m-60 25q17 10 38 1" fill="none" stroke="#8d775e" stroke-width="2.9"/>
       <circle cx="-31" cy="-9" r="2.5" fill="#3a322c"/><circle cx="30" cy="-9" r="2.5" fill="#3a322c"/>
       <path d="M-29-13l5 1m13 12 4 2m-11 12 2 2m31-28 8 1" fill="none" stroke="#cab899" stroke-width="1.3" opacity=".62" class="fixture-detail"/>
    </g></g>`;
  return {hang,desk,hand,bathDome};
})();
