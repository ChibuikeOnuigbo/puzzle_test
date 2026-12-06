/* Originals: two material faces, one spring and one bed. The artwork is
 * the clickable hardware: no select menu or second generic Apply button. */
"use strict";
const HandoffTapeArt=(()=>{
 function draw(face,quality){
  const wax=face==="wax",extra=quality!=="low";
  const rand=(n,a)=>((n*67+a*41)%101)/101;
  const marks=Array.from({length:extra?(quality==="high"?69:33):8},(_,i)=>{
    const x=34+rand(i,1)*189,y=36+rand(i,2)*27;
    return `<path d="M${x.toFixed(2)} ${y.toFixed(2)}q1.7 -1.5 ${(2.1+rand(i,3)*4).toFixed(2)} ${wax?1:3}" fill="none" opacity="${wax?.23:.55}" stroke="${wax?"#e2a58d":i%4?"#a49e86":"#3e4636"}" stroke-width="${extra?.7:1}"/>`;
  }).join("");
  return `<svg viewBox="0 0 260 108" class="puzzle-part-plate" data-handoff-tape-face="${face}" aria-hidden="true">
    <defs><linearGradient id="transfer-tape-material" x2="75%" y2="100%"><stop stop-color="${wax?"#9b5d4d":"#8a8972"}"/><stop offset=".45" stop-color="${wax?"#7e483c":"#6a6d59"}"/><stop offset="1" stop-color="${wax?"#553635":"#4b5144"}"/></linearGradient>
    <clipPath id="transfer-tape-edge"><path d="M25 31l208-7 7 33-209 11-8-23Z"/></clipPath></defs>
    <ellipse cx="132" cy="79" rx="110" ry="11" fill="#251f1b" opacity=".63"/>
    <path d="M25 31l208-7 7 33-209 11-8-23Z" fill="url(#transfer-tape-material)" stroke="#342921" stroke-width="3"/>
    <path d="M31 68l209-11-4 8-201 11Z" fill="${wax?"#969381":"#755446"}" stroke="#4b392c" stroke-width="2"/>
    <g clip-path="url(#transfer-tape-edge)">${marks}
      ${wax?'<path d="M30 38q94-7 183-8m-139 22 139-5" fill="none" stroke="#efb796" stroke-width="1.8" opacity=".53"/>':
      '<path d="M27 37l204-9m-201 35 207-10" fill="none" stroke="#b2a78b" stroke-dasharray="2 4" opacity=".62"/>'}
    </g>
    <path d="M68 90q40 18 108-3m-14-6 15 6-6 13" fill="none" stroke="#b49a78" stroke-width="2.4" opacity=".78"/>
  </svg>`;
 }
 const clamp=`<svg viewBox="0 0 260 108" class="puzzle-part-plate" aria-hidden="true">
  <defs><linearGradient id="transfer-bed" x2="30%" y2="100%"><stop stop-color="#776650"/><stop offset="1" stop-color="#494037"/></linearGradient>
  <linearGradient id="transfer-clamp" x2="0%" y2="100%"><stop stop-color="#a98b61"/><stop offset=".53" stop-color="#8b7152"/><stop offset="1" stop-color="#594739"/></linearGradient></defs>
  <ellipse cx="131" cy="94" rx="110" ry="8" fill="#1d1c19" opacity=".74"/>
  <path d="M32 40h194l23 47H9Z" fill="url(#transfer-bed)" stroke="#332a24" stroke-width="4"/>
  <path d="M61 51h136l15 26H44Z" fill="#ad9471" stroke="#594739" stroke-width="2"/>
  <path d="M62 58h107m-105 5h76m-79 8h125" stroke="#77644e" opacity=".55" fill="none"/>
  <path d="M37 37V19m189 18V19" stroke="#393029" stroke-width="11"/>
  <path d="M25 21h213l-8 13H30Z" fill="url(#transfer-clamp)" stroke="#43372b" stroke-width="3"/>
  <path d="M91 21q37-24 77 0l-12 1q-28-10-54 0Z" fill="#8e7555" stroke="#49382a" stroke-width="2"/>
  <path d="M31 24h197m-188 61h186" fill="none" stroke="#b89d75" stroke-width="1.5" opacity=".69"/>
 </svg>`;
 return {draw,clamp};
})();
