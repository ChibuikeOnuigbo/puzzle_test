"use strict";
const BrassReaderArt=(()=>{
// Authored instrument close-up; SVG only. Essential cues repeat in the
// accessible description and rely on ridge/shape, never color.
function drawing(e,s){
 const x=i=>132+i*55;
 const y=i=>107+i*53;
 const mounted=s.mounted.length===2;
 const witness=i=>mounted?(e.tracks[i].tooth+e.tracks[i].rise*s.sled)%5:null;
 return `<svg viewBox="0 0 510 290" role="img" aria-label="Sealed reader. Sled stop ${s.sled+1} of 4. ${s.mounted.length} of two parts fitted. Three rails: ${s.pins.map((v,i)=>"rail "+(i+1)+", "+(v===null?"unseated":"tooth "+(v+1))+(mounted?", raised ridge at tooth "+(witness(i)+1):"")).join("; ")}.">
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
   ${Array.from({length:5},(_,i)=>`<g data-reader-stud="${i}" transform="translate(${x(i)} ${y(rail)})">
    <circle r="6.5" fill="${s.pins[rail]===i?"#c4a575":"#817460"}" stroke="#302823" stroke-width="1.5"/>
    <path d="M-1-2h3v4h-3Z" fill="${s.pins[rail]===i?"#45382a":"#645648"}"/>
    ${witness(rail)===i?'<path data-reader-witness="" d="M-7 9q7-3 14 0m-10 3h6" fill="none" stroke="#b9a27b" stroke-width="1.4"/>':""}
    ${s.pins[rail]===i?'<path d="M-10-7v14h20V-7" fill="none" stroke="#d8c79b" stroke-width="1.5"/>':""}
   </g>`).join("")}</g>`).join("")}
 </g>
 <path d="M83 57h242m-238 0v9m53-9v7m53-7v7m53-7v7" stroke="#cca97a" stroke-width="1.4" fill="none"/>
 <path d="M${87+53*e.detent} 54l-4-5h8z" fill="#c1aa80" stroke="#594831" stroke-width="1"/>
 <g transform="translate(420 107)"><circle r="17" fill="#302725" stroke="#8a6d4b" stroke-width="3"/><circle r="9.5" fill="${s.proved?"#b6be94":"#6a664e"}"/>
 <path d="M-3-4q2-4 6-3" fill="none" stroke="#d3cba9" opacity=".62"/></g>
 ${toolsPaint(s)}
 ${s.held?'<path d="M441 126q19 31-1 72" stroke="#a45948" stroke-width="5" fill="none"/>':""}
 </svg>`;
}
function toolsPaint(s){
 return `<path d="M108 232h106v17H108Zm146 0h106v17H254Z" fill="#272225" stroke="#5d4d40" stroke-width="2"/>
  ${s.mounted.includes("shoe")?'<path data-reader-tool="shoe" d="M108 236h105l-8-11h-84Z" fill="#9d8864" stroke="#352923" stroke-width="2"/><path d="M127 230h71" stroke="#d0b78b" stroke-width="1.1"/>':""}
  ${s.mounted.includes("lug")?'<path data-reader-tool="lug" d="M257 239v-8h34v-7h34v-5h29v20Z" fill="#7c817a" stroke="#362f28" stroke-width="2"/><path d="M267 234h23m9-7h22m10-5h18" stroke="#a0a292" stroke-width="1.1"/>':""}`;
}
return {drawing};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BrassReaderArt;
