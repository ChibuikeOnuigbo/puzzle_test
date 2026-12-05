const HoundArt=(function HoundArtFactory(){
  const material=`<linearGradient id="cork-coat" x2="7%" y2="100%"><stop stop-color="#90735b"/><stop offset=".36" stop-color="#685043"/><stop offset=".71" stop-color="#382e30"/><stop offset="1" stop-color="#231e22"/></linearGradient>
    <linearGradient id="cork-patch" x2="12%" y2="100%"><stop stop-color="#aaa08b"/><stop offset=".45" stop-color="#7c665b"/><stop offset="1" stop-color="#3f3435"/></linearGradient>`;
  const scuffs=Array.from({length:35},(_,i)=>{
    const x=-57+i*29%123,y=43+i*19%53;
    return `<path d="M${x} ${y}l${3+i%8} ${2-i%5}" stroke="${i%3===0?"#d8b38a":"#281f21"}" opacity=".56" stroke-width="${i%3+1}"/>`;
  }).join("");
  function figure(x,y,scale,pose,variant) {
    const pounce=pose==="grate", away=pose==="passed", mid=pose==="arch";
    const bend=pounce?-7:mid?-3:0, step=mid?17:pounce?27:0;
    const shadow=`<ellipse cx="0" cy="159" rx="91" ry="13" fill="#1a161a" opacity=".74"/>`;
    const legs=`<g stroke-linejoin="round" stroke-linecap="round" fill="none">
      <path d="M-49 84 -59 111 -46 145l-10 13m96-69 1 32 9 29-10 6" stroke="#221c20" stroke-width="15"/>
      <path d="M-24 93 -39 123 ${-25-step} 154h-11M59 82l-3 34 ${69+step} 155h-12" stroke="#33262a" stroke-width="16"/>
      <path d="M-26 98 -39 123 ${-25-step} 151M59 84l-3 31 ${69+step} 154" stroke="#8f7057" opacity=".55" stroke-width="4"/>
    </g>`;
    return `<g transform="translate(${x} ${y}) scale(${away?-scale:scale} ${scale})" data-cork-hound="${pose}" data-hound-coat="${variant?"patched":"soot"}">
      ${shadow}
      <path d="M-57 61q-36 10-42 37t-18 31" fill="none" stroke="#433237" stroke-width="8" stroke-linecap="round"/>
      ${legs}
      <path d="M-67 67Q-66 46-44 37q32-13 54-2 29-4 52 11l24 31-13 29-19 9-29-15q-23-6-45 0l-33-4Z"
        fill="${variant?"url(#cork-patch)":"url(#cork-coat)"}" stroke="#251d21" stroke-width="5"/>
      <path d="M-52 45q16-13 31-9m-20 13 27-7M2 45l26 2m-61 30q30-22 58-6m7 18 23 16" fill="none" stroke="#b38b69" stroke-width="3" opacity=".65"/>
      ${scuffs}
      <g transform="translate(${pounce?17:0} ${bend})">
         <path d="M63 50 74 23l23 27 25 4 20 17-10 15-22-1-15 14-23-7-19-20Z" fill="url(#cork-coat)" stroke="#211c22" stroke-width="5"/>
         <path d="M92 64 99 59l10 4-8 4Z" fill="#efd19a"/>
         <path d="M117 77l24-3-10 8-18 1" stroke="#a09b89" stroke-width="2.5" fill="#251d21"/>
         ${pounce?'<path d="M107 87 140 80l-17 14-16 2Z" fill="#6c3938"/><path d="M119 87l3 4 5-6m-18 6 3 3 5-5" stroke="#ead0aa" stroke-width="2" fill="none"/>':""}
         <path d="M61 61 82 76m-26-4 24 13" stroke="#c69c61" stroke-width="3"/>
      </g>
    </g>`;
  }
  return {material,figure};
})();
