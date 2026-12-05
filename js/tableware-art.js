/* Tabletop decoration. Keep the original count clue positions and hit areas. */
"use strict";
const TablewareArt=(()=>{
 const tier=()=>Settings.get("quality")||"high";
 const fmt=n=>+n.toFixed(2);
 function appleLayout(n){
   // At six, each fruit's horizontal bounding box has 3.6 units of breathing room.
   const diameter=n>4?22:28;
   return Array.from({length:n},(_,i)=>({
     x:n===1?478:Math.round(414+i*128/(n-1)),y:i%2===0?585:578,diameter,angle:i%3
   }));
 }
 function sprite(name,x,baseline,w,h,q){
   return `<image data-tableware-sprite="${name}" x="${fmt(x-w/2)}" y="${fmt(baseline-h)}" width="${w}" height="${h}" href="art/tableware/${name}-${q}.webp" preserveAspectRatio="none"/>`;
 }
 function appleBowl(n){
   const q=tier();
   return `<g data-tableware="apples" data-tier="${q}" pointer-events="none">
    <ellipse cx="478" cy="624" rx="79" ry="6" fill="#261e18" opacity=".49"/>
    <ellipse cx="478" cy="595" rx="86" ry="13" fill="#383d32" stroke="#897c64" stroke-width="1.7"/>
    <ellipse cx="478" cy="596" rx="77" ry="9" fill="#35302a"/>
    ${appleLayout(n).map(({x,y,diameter:d,angle},i)=>`<g data-count-item="apple">
      <ellipse cx="${x+.7}" cy="${y+d/2-1}" rx="${d*.4}" ry="4" fill="#29221b" opacity=".68"/>
      ${q==="low"?`<path d="M${x} ${y-d*.4}c${-d*.66} ${-d*.37} ${-d*.71} ${d*.69} 0 ${d*.86}c${d*.66} ${-d*.11} ${d*.67} ${-d*1.13} 0 ${-d*.86}Z" fill="${["#a34d36","#8f4737","#a06542"][angle]}"/><path d="M${x} ${y-d*.4}q1-5 4-6" stroke="#604831" stroke-width="1.5" fill="none"/>`:sprite("apple-"+"abc"[angle],x,y+d/2,d,q==="high"?d:d-1,q)}
    </g>`).join("")}
    <path d="M392 596q85 20 172 0q-15 32-86 32q-68 0-86-32Z" fill="${q==="low"?"#655548":"url(#fruit-glaze)"}" stroke="#493c32" stroke-width="1.2"/>
    <path d="M395 597q83 19 165 0" stroke="#a3967a" stroke-width="1.7" fill="none" opacity=".77"/>
    ${q==="high"?'<path d="M410 609q42 16 109 8m7-2 15-4m-83 10 23 .4" fill="none" stroke="#997f61" stroke-width="1.2" opacity=".46"/>':""}
    ${q!=="low"?'<defs><linearGradient id="fruit-glaze" x2=".3" y2="1"><stop stop-color="#85765f"/><stop offset=".43" stop-color="#695747"/><stop offset="1" stop-color="#40352d"/></linearGradient></defs>':""}
   </g>`;
 }
 function breadBoard(n){
   const q=tier(), hw=n===1?35:n===2?27:21;
   return `<g data-tableware="bread-board" data-tier="${q}" pointer-events="none">
    <ellipse cx="330" cy="435" rx="75" ry="8" fill="#251d16" opacity=".56"/>
    <path d="M262 422q67-10 136 0v11q-68 15-136 1Z" fill="#604d39" stroke="#352a20" stroke-width="1.3"/>
    <path d="M264 422q66-7 133 0-7 10-66 11-53 0-67-11Z" fill="#8b7050"/>
    ${q!=="low"?'<path d="M278 427q48-6 104-4m-78 7q32-2 58-2" stroke="#ad8a62" opacity=".67" fill="none"/><defs><linearGradient id="loaf-crust" x2="5%" y2="100%"><stop stop-color="#d4a772"/><stop offset=".28" stop-color="#b7874e"/><stop offset=".65" stop-color="#9b5d33"/><stop offset="1" stop-color="#6c3921"/></linearGradient></defs>':""}
    ${Array.from({length:n},(_,i)=>{
      const x=330+(i-(n-1)/2)*(hw*2+6), y=423-(i===1?1:0);
      const d=`M${x-hw} ${y}q2-${hw*.22} ${hw*.42}-${hw*.35}q${hw*.63}-${hw*.29} ${hw*1.01}-${hw*.04}q${hw*.45} ${hw*.1} ${hw*.57} ${hw*.39}q-4 8-${hw} 9q-${hw-3} 0-${hw}-9Z`;
      return `<g data-count-item="loaf"><ellipse cx="${x}" cy="${y+7}" rx="${hw*.95}" ry="3" fill="#372a20" opacity=".62"/>
       <path d="${d}" fill="${q==="low"?"#b98d54":"url(#loaf-crust)"}" stroke="#5e3623" stroke-width="1"/>
       ${[-.41,0,.43].map(k=>`<path d="M${x+k*hw-3} ${y-7}q2-4 5-5" stroke="#e2be8d" stroke-width="${q==="low"?1:1.65}" fill="none" opacity=".79"/>`).join("")}
       ${q==="high"?Array.from({length:9},(_,j)=>`<circle cx="${x+(j-4)*hw*.16}" cy="${y-3-(j*37%5)}" r="${j%3? .55:.8}" fill="#ecd4af" opacity=".45"/>`).join(""):""}</g>`;
    }).join("")}
   </g>`;
 }
 function roastDish(){
   const q=tier(),high=q==="high";
   return `<g data-tableware="roast-dish" pointer-events="none">
    <ellipse cx="500" cy="616" rx="47" ry="10" fill="#251b15" opacity=".54"/>
    <ellipse cx="500" cy="611" rx="48" ry="11.4" fill="#bfac8d"/>
    <ellipse cx="500" cy="609" rx="44" ry="9" fill="#e0cdb0"/>
    <ellipse cx="501" cy="610" rx="33" ry="6" fill="#655139" opacity=".74"/>
    ${q==="low"?"":`<defs><linearGradient id="roasted-skin" x1="10%" y1="0%" x2="97%" y2="88%"><stop stop-color="#d39b57"/><stop offset=".3" stop-color="#b17741"/><stop offset=".58" stop-color="#9f5e34"/><stop offset="1" stop-color="#5d3526"/></linearGradient></defs>`}
    <path d="M475 606q-8-9 4-16 8-7 23-5 20-5 31 11 5 10-5 14-27 8-53-4Z" fill="${q==="low"?"#995f3a":"url(#roasted-skin)"}" stroke="#633a25" stroke-width="1.1"/>
    <path d="M475 601q-8-1-12-7l-2-3m2 3-4 1" stroke="#cbbca0" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${q==="low"?"":'<path d="M482 595q9-7 21-5m-8 14q5-7 26-8m-7 10 9-4" stroke="#db9b5a" fill="none" opacity=".67" stroke-width="1.65"/>'}
    ${high?`<path d="M485 599l4-3m1 9 3-2m9-8 5-.6m6 10 7-2m3-5 5 1M491 611l12-.6m8 1 7-.4" fill="none" stroke="#5c3222" opacity=".6"/><path d="M491 582q4-7 1-12m17 12q4-7 0-13" stroke="#d8dbdc" fill="none" opacity=".27" stroke-width="1.1"/>`:""}
   </g>`;
 }
 function vegetableBowl(){
   const q=tier();
   return `<g data-tableware="vegetable-bowl" pointer-events="none">
    <ellipse cx="591" cy="626" rx="24" ry="5" fill="#241b14" opacity=".48"/>
    <ellipse cx="591" cy="615" rx="23" ry="8" fill="#606951" stroke="#9a9676" stroke-width="1.2"/>
    <path d="M574 616q-4-7 2-10 5-6 9 2 5 0 7 5-4 8-18 3Z" fill="#637e47"/>
    <path d="M594 617q-5-6-1-9 3-4 9-3 6 1 8 6 6 8-4 9Z" fill="#556b37"/>
    <path d="M585 611c4-5 9-4 10 1 3 3 0 7-5 8-4 .2-7-5-5-9Zm15 4q1-4 7-3 5 1 4 4-2 4-6 3-4 0-5-4Z" fill="#b97340"/>
    <path d="M568 615q22 11 46 0-3 13-23 15-21-2-23-15Z" fill="#4b5542" stroke="#34392c" stroke-width="1.15"/>
    <path d="M570 615q18 8 43 0" fill="none" stroke="#a09971" opacity=".72" stroke-width="1.3"/>
    ${q==="high"?'<path d="M579 609l3 4m9-1 1 3m12-5-2 3m-19 11 6 2m4 0 9-2" fill="none" stroke="#a3a678" opacity=".58" stroke-width="1.2"/>':""}
   </g>`;
 }
 function milkBottle(x,y,w){
   const q=tier(),m=w/2;
   return `<g data-count-item="milk" transform="translate(${x} ${y})">
    <ellipse cx="${m}" cy="46" rx="${m+1}" ry="2.5" fill="#181c1c" opacity=".54"/>
    <path d="M2 44V13Q2 8 ${m-5} 5V-7h10V5Q${w-2} 8 ${w-2} 13V44Q${w-2} 47 ${w-5} 47H5Q2 47 2 44Z" fill="${q==="low"?"#d3d2ba":"#ced9c8"}" stroke="#677d72" stroke-width="1.15"/>
    <path d="M4 16h${w-8}v25q-${m-4} 3-${w-8} 0Z" fill="#ede3c6" opacity=".85"/>
    <path d="M4 17q${m-4} 2 ${w-8} 0" stroke="#b6ac91" fill="none" stroke-width="1"/>
    <rect x="${m-6}" y="-9" width="12" height="6" rx="1.6" fill="#ac8f5f" stroke="#645339" stroke-width=".7"/>
    ${q!=="low"?`<path d="M5 9v33m${w-10}-27v25" stroke="#f0eee0" fill="none" opacity=".66" stroke-width="1.15"/>`:""}
    ${q==="high"?`<path d="M7 31q${m-7} 2 ${w-14} 0m-${w-14} 3h${Math.max(2,w-14)}" stroke="#979d86" fill="none" opacity=".58" stroke-width=".8"/>`:""}
   </g>`;
 }
 function cakeUnderGlass(withCandles){
   const q=tier();
   return `<g data-tableware="cake-under-glass" data-tier="${q}" pointer-events="none">
    <ellipse cx="640" cy="613" rx="55" ry="11.5" fill="#32251a" opacity=".66"/>
    <ellipse cx="640" cy="610" rx="54" ry="10" fill="#a68a60"/>
    <ellipse cx="640" cy="608" rx="50" ry="8.4" fill="#c2aa83"/>
    <path d="M615 588q25-9 50 0v16q-25 9-50 0Z" fill="#a37450" stroke="#684a38" stroke-width="1.15"/>
    <ellipse cx="640" cy="587.5" rx="26" ry="6.4" fill="#e0ccb0"/>
    <path d="M616 588q3 8 7 2 4-4 8 3 4 3 7 0 4-7 8-3 5 5 9 0 5-2 9 0" fill="#dfc3a4" stroke="#c5a682" stroke-width="1.4"/>
    ${q!=="low"?'<path d="M616 599q22 6 49 0m-44 5q13 4 25 3" stroke="#dfb883" fill="none" stroke-width="1.1" opacity=".71"/>':""}
    ${withCandles?Array.from({length:17},(_,i)=>`<path data-cake-candle="" d="M${615+i*3.2} 580v-6" stroke="#a5503c" stroke-width="1.6"/>`).join(""):""}
    <path d="M598 608q4-43 42-44 39 1 42 44-42 10-84 0Z" fill="#9cacaf" fill-opacity=".17" stroke="#a6bbbd" stroke-opacity=".57" stroke-width="1.8"/>
    <path d="M607 586q8-13 21-17m38 7q9 8 12 21" fill="none" stroke="#e4eeed" stroke-width="${q==="low"?1:2.1}" opacity=".51"/>
    ${q==="high"?'<path d="M612 582q8-8 14-11m-18 39q16 3 24 2" fill="none" stroke="#edf2e8" stroke-width="1.2" opacity=".66"/>':""}
    <path d="M636 564q-2-8 4-8t4 8Z" fill="#729291" stroke="#b2c2bb" stroke-width="1"/>
    <path d="M673 608h35l-4 2h-31Z" fill="#8f9691" stroke="#565a50" stroke-width=".9"/>
   </g>`;
 }
 function stewSurface(){
   const q=tier();
   return `<g data-stew-surface="" pointer-events="none">
     <ellipse cx="330" cy="88" rx="58" ry="9" fill="#683e2a"/>
     <path d="M276 89q42-9 110-1m-92 3q40-3 79 0" fill="none" stroke="#b38555" stroke-width="1.15" opacity=".66"/>
     <path d="M293 86h11l3 4-11 2Zm32-2 12 1-1 4-11 1Zm30 2 10-1 4 3-13 2Z" fill="#ba8249"/>
     <path d="M314 89q3-5 8-4 2 5-7 6Zm35 2q5-4 10-1-3 3-9 4Z" fill="#676644"/>
     ${q==="high"?'<path d="M282 89l9-1m16-2 6 1m26-1 7-1m11 7 4-1m11-1 5-.7" stroke="#dcc094" fill="none" stroke-width=".9" opacity=".5"/>':""}
   </g>`;
 }
 function plate(x,i){
   const q=tier();
   return `<g data-tableware="dinner-plate" pointer-events="none" transform="translate(${x} 635.5) rotate(${[-1.6,1.2,-.6,2][i]})">
    <ellipse cy="2.9" rx="34" ry="10" fill="#211813" opacity=".55"/>
    <ellipse cy="1.8" rx="33" ry="10.2" fill="#a99c7f"/>
    <ellipse rx="33" ry="10.4" fill="#d8ceb2"/>
    <ellipse cy="-.7" rx="24" ry="6.9" fill="#e3d9be"/>
    ${q==="low"?"":`<ellipse rx="28.9" ry="8.5" fill="none" stroke="#606b6a" stroke-width=".82" opacity=".74"/>
     <path d="M-22 -3Q0-9 23-3M-18 3Q0 7 19 3" stroke="#afa184" stroke-width=".8" opacity=".62" fill="none"/>
     ${q==="high"?`<path d="M-29 2l5 .9-2.9 1.9m46-10-1.1 1.3 4 1.2m-26 8 4 .25" fill="none" stroke="#6f634f" stroke-width=".85"/><path d="M-21 3q6 4 17 4m-21-11 5-1" fill="none" stroke="#f6e6c4" stroke-width=".75" opacity=".74"/>`:""}`}
   </g>`;
 }
 function pastryBasket(){
   const q=tier();
   return `<g data-tableware="pastry-basket" pointer-events="none">
    <ellipse cx="713" cy="618" rx="29" ry="5" fill="#2a2018" opacity=".55"/>
    <ellipse cx="714" cy="612" rx="28" ry="7.6" fill="#53432f" stroke="#8e7353" stroke-width="1.1"/>
    ${[700,718,735].map((x,i)=>q==="low"?`<ellipse cx="${x}" cy="${608-(i%2)*3}" rx="8" ry="5" fill="#c09051"/>`:sprite("roll-"+"ab"[i%2],x,615-(i%2)*4,18,10,q)).join("")}
    <path d="M686 614q27 7 56 0l-6 7q-23 7-45-1Z" fill="#705439"/>
    ${q==="low"?"":'<path d="M691 616l6 4m3-2 6 4m3-3 6 4m3-4 6 3m3-4 5 2m1-4 5 2" stroke="#9f7850" stroke-width="1" opacity=".69"/>'}
   </g>`;
 }
 return {appleLayout,appleBowl,plate,pastryBasket,breadBoard,roastDish,vegetableBowl,milkBottle,cakeUnderGlass,stewSurface};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TablewareArt;
