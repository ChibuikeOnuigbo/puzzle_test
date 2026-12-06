/* Two sliding steel probes share the same cutaway and contact height.
 * Picture-space positions below are also the mounted input centers. */
"use strict";
const ArchiveClearanceArt=(M=>{
 const w=660,h=366,ground=183,base=cm=>ground-cm*2.11;
 const stops=[197,351,508],ink="#291f19";
 const P=(d,f,s="none",sw=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" opacity="${o}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const R=(x,y,w,h,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const E=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const label=(x,y,txt,fill="#dfc79f",size=13)=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="middle" font-family="monospace" font-size="${size}">${txt}</text>`;
 function draw(art,s,q){
   const timber=q==="low"?"":`<pattern id="clear-wood" width="400" height="235" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="400" height="235" preserveAspectRatio="none"/></pattern>`;
   art.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs>
    <linearGradient id="clear-bed" y2="100%"><stop stop-color="#aa8460"/><stop offset=".65" stop-color="#674c37"/><stop offset="1" stop-color="#483327"/></linearGradient>
    <linearGradient id="clear-brass" y2="100%"><stop stop-color="#9d8960"/><stop offset=".5" stop-color="#746344"/><stop offset="1" stop-color="#a38e62"/></linearGradient>
    <linearGradient id="clear-dark" y2="110%"><stop stop-color="#3d332b"/><stop offset="1" stop-color="#25211b"/></linearGradient>
    <pattern id="clear-felt" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#626248"/><path d="M0 5L5 0" stroke="#94916a" stroke-width=".7"/></pattern>${timber}
    </defs>
    ${R(2,6,656,349,"url(#clear-dark)",ink,4)+R(13,14,634,333,"#625341","#80664b",2)}
    ${timber?`<g opacity=".37" style="mix-blend-mode:soft-light">${R(13,14,634,333,"url(#clear-wood)")}</g>`:""}
    ${R(56,46,548,150,"#504638",ink,3)+R(72,83,518,100,"#35372e","#2b261c",2)}
    ${P(`M78 ${base(54)-16}L581 ${base(50)-16}v16L78 ${base(54)}Z`,"url(#clear-bed)",ink,2.7)
      +P(`M80 ${base(54)-4}L580 ${base(50)-4}`,"none","#a78862",1.7)
      +R(70,65,15,123,"url(#clear-bed)",ink,2)+R(577,64,17,124,"url(#clear-bed)",ink,2)
      +P(`M463 ${base(50)-1}h100v${base(38)-base(50)+1}H463Z`,"#735641",ink,2.5)}
    ${P(`M467 ${base(38)-3}h93`,"none","#ae8c59",1.2)}
    ${P(`M65 ${ground}h537m-534 13h531`,"none","#978b72",1.6,.76)}
    ${stops.map((a,i)=>P(`M${a} ${ground+5}v8m-14 8h28`,"none",i===2?"#bca582":"#88806e",1.7)).join("")}
    ${[0,1].map(i=>{
      const x=stops[s.at[i]]+(i?24:-24),top=base(M.top(s,i)),dark=i?"#5e6754":"#887451";
      const felt=s.felt&&i===1,sides=i?"#838975":"#bda47a";
      return `<g data-clear-slide="${i}" data-clear-at="${s.at[i]}" data-clear-contact="${M.ready(s,i)}">
        ${E(x,182,26,7,"#25251e")+R(x-24,173,49,16,dark,ink,2)+
          R(x-10,top,20,ground-top,dark,ink,1.9)+P(`M${x+7} ${top+3}v${Math.max(0,ground-top-7)}`,"none",sides,1.1,.8)
          +R(x-14,top-1,28,5,dark,ink,1.1)}
        ${felt?R(x-15,top-1,30,base(s.height[i])-top,"url(#clear-felt)",ink,.85):""}
        ${label(x,172,s.height[i],sides,12)}
      </g>`;
    }).join("")}
    ${s.jammed?P(`M${stops[s.jammed.at]+(s.jammed.i?24:-24)-15} ${base(M.floor[s.jammed.at])}h30`,"none","#c1784d",2.1,.72):""}
    ${P("M30 209h604v122H30z","url(#clear-bed)",ink,2)+P("M33 212h598m-595 115h592","none","#a48461",1.4,.74)}
    ${[117,328].map((x,i)=>R(x-55,230,111,18,"#3b3227",ink,2)+R(x-24,289,48,20,"url(#clear-brass)",ink,1)+label(x,303,i===0?"GAUGE":"SLED",ink,9)).join("")}
    ${s.felt?R(432,281,47,41,"#504532",ink,1.4):R(432,281,47,41,"url(#clear-felt)",ink,1.4)}
    ${label(455,306,s.felt?"":"5 cm","#cfc6a3",11)}
    ${R(551,280,75,42,"url(#clear-brass)",ink,2)+label(588,306,"STAMP",ink,11)}
   </svg>`;
 }
 function setup({art,controls,respond,finish}){
   const s=M.fresh(),q=Settings.get("quality"),track=controls;
   art.hidden=true;track.classList.add("clearance-controls");
   track.innerHTML=`<div class="clearance-plate" role="group" aria-label="Archive gauging bench"><div data-clearance-art></div>
    <input type="range" name="rail" min="24" max="54" value="26" aria-label="Bare gauge height">
    <input type="range" name="equipment" min="24" max="54" value="26" aria-label="Equipment height">
    <button type="button" data-slide-gauge="0" aria-label="Push bare gauge along the track"></button>
    <button type="button" data-slide-gauge="1" aria-label="Push equipment sled along the track"></button>
    <button type="button" data-fit-spacer aria-label="Fit the felt spacer" aria-pressed="false"></button>
    <button type="button" data-check-clearance aria-label="Stamp the clearance record"></button>
    </div>`;
   const picture=track.querySelector("[data-clearance-art]"),spacer=track.querySelector("[data-fit-spacer]");
   const move=[...track.querySelectorAll("[data-slide-gauge]")];
   const tell={caught:"The gauge caught on the wood.",loose:"It passed, but didn’t touch the brace.",
     contact:"The top just touches the brace.",bare:"Find the lowest contact with the bare gauge.",
     "no-felt":"Fit the felt spacer to the sled.",equipment:"The felt should just touch the brace."};
   function view(result){
     draw(picture,s,q);
     spacer.setAttribute("aria-pressed",String(s.felt));
     spacer.setAttribute("aria-label",s.felt?"Remove the felt spacer":"Fit the felt spacer");
     for(const [i,b] of move.entries())b.setAttribute("aria-label",s.at[i]===2?
       i===0?"Pull the bare gauge back":"Pull the equipment sled back":
       i===0?"Push bare gauge along the track":"Push equipment sled along the track");
     if(tell[result])respond(tell[result],["caught","bare","no-felt","equipment"].includes(result));
   }
   for(const [i,el] of [...track.querySelectorAll("input")].entries())el.addEventListener("input",()=>view(M.operate(s,"height",i,+el.value)));
   spacer.addEventListener("click",()=>{AudioM.woodCatch();view(M.operate(s,"felt"));});
   for(const [i,b] of move.entries())b.addEventListener("click",()=>{
     const old=s.at[i],result=M.operate(s,"slide",i);
     AudioM.woodCatch();view(result);
     if(old!==s.at[i]&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
       const piece=picture.querySelector(`[data-clear-slide="${i}"]`);
       piece?.animate?.([{transform:`translateX(${stops[old]-stops[s.at[i]]}px)`},{transform:"translateX(0)"}],{duration:235,easing:"cubic-bezier(.25,.65,.28,1)"});
     }
   });
   track.querySelector("[data-check-clearance]").addEventListener("click",()=>{
     const result=M.operate(s,"stamp");
     if(result==="done")finish();else view(result);
   });
   view();
 }
 return {setup};
})(ArchiveClearance);
