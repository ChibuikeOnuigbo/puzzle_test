"use strict";
const BrassReaderArt=(()=>{
// Authored instrument close-up; SVG only. Essential cues repeat in the
// accessible description and rely on ridge/shape, never color.
function drawing(e,s){
 const x=i=>132+i*55;
 const y=i=>107+i*53;
 const mounted=s.mounted.length===2;
 const witness=i=>mounted?(e.tracks[i].tooth+e.tracks[i].rise*s.sled)%5:null;
 return `<svg viewBox="0 0 510 290" role="group" aria-label="Sealed brass reader. Sled at stop ${s.sled+1} of 4. ${s.mounted.length} of two parts fitted.">
 <defs><linearGradient id="reader-steel" x2=".17" y2="1"><stop stop-color="#807369"/><stop offset=".4" stop-color="#524743"/><stop offset="1" stop-color="#292327"/></linearGradient>
 <linearGradient id="reader-brass" x2=".21" y2="1"><stop stop-color="#b9a170"/><stop offset=".55" stop-color="#6b5742"/><stop offset="1" stop-color="#8a7353"/></linearGradient></defs>
 <path d="M27 18h449v253H27Z" fill="url(#reader-steel)" stroke="#302624" stroke-width="8"/>
 <path d="M53 42h397v207H53Z" fill="#312a28" stroke="#8e775b" stroke-width="2.8"/>
 <g data-reader-sled="" transform="translate(${s.sled*13} 0)">
 <path d="M61 68h306v152H61Z" fill="url(#reader-brass)" stroke="#48372e" stroke-width="3"/>
 <path d="M70 79h285v127H70Z" fill="#3b3333" stroke="#807158" stroke-width="2"/>
 <path d="M80 84h261m-257 112h256" fill="none" stroke="#b38f65" stroke-opacity=".55"/>
 ${Array.from({length:3},(_,rail)=>`<g data-reader-rail="${rail}">
   <path d="M84 ${y(rail)}h249" fill="none" stroke="#74634d" stroke-width="3"/>
   ${Array.from({length:5},(_,i)=>`<g data-reader-stud="${i}" transform="translate(${x(i)} ${y(rail)})"
    ${control("pin",rail+":"+i,"Rail "+(rail+1)+", tooth "+(i+1)+(witness(rail)===i?", raised ridge":""),s.pins[rail]===i,s.held)}>
    <rect class="reader-hit" x="-25" y="-23" width="50" height="46" rx="6" fill="transparent"/>
    <circle r="6.5" fill="${s.pins[rail]===i?"#c4a575":"#817460"}" stroke="#302823" stroke-width="1.5"/>
    <path d="M-1-2h3v4h-3Z" fill="${s.pins[rail]===i?"#45382a":"#645648"}"/>
    ${witness(rail)===i?'<path data-reader-witness="" d="M-11 15l3-5 8-5 8 5 3 5Z" fill="#d8c498" stroke="#352a25" stroke-width="1.5"/><path d="M-7 13h14" stroke="#6e563d" stroke-width="1.5"/>':""}
    ${s.pins[rail]===i?'<path d="M-10-7v14h20V-7" fill="none" stroke="#d8c79b" stroke-width="1.5"/>':""}
   </g>`).join("")}</g>`).join("")}
 </g>
 ${railGuide(e,s)}
 <g transform="translate(420 107)"><circle r="17" fill="#302725" stroke="#8a6d4b" stroke-width="3"/><circle r="9.5" fill="${s.proved?"#b6be94":"#6a664e"}"/>
 <path d="M-3-4q2-4 6-3" fill="none" stroke="#d3cba9" opacity=".62"/></g>
 ${toolsPaint(s)}
 <g ${s.held?control("release","","Ease the safety catch",false,false):control("read","","Press the reader",false,false)}>
  <rect class="reader-hit" x="419" y="113" width="48" height="100" rx="5" fill="transparent"/>
  <path d="M422 128h40v66h-40Z" fill="#3e3430" stroke="#8b6e55" stroke-width="2.4"/>
  <path d="M432 136h21v50h-21Z" fill="#2a2424" stroke="#534641" stroke-width="1.5"/>
  <path d="${s.held?"M436 173l13-29-7-2-8 13Z":"M437 161l15 12-6 12-12-16Z"}"
   fill="${s.held?"#ba765e":"#b29a79"}" stroke="#362822" stroke-width="2.1"/>
  <path d="M427 188h29" stroke="#79614c" stroke-width="1.8"/>
 </g>
 </svg>`;
}
function control(action,value,label,pressed,disabled){
 return `class="reader-hardware" data-reader-action="${action}" data-reader-value="${value}" role="button" tabindex="${disabled?-1:0}" aria-disabled="${disabled}" aria-pressed="${pressed}" aria-label="${label}"`;
}
function railGuide(e,s){
 const centres=[126,181,236,291];
 return `<g data-reader-scar="${e.detent}" data-reader-direction="${e.hand}" aria-label="Crossed screw scars at stop ${e.detent+1}; arrow points ${e.hand===1?"forward":"backward"}.">
 <path d="M96 48h226" stroke="#71604c" stroke-width="3"/>
 ${centres.map((x,i)=>`<g transform="translate(${x} 49)" ${control("stop",i,"Set stop "+(i+1)+(i===e.detent?", crossed screw scars":""),s.sled===i,s.held)}>
   <rect class="reader-hit" x="-25" y="-20" width="50" height="43" rx="6" fill="transparent"/>
   <circle r="10" fill="${s.sled===i?"#c8ae76":"#51453b"}" stroke="#b59b72" stroke-width="1.8"/>
   ${e.detent===i?'<path d="M-15-11L-7 3m-8 2L-6-13m14 3L14 3m-7 1 8-14" fill="none" stroke="#d7c49c" stroke-width="2.5"/>':""}
   <text y="4" text-anchor="middle" fill="${s.sled===i?"#251d18":"#efe3c8"}" font-size="10">${i+1}</text>
 </g>`).join("")}
 <path d="${e.hand===1?"M343 48h69m-12-9 12 9-12 9":"M412 48h-69m12-9-12 9 12 9"}" fill="none" stroke="#d9c093" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
 </g>`;
}
function toolsPaint(s){
 const prop={
  shoe:'<path d="M108 257h105l-8-11h-84Z" fill="#9d8864" stroke="#352923" stroke-width="2"/><path d="M127 251h71" stroke="#d0b78b" stroke-width="1.1"/>',
  lug:'<path d="M257 260v-8h34v-7h34v-5h29v20Z" fill="#7c817a" stroke="#362f28" stroke-width="2"/><path d="M267 255h23m9-7h22m10-5h18" stroke="#a0a292" stroke-width="1.1"/>'
 };
 return [["shoe",108,"caliper shoe"],["lug",254,"stepped lug"]].map(([part,x,name])=>{
  const fitted=s.mounted.includes(part),loose=s.taken.includes(part)&&!fitted;
  return `<g ${loose?control("mount",part,"Fit "+name,false,s.held):""}>
   <path d="M${x} 241h106v23H${x}Z" fill="#272225" stroke="#5d4d40" stroke-width="2"/>
   ${fitted?`<g data-reader-tool="${part}">${prop[part]}</g>`:loose?`<g opacity=".68" transform="translate(0 2)">${prop[part]}</g><path d="M${x+6} 263h92" stroke="#b59a69" stroke-width="1.4" stroke-dasharray="3 3"/>`:""}
   ${loose?`<rect class="reader-hit" x="${x-4}" y="237" width="115" height="46" rx="5" fill="transparent"/>`:""}
  </g>`;
 }).join("");
}
return {drawing};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BrassReaderArt;
