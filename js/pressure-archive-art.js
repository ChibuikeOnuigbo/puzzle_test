/* Original illustrated pressure desk and evidence props. Seam shapes are data, not colors. */
"use strict";
const PressureArchiveArt=(()=>{
 const notches=Object.freeze({
  round:"q8 12 0 22",ragged:"l10 5-7 7 5 4-8 6",needle:"l8 10-8 12",
  elbow:"h5v11h-5v11",split:"q7 5 0 10q8 5 0 12",long:"l8 4v14l-8 4",tooth:"l8 0-6 8 6 5-8 9"
 });
 const open={x:1070,y:159,width:148,height:299};
 const exit={x:93,y:158,width:157,height:343};
 const options={arch:false,leaf:true,open:true,hinge:"right",wood:"#514032"};
 const labels=Object.freeze({reference:"Porter's duty half-sheet",statements:"Transfer wrapper backing",letter:"Returned attendance leaf"});
 const forms=Object.freeze({reference:[949,455],statements:[339,503],letter:[872,435]});
 const need=(id)=>Object.hasOwn(forms,id)?forms[id]:[0,0];
 const edge=(key,x,y,reverse=false)=>`<path d="M0 0${notches[key]||"v22"}" transform="translate(${x} ${y}) scale(${reverse?-1:1} 1)" stroke-linejoin="round" fill="none"/>`;
 function slip(key){
  const [x,y]=need(key);
  return `<g id="v_pressure-${key}" transform="translate(${x} ${y})">
   <path d="M1 21 66 18l19 12-76 5Z" fill="#221c16" opacity=".7"/>
   <path d="M-2 14 60 4 82 22 8 30Z" fill="#b89a71" stroke="#6b5137" stroke-width="2"/>
   <path d="M10 17l43-7m-39 11 35-5m19 1 7 5" stroke="#66513b" stroke-width="1.15" fill="none"/>
  </g>`;
 }
 function slipSpot(key,hs){
  const [x,y]=need(key);
  return hs("pressure-"+key,x-9,y-5,105,48,labels[key],"v_pressure-"+key);
 }
 function sourceInspection(page){
  return `<svg class="pressure-impression-art" viewBox="0 0 260 100" role="img" aria-label="${labels[page.place]}. Left edge: ${page.left}. Right edge: ${page.right}.">
   <path d="M39 16h181v69H39Z" fill="#c4ae84" stroke="#6e5944" stroke-width="2"/>
   <g stroke="#594630" stroke-width="2.4">${edge(page.left,42,38)}${edge(page.right,217,38,true)}</g>
   <path d="M62 32h142m-142 7h117m-117 13h133m-141 13h104" stroke="#8a7258" fill="none" opacity=".7"/>
   ${page.inked?'<path d="M65 44h129v13H65Z" fill="#4a332b" opacity=".83"/>':""}
  </svg>`;
 }
 function register(e) {
  return `<svg class="pressure-impression-art" viewBox="0 0 266 103" role="img" aria-label="Open binding ends: first ${e.start}; last ${e.end}.">
   <path d="M14 15h238v76H14Z" fill="#584334" stroke="#8e7156" stroke-width="2"/>
   <path d="M25 29h59v36H25zM180 29h59v36h-59z" fill="#a08560" stroke="#3d3024" stroke-width="2"/>
   <g stroke="#211b18" stroke-width="2.2">${edge(e.start,66,37,true)}${edge(e.end,197,37)}</g>
   <path d="M91 47h79m-10-6 10 6-10 6" fill="none" stroke="#d9b68f" stroke-width="2"/>
  </svg>`;
 }
 function sheet(page,flipped,x,y,lamp){
  const [left,right]=flipped?[page.right,page.left]:[page.left,page.right];
  return `<g transform="translate(${x} ${y})" data-pressure-page="${page.place}" data-turned="${flipped}">
   <path d="M4 4h86v100H4Z" fill="#604938" opacity=".72"/>
   <path d="M0 0h86v99H0Z" fill="${page.inked?"#be9b72":"#c4ac83"}" stroke="#5d4b3a" stroke-width="1.5"/>
   <g stroke="#4e3a28" stroke-width="1.9">${edge(left,2,41)}${edge(right,84,41,true)}</g>
   <path d="M7 13h59m-57 7h54m-55 9h34m-30 46h50m-53 8h59" fill="none" stroke="#72604a" stroke-width="1.1" opacity=".59"/>
   ${page.inked?'<path d="M4 44q32-3 51 1l28-2-1 18H5Z" fill="#4b352d" opacity=".81"/>':""}
   ${lamp==="side"?'<path d="M8 52q30-16 70 0m-68 11q24-11 66-4" stroke="#ede2be" stroke-width="1.2" fill="none" opacity=".58"/>':""}
  </g>`;
 }
 function bench(e,raw) {
  const s=PressurePaper.clean(raw);
  return `<svg viewBox="0 0 448 224" role="img" aria-label="Pressure bench: ${s.order.length} pages, ${s.fitted.length} parts seated. Lamp ${s.lamp==="side"?"side-lit":"facing papers"}.">
   <defs><radialGradient id="pressure-lamp-spill"><stop stop-color="#edc280" stop-opacity=".54"/><stop offset="1" stop-color="#ebbf83" stop-opacity="0"/></radialGradient></defs>
   <path d="M7 10Q218-13 441 11v202H7Z" fill="#302721" stroke="#564534" stroke-width="3"/>
   <path d="M19 37H429v173H19Z" fill="#524032" stroke="#342820" stroke-width="3"/>
   <path d="M28 53h385v141H28Z" fill="#685039" opacity=".76"/>
   ${s.lamp==="side"?'<ellipse cx="135" cy="102" rx="164" ry="97" fill="url(#pressure-lamp-spill)"/>':""}
   <g fill="#9e8058" stroke="#211c18" stroke-width="2"><path d="M14 109h36v27H14Zm384 0h36v27h-36Z"/><g stroke="#211e19">${edge(e.start,40,110,true)}${edge(e.end,405,110)}</g></g>
   ${[69,178,287].map((x,i)=>`<path d="M${x} 68h86v99h-86Z" data-pressure-empty="${i}" fill="#342a22" fill-opacity=".34" stroke="#b19672" stroke-opacity=".36" stroke-dasharray="4 4"/>`).join("")}
   ${s.order.map((k,i)=>sheet(e.pages.find(p=>p.place===k),s.flip[k],69+i*109,68,s.lamp)).join("")}
   <g fill="#30271f" stroke="#251e19"><path d="M110 39h85v15h-85Zm126 0h95v15h-95Z"/></g>
   ${s.fitted.includes("foil")?'<path data-pressure-installed="foil" d="M109 32h85l4 10-90 6Z" fill="#a8a59a" stroke="#574e40" stroke-width="1.7"/>':""}
   ${s.fitted.includes("shoe")?'<path data-pressure-installed="shoe" d="M237 40v-9h95l-2 13h-11v-5h-66v5h-16Z" fill="#8f704c" stroke="#3e3025" stroke-width="1.7"/>':""}
   ${s.clamped?'<path d="M49 78h333v20H49Z" fill="#73624a" stroke="#27211b" stroke-width="2"/><path d="M63 85h304" stroke="#bbac87" stroke-width="2" opacity=".7"/>':""}
   <g fill="none" stroke="#a75042" stroke-width="3">${Array.from({length:s.slips},(_,i)=>`<path d="M${307+i*11} 184l-4 9"/>`).join("")}</g>
   ${s.filed?'<path d="M153 124h142v62H153Z" fill="#cfb78b" stroke="#634a30" stroke-width="1.8"/><path d="M170 138h23l23 28 37-21h23m-106 19 8 4-2 9m96-39 7 8-6 6" stroke="#493b29" fill="none" stroke-width="2.5"/><circle cx="216" cy="165" r="4" fill="#913f33"/>':""}
  </svg>`;
 }
 return {open,exit,options,labels,slip,slipSpot,sourceInspection,register,bench};
})();
