/* Real place settings, not a duplicate row of choice buttons. */
"use strict";
const QuietSettingArt=(()=>{
 const meals=["Apples","Bread","Stew"],mealX=[130,332,530],sets=[73,201,329,457,585];
 const h=392,w=660;
 const R=(x,y,a,b,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const E=(x,y,a,b,f,s="none",sw=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const P=(d,f,s="none",sw=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const txt=(x,y,s,sz=12)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-size="${sz}" fill="#3a2f20">${s}</text>`;
 const food=(kind,x,y,size)=>`<g data-quiet-food="${kind}" transform="translate(${x} ${y}) scale(${size})">
   ${kind==="Apples"?'<g transform="translate(-478 -596)">'+TablewareArt.appleBowl(3):
   kind==="Bread"?'<g transform="translate(-330 -422)">'+TablewareArt.breadBoard(2):
   '<g transform="translate(-330 -88)">'+TablewareArt.stewSurface()+
   '<path d="M273 88q57 14 114 0-7 20-57 24-50-2-57-24Z" fill="#604e3d" stroke="#372a21" stroke-width="2"/>'}</g></g>`;
 function draw({art,dish,place,quality,landed}){
   const wood=quality==="low"?"":`<pattern id="quiet-grain" width="510" height="255" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${quality}.webp" width="510" height="255" preserveAspectRatio="none"/></pattern>`;
   art.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs>
    <linearGradient id="quiet-wood" x2="12%" y2="100%"><stop stop-color="#746047"/><stop offset=".68" stop-color="#584533"/><stop offset="1" stop-color="#3c3026"/></linearGradient>
    <linearGradient id="quiet-tin" x2="65%" y2="100%"><stop stop-color="#9a9b83"/><stop offset=".52" stop-color="#565e55"/><stop offset="1" stop-color="#333c38"/></linearGradient>
    <radialGradient id="quiet-ware"><stop stop-color="#d6c7ac"/><stop offset=".64" stop-color="#b6a98c"/><stop offset=".82" stop-color="#c6b99e"/><stop offset="1" stop-color="#897c65"/></radialGradient>
    ${wood}</defs>
    ${R(3,5,654,369,"#3b2e24","#221b16",4)+R(11,12,638,345,"url(#quiet-wood)","#a4815e",2)}
    ${wood?`<g opacity=".44" style="mix-blend-mode:soft-light">${R(11,12,638,345,"url(#quiet-grain)")}</g>`:""}
    ${P("M17 27h628m-631 117h629m-622 173h613","none","#2e231c",2.4,.77)}
    ${P("M50 185h560l-9 102H44z","#5c3c33","#402e23",2)+P("M57 191h547m-556 90h550","none","#a07c5f",1.5,.76)}
    ${meals.map((m,i)=>{
      const x=mealX[i],take=dish===m;
      return E(x,111,70,13,"#31291f")+E(x,105,60,14,take?"#574938":"#88745b","#33271e",1.3)
       +(take?P(`M${x-28} 106q19-8 52 0`,"none","#a28461",1,.65):food(m,x,102,.72));
    }).join("")}
    ${sets.map((x,i)=>{
      const p=i+1,tin=p===5;
      return `<g data-quiet-place="${p}" data-quiet-metal="${tin}" transform="translate(${x} 237)">
        ${E(0,9,49,30,"#302720")+E(0,0,43,32,tin?"url(#quiet-tin)":"url(#quiet-ware)",tin?"#9a9f8b":"#9b8e75",2)+
          E(0,0,31,22,"none",tin?"#a4a38a":"#786b5a",1.35)+
          (tin?P("M-36 10q36 28 72 0m-66-22q26-20 58 0","none","#c0b89b",1.1,.66):P("M-31-6q10-16 25-12","none","#dfcfaf",1.6,.84))+
          P("M-54-19v37m-4-36v10m8-10v10m97-10v38","none","#9f987c",2.5)+
          R(-13,43,26,19,"#ac9979","#624b36",1)+txt(0,57,p,12)}
      </g>`;
    }).join("")}
    ${landed?`<g class="quiet-drop">${food(dish,sets[place-1],231,.49)}</g>`:place?food(dish,sets[place-1],231,.49):""}
    ${!place&&dish?food(dish,333,160,.44):""}
    ${R(499,333,119,43,"#9c8563","#4e3e2b",3)+R(509,339,99,30,"#b8a17a","#79654b",1.7)+txt(558,359,"FILE",15)}
    </svg>`;
 }
 function setup({art,controls,respond,finish}){
   art.hidden=true;controls.classList.add("quiet-table-controls");
   controls.innerHTML=`<div class="quiet-table" role="group" aria-label="Serve the sideboard dishes at the five settings"><div data-quiet-art></div>
      ${meals.map((d,i)=>`<button type="button" data-meal="${d}" style="--x:${mealX[i]/w*100}%;--y:27%" aria-label="Pick up ${d.toLowerCase()}" aria-pressed="false"></button>`).join("")}
      ${sets.map((x,i)=>`<button type="button" data-setting="${i+1}" style="--x:${x/w*100}%;--y:61%" aria-label="Place ${i+1}: ${i===4?"tin":"porcelain"}" aria-pressed="false"></button>`).join("")}
      <button type="button" data-log-service style="--x:84.55%;--y:90.2%" aria-label="File this serving"></button>
    </div>`;
   const board=controls.querySelector(".quiet-table"),drawn=board.querySelector("[data-quiet-art]"),quality=Settings.get("quality");
   let dish="",place=0;
   function view(landed=false){
      draw({art:drawn,dish,place,quality,landed});
      for(const b of board.querySelectorAll("[data-meal]"))b.setAttribute("aria-pressed",String(b.dataset.meal===dish));
      for(const b of board.querySelectorAll("[data-setting]"))b.setAttribute("aria-pressed",String(Number(b.dataset.setting)===place));
   }
   for(const b of board.querySelectorAll("[data-meal]"))b.addEventListener("click",()=>{
     dish=b.dataset.meal;place=0;AudioM.pickup();view();
   });
   for(const b of board.querySelectorAll("[data-setting]"))b.addEventListener("click",()=>{
      if(!dish)return respond("Pick up a dish from the sideboard.",true);
      place=Number(b.dataset.setting);
      if(place===5)AudioM.woodCatch();else AudioM.glassImpact();
      respond(place===5?"A dull tap in the tin.":"The porcelain rings.");view(true);
   });
   board.querySelector("[data-log-service]").addEventListener("click",()=>{
     if(dish!=="Stew"||place!==5)return respond("Match the serving slip to the dish and the quiet stand.",true);
     finish();
   });
   view();
 }
 return {setup};
})();
