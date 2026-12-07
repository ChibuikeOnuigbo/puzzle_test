"use strict";
const ClaimOpticsArt=(()=>{
const label={coat:"coat",satchel:"satchel",umbrella:"umbrella"};
const silhouettes={
 coat:"M-16-35l13-8h6l13 8 19 16-8 19-13-9 1 45h-30l1-45-13 9-8-19Z",
 satchel:"M-18-16h36q7 0 7 8v31h-50V-8q0-8 7-8Zm6 0v-7q0-5 5-5H7q5 0 5 5v7h-4v-6q0-2-2-2H-6q-2 0-2 2v6Z",
 umbrella:"M-28-8q8-26 28-26T28-8q-8-6-14 0-8-6-14 0-7-6-14 0-7-6-14 0Zm26-22h4v52q0 6 4 6t4-6v-3h4v3q0 10-8 10t-8-10Z"
};
const regular={coat:"#554449",satchel:"#776044",umbrella:"#53595f"};
const lamp="#dec18a";
const shades={coat:"#938182",satchel:"#ab895f",umbrella:"#83949a"};
const hookPositions=[78,176,312,426];
const piece=(id,x,y,shadow=false)=>`<g transform="translate(${x} ${y})" data-claim-figure="${id}"><path d="${silhouettes[id]}" fill="${shadow?"#211c21":regular[id]}" stroke="${shadow?"#2c2325":shades[id]}" stroke-width="${shadow?1.35:2}" fill-rule="evenodd"/>${!shadow&&id==="satchel"?'<path d="M-24-9q22 11 48 0m-24 4v12m-5-6h10" fill="none" stroke="#b39b76" stroke-width="2"/>':""}</g>`;
function frame(view,edition){
 if(view==="plate"){
  return `<svg viewBox="0 0 505 133" role="img" aria-label="Wiped hook plate. The worn place is hook ${edition.missing+1}, counted from the left.">
    <path d="M19 26h467v84H19Z" fill="#75634e" stroke="#372a26" stroke-width="6"/>
    <path d="M33 39h439v59H33Z" fill="#80705b" stroke="#a88e6c" stroke-width="2"/>
    ${hookPositions.map((x,i)=>`<path d="M${x-26} 50h53v38h-53Z" fill="${i===edition.missing?"#343235":"#897457"}" stroke="#594738" stroke-width="2"/><path d="M${x-12} 81q12-23 26 0" fill="none" stroke="${i===edition.missing?"#b0adb1":"#685141"}" stroke-width="3"/>`).join("")}
    <path d="M56 94h393" fill="none" stroke="#c3a57d" stroke-opacity=".45" stroke-width="1.8"/>
  </svg>`;
 }
 const pair=edition[view], mirrored=view==="glass";
 if(!pair)return "";
 return `<svg viewBox="0 0 505 176" role="img" aria-label="${mirrored?"Rear exposure viewed from the back":"Direct exposure"}, left: ${label[pair[0]]}; right: ${label[pair[1]]}.">
   <defs><linearGradient id="claim-frame-${view}" x2="1" y2=".8"><stop stop-color="${mirrored?"#768180":"#c8ab82"}"/><stop offset="1" stop-color="${mirrored?"#494a52":"#8e7559"}"/></linearGradient></defs>
   <path d="M23 16h459v144H23Z" fill="#352a28" stroke="#1d1b1e" stroke-width="7"/>
   <path d="M45 35h415v105H45Z" fill="url(#claim-frame-${view})" stroke="#6d5748" stroke-width="2"/>
   <path d="M50 127q220-7 404 0M55 119q199-6 391 0" fill="none" stroke="#dbbd99" stroke-width="1" opacity=".35"/>
   <path d="${mirrored?"M65 65l41-14 8 21m337 50-25 5-7-13":"M72 50l18-8h27m334 81-30 6-4-14"}" fill="none" stroke="${mirrored?"#bccac5":lamp}" stroke-width="1.7" opacity=".56"/>
   ${pair.map((id,i)=>piece(id,[171,334][i],89,true)).join("")}
 </svg>`;
}
function rack(s){
 return `<svg viewBox="0 0 505 219" role="img" aria-label="Claim rack. ${s.slots.map((p,i)=>"hook "+(i+1)+": "+(p??"empty")).join(", ")}.">
  <defs><linearGradient id="claim-rack-oak" x2="1" y2="1"><stop stop-color="#5b463a"/><stop offset=".4" stop-color="#6e5745"/><stop offset="1" stop-color="#332620"/></linearGradient></defs>
  <path d="M19 27h467v148H19Z" fill="url(#claim-rack-oak)" stroke="#2b2321" stroke-width="5"/>
  <path d="M30 47h445m-445 33h445M31 117h444m-443 38h441" fill="none" stroke="#332523" stroke-width="2" opacity=".72"/>
  <path d="M24 40h458m-458 127h458" fill="none" stroke="#8a6f59" stroke-width="1.5" opacity=".7"/>
  ${hookPositions.map((x,i)=>`<g data-rack-hook="${i}" data-hook-state="${s.slots[i]||"empty"}"><path d="M${x-10} 46h20v31h-20Z" fill="#372c24" stroke="#a2835a" stroke-width="1.2"/><circle cx="${x}" cy="51" r="2.25" fill="#bea37d"/><path d="M${x} 57v11q0 7 7 7 5 0 5-6" stroke="#c8b38b" stroke-width="3" fill="none" stroke-linecap="round"/>${s.slots[i]?piece(s.slots[i],x,116):""}</g>`).join("")}
  <path d="M42 197h421" fill="none" stroke="#2e2322" stroke-width="7"/>
  <path d="M42 195h421" fill="none" stroke="#665345" stroke-width="3"/>
  ${s.fitted.map((p,i)=>`<g data-claim-fitted="${p}" transform="translate(${144+i*203} 194)"><path d="M-16-10h32v20h-32Z" fill="${p==="filter"?"#89463d":"#807d79"}" stroke="#2b221f" stroke-width="2"/><path d="M-11-6h22" fill="none" stroke="#d3b591" stroke-width="1.3"/></g>`).join("")}
  ${s.jammed?'<path d="M479 173q-38 35-89 24" fill="none" stroke="#a7564c" stroke-width="3"/>':""}
 </svg>`;
}
return {frame,rack};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ClaimOpticsArt;
