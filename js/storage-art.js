/* Measured storage art for illustrated rooms. Key position, aperture and input
   belong to the original owner room; texture does not define collision. */
"use strict";
const StorageArt=(()=>{
 const tier=()=>Settings.get("quality")||"high";
 function lockbox(open,containsKey){
  const q=tier(),tex=q!=="low", high=q==="high";
  const wear=tex?`<image href="art/storage/cast-steel-${q}.webp" x="2" y="2" width="114" height="45" preserveAspectRatio="none" clip-path="url(#lockbox-plate)" opacity=".62"/>`:"";
  const head=tex?"url(#lockbox-steel)":"#525650",well=tex?"url(#lockbox-well)":"#252724";
  return `<g data-steel-lockbox="${open?"open":"closed"}" data-tier="${q}" transform="translate(780 384)">
    <defs><clipPath id="lockbox-plate"><rect x="2" y="3" width="114" height="45" rx="4"/></clipPath>
    ${tex?'<linearGradient id="lockbox-steel" x2="30%" y2="90%"><stop stop-color="#858b83"/><stop offset=".36" stop-color="#646863"/><stop offset=".63" stop-color="#424845"/><stop offset="1" stop-color="#292d2d"/></linearGradient><linearGradient id="lockbox-well" x2="0%" y2="100%"><stop stop-color="#16181b"/><stop offset=".75" stop-color="#302c28"/><stop offset="1" stop-color="#1f2122"/></linearGradient>':""}</defs>
    <path d="M2 43h118l3 8H0Z" fill="#211c18" opacity=".66"/>
    <rect x="0" y="0" width="118" height="52" rx="6" fill="${head}" stroke="#252828" stroke-width="3"/>
    ${!open?wear:""}
    <path d="M6 6h105m-106 1v36m109-31v33" fill="none" stroke="#b2ac92" stroke-width="1.2" opacity=".5"/>
    ${open?`<g data-storage-lid=""><path d="M2 5l5-31 105-15 5 31-1 7Z" fill="${head}" stroke="#252727" stroke-width="2.4"/>
      <path d="M10 0l4-23 91-11 4 22" stroke="#9d9780" stroke-width="1.1" opacity=".61" fill="none"/>
      <path d="M19 1h14m63-7h12" stroke="#9b825d" stroke-width="3.5" stroke-linecap="round"/></g>
      <path d="M10 11h99l-5 31H15Z" fill="${well}" stroke="#a09883" stroke-width="1.6"/>
      <path d="M15 39h90" stroke="#746458" stroke-width="1.5" opacity=".65"/>
      ${containsKey?`<g id="v_skey" data-key-in-lockbox=""><circle cx="46" cy="28" r="7.6" fill="none" stroke="#cfad71" stroke-width="3.6"/><path d="M53 28h26v8h-4v-5h-4v4h-4v-4H53Z" fill="#c49c5e"/><path d="M53 27h21" stroke="#f3d496" stroke-width="1.1"/></g>`:""}`
   : `<rect x="38" y="12" width="45" height="26" rx="4" fill="#302f2a" stroke="#a59071" stroke-width="1.45"/>
      <path d="M42 17h29m-29 14h31" stroke="#625949" stroke-width="1.1"/>
      <path d="M78 18h4v16h-4Z" fill="#a0855e"/>
      <path d="M43 20h6v9h-6Zm8 0h6v9h-6Zm8 0h6v9h-6Zm8 0h6v9h-6Z" fill="#7c7461"/>`}
    ${high?'<g fill="#9b967c"><circle cx="8" cy="8" r="1.45"/><circle cx="110" cy="8" r="1.45"/><circle cx="8" cy="44" r="1.45"/><circle cx="110" cy="44" r="1.45"/></g><path d="M7 43l24-1m54-3 19 2m-89-20 7-2" fill="none" stroke="#c0af8c" opacity=".35" stroke-width="1"/>':""}
   </g>`;
 }
 function crate(id,x,y,w,h,deep,{stamp=""}={}){
  const q=tier(),show=q!=="low",src="art/window-materials/grain-"+q+".webp",pat="crate-wood-"+id,D=deep;
  const face=`M0 0h${w}v${h}H0Z`;
  const cap=`M0 0l${D} ${-D*.52}h${w}L${w} 0Z`;
  return `<g data-storage-crate="${id}" transform="translate(${x} ${y})" pointer-events="none">
   <path d="M1 ${h}h${w+D+5}l8 4H-8Z" fill="#1b1410" opacity=".58"/>
   <path d="M${w} 0l${D} ${-D*.52}v${h}l-${D} ${D*.52}Z" fill="#342820" stroke="#241b16" stroke-width="1.4"/>
   <path d="${cap}" fill="#71604a" stroke="#382b21" stroke-width="1.4"/>
   <path d="${face}" fill="#514131" stroke="#2a2017" stroke-width="2"/>
   ${show?`<defs><pattern id="${pat}" patternUnits="userSpaceOnUse" width="67" height="67" patternTransform="rotate(90)"><image href="${src}" width="67" height="67"/></pattern></defs><path d="${face}" fill="url(#${pat})" opacity=".56"/>`:""}
   <path d="M1 ${h*.33}h${w-2}m-${w-2} ${h*.33}h${w-2}" stroke="#252018" opacity=".78" stroke-width="1.5"/>
   <path d="M1 1h${w-2}v5H1Zm0 ${h-7}h${w-2}v5H1Z" fill="#6f5c45" opacity=".76"/>
   <path d="M5 4h7v${h-8}H5ZM${w-13} 4h7v${h-8}h-7Z" fill="#897356" opacity=".72"/>
   ${q==="high"?'<path d="M7 12l1.1 1m0 13v1m0 17 1.4-.8" stroke="#c2ad8a" opacity=".46" stroke-width="1.1"/>':""}
   ${stamp?`<text x="${w*.57}" y="${h*.61}" fill="#30261e" opacity=".82" font-family="Georgia,serif" font-size="${w*.106}">${stamp}</text>`:""}
  </g>`;
 }
 function travelTrunk(open) {
   const q=tier(),show=q!=="low",v="attic-trunk-lid",src="art/window-materials/grain-"+q+".webp";
   const panel=open?"M497 484l-3-65 205-13 11 79Z":"M478 497l17-15h215l-14 15Z";
   const outer=open?"M493 485l-4-70 212-13 13 83Z":"M477 499l18-19h219l-17 19v11H477Z";
   const hinge=(x)=>`<g data-trunk-hinge=""><rect x="${x}" y="479" width="14" height="9" rx="2" fill="#8e7657" stroke="#362a22" stroke-width="1.3"/><path d="M${x+2} 481h10" stroke="#bca481" stroke-width="1.1"/></g>`;
   return `<g data-travel-trunk-lid="${open?"open":"closed"}" pointer-events="none">
     ${show?`<defs><pattern id="${v}" patternUnits="userSpaceOnUse" width="73" height="73" patternTransform="rotate(90)"><image href="${src}" width="73" height="73"/></pattern></defs>`:""}
     <path d="${outer}" fill="#49362b" stroke="#291f1a" stroke-width="2.7"/>
     <path d="${panel}" fill="${show?"url(#"+v+")":"#684a36"}" stroke="#634d3b" stroke-width="1.5"/>
     ${open?`
      <path d="M493 483h216l-18 27H479Z" fill="#211a17" stroke="#76604c" stroke-width="1.9"/>
      <path d="M500 487h200l-12 18H486Z" fill="#362e27"/>
      <path data-trunk-paper-mark="" d="M541 488h84l14 14-105 2Z" fill="#71604a" opacity=".52" stroke="#4d4033" stroke-width=".95"/>
      ${hinge(511)}${hinge(675)}`
     : `<path d="M479 500h218v11H479Z" fill="#4d392c" stroke="#2b2019" stroke-width="1.75"/>
      <path d="M482 502h211" stroke="#947759" stroke-width="1.2"/>
      <path d="M578 500h25v16h-25Z" fill="#a1865c" stroke="#322820" stroke-width="1.35"/>
      <path d="M587 506a3 3 0 1 1 6 0l-1 3h-4Z" fill="#2c2119"/>`}
   </g>`;
 }
 return {lockbox,crate,travelTrunk};
})();
