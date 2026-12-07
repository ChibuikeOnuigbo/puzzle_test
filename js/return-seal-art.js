/* The brass tags and fibre nicks are drawn as actual marks, not a code readout. */
"use strict";
const ReturnSealArt=(()=>{
  function marks(count,x,y,kind){
    const raised=kind==="raised", brass=kind==="brass";
    return Array.from({length:count},(_,i)=>{
      const cx=x+(i-(count-1)/2)*13;
      return raised?`<path d="M${cx-4} ${y}l2-3 5 1 2 4-3 3-5-1Z" fill="#8b633f" stroke="#59412e"/>
        <path d="M${cx-3} ${y-1}l2-3 4 1m0 0 2-3m-2 5 3-1m-8 3-3 1" fill="none" stroke="#f2c887" stroke-width="1.35" stroke-linecap="round"/>`:
        `<circle cx="${cx}" cy="${y}" r="4.25" fill="${brass?"#2c2924":"#3f2c24"}" stroke="${brass?"#d8ac72":"#996c48"}" stroke-width="1.1"/>`;
    }).join("");
  }
  function tag(number,values){
    return `<svg class="return-seal-tag" viewBox="0 0 260 70" role="img" aria-label="Gate ${number} tag. Punch groups: ${values.join(", ")}">
      <path d="M4 8l10-5h237l6 6v51l-8 6H14l-10-6Z" fill="#8c6b49" stroke="#30251e" stroke-width="2"/>
      <path d="M10 11l7-4h228l7 5v45l-7 5H17l-7-5Z" fill="none" stroke="#c4a277" stroke-width="1.5"/>
      <circle cx="20" cy="35" r="4" fill="#49382c" stroke="#a88e61"/><text x="47" y="42" fill="#e5c391" text-anchor="middle" font-size="24" font-family="Georgia">${number}</text>
      <path d="M70 13v44m54-40v36m62-36v36m53-36v36" fill="none" stroke="#4a3c2c" opacity=".8"/>
      ${values.map((v,i)=>marks(v,97+62*i,35,"brass")).join("")}
      <path d="M77 17l26-4m91 38 33-2M78 51h24m30-35 22 1" fill="none" stroke="#d0a272" opacity=".56" stroke-width="1"/>
    </svg>`;
  }
  function sample(values,rough,reverse,selected){
    return `<svg class="return-seal-sample" aria-hidden="true" viewBox="0 0 186 87">
      <ellipse cx="92" cy="76" rx="85" ry="8" fill="#0c0a08" opacity=".37"/>
      <path d="M8 13l163-3 5 5 4 51-6 11-161-4-7-4Z" fill="${reverse?"#af885b":"#c7a67a"}" stroke="${selected?"#f1c582":"#4c392e"}" stroke-width="3"/>
      <path d="M14 20l154-3 5 48m-153 1 140 2M63 22v43m60-43v43" fill="none" stroke="#7c5e43" stroke-width="1.4"/>
      <path d="M21 25l21-1m91 1 22 1m-83 34h22m45-3 21 3" fill="none" stroke="#d4aa79" opacity=".62"/>
      ${values.map((v,i)=>marks(v,34+58*i,44,reverse&&rough?"raised":"ink")).join("")}
    </svg>`;
  }
  return {tag,sample};
})();
