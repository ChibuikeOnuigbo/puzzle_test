/* Mounted sockets, physical guide and filing proof; form values remain the save boundary. */
"use strict";
const OfficePatchBench=(()=>{
 const specs=[
  {k:"feed",v:"survey",x:49,y:48,w:161,h:73,title:"Connect the original survey tray"},
  {k:"feed",v:"training",x:49,y:135,w:161,h:73,title:"Connect the training tray"},
  {k:"guide",v:"open",x:258,y:48,w:145,h:73,title:"Slide the guide clear of the address"},
  {k:"guide",v:"mask",x:258,y:135,w:145,h:73,title:"Slide the guide over the address"},
  {k:"out",v:"hold",x:447,y:48,w:163,h:73,title:"Seat the lead in Hold"},
  {k:"out",v:"file",x:447,y:135,w:163,h:73,title:"Seat the lead in File"}
 ];
 const P=(d,f,s="none",w=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
 const R=(x,y,w,h,f,s="none",v=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
 const E=(x,y,a,b,f,s="none",v=1,m="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
 const text=(x,y,a,n=15,ink="#cfc1a0")=>`<text x="${x}" y="${y}" fill="${ink}" font-size="${n}" text-anchor="middle" font-family="Georgia,serif" letter-spacing=".45">${a}</text>`;
 const bolt=(x,y)=>E(x,y,3.5,3.2,"#413b2e","#876e4b",1)+P(`M${x-1.8} ${y+1.1}l3.6-2.2`,"none","#ad9772",.8);
 const steel="url(#office-patch-steel)",wood="url(#office-patch-wood)";
 function hatch(f,y,live){
   return R(63,y-25,146,50,steel,"#292722",3)+R(73,y-17,94,35,live?"#4d5448":"#383c34","#7b715a",1.05)+
     R(78,y-13,84,21,"#252b26","#4e5140",1)+text(120,y+3,f)+
     E(189,y,10,10,live?"#383333":"#252720","#a08762",2)+
     E(189,y,5.7,5.7,live?"#af9570":"#141817")+
     bolt(70,y-19)+bolt(201,y-19)+bolt(70,y+19)+bolt(201,y+19);
 }
 function lever(y,engaged,n){
   return R(269,y-25,122,50,steel,"#292722",3)+
     R(279,y-15,104,18,"#302f27","#726848",1)+
     P(`M284 ${y-6}h94`,"none","#9a8261",1.2)+
     R(engaged?318:281,y-17,61,21,engaged?"#a48c62":"#665946","#352c23",2)+
     text(330,y+16,n,13)+bolt(277,y-19)+bolt(383,y-19);
 }
 function grip(y,live,label){
   return R(453,y-25,145,50,steel,"#292722",3)+
     E(476,y,12,12,"#282923","#ab9068",2)+
     E(476,y,6,6,live?"#b79972":"#171e19")+R(500,y-15,86,29,"#3e4336","#70664f",1.05)+text(542,y+4,label)+
     bolt(459,y-19)+bolt(593,y+19);
 }
 function scene(s,quality){
    const sourceY=s.feed==="training"?172:85, outY=s.out==="file"?172:85;
    const desc=!s.preview?"Filing proof tray is empty.":s.out==="hold"?"Waiting in Hold":s.guide==="mask"?"Register copy · address blank":"Register copy · House 17";
    const live=s.preview?"#8d9a6d":"#8d7352";
    const paper=R(97,223,480,63,"#372d24","#322823",3)+R(111,231,449,47,steel,"#a18c65",1.25)+
      (!s.preview?P("M120 271h422m-418-36h413","none","#756a54",1.2)+text(330,258,"PROOF TRAY",11,"#9b8b6c"):
        s.out==="hold"?text(332,257,"WAITING IN HOLD",13,"#c6b188"):
        R(138,234,389,37,"#bfa77a","#77694d",1.5)+P("M260 234v37","none","#78694d",1.4)+
        text(199,246,"ADDRESS",11,"#594934")+text(199,264,s.guide==="mask"?"—":"17",14,"#4f402e")+
        text(384,248,"VACANT · OFFICE COPY",12,"#4e4533")+
        [0,1,2,3].map(i=>R(345+22*i,256,11,6,"#687454","#4d5744",.6)).join("")+
        (s.feed==="training"?P("M484 246l6 4-1 9-10 4-3-8Z","#836451","#694a3e",.88):""));
    return `<svg viewBox="0 0 660 302" role="img" aria-label="${desc}" data-physical-report="">
      <defs>
       <linearGradient id="office-patch-wood" x2="35%" y2="100%"><stop stop-color="#846549"/><stop offset="1" stop-color="#4c3b2e"/></linearGradient>
       <linearGradient id="office-patch-steel" x2="35%" y2="100%"><stop stop-color="#656653"/><stop offset="1" stop-color="#424439"/></linearGradient>
       ${quality==="low"?"":`<pattern id="office-patch-grain" width="317" height="219" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${quality}.webp" width="317" height="219" preserveAspectRatio="none"/></pattern>`}
      </defs>
      ${P("M20 30h620l13 192-20 70H26L7 222Z",wood,"#30261f",4)}
      ${quality==="low"?"":P("M20 30h620l13 192-20 70H26L7 222Z","url(#office-patch-grain)","none",1,'opacity=".56" style="mix-blend-mode:soft-light"')}
      ${P("M24 38h613l9 169H15Z","none","#c29c6b",1.8)}
      ${[31,623].map(x=>bolt(x,44)+bolt(x,205)+bolt(x,281)).join("")}
      ${P("M209 85q25 4 32 40t29 3m120 0q20-5 31-34t34-9","none","#524031",3.2)}
      ${P(`M189 ${sourceY+8}C214 ${sourceY+9} 211 147 249 129L410 129Q433 129 447 ${outY+10}L476 ${outY+6}`,"none","#251e1a",12)}
      ${P(`M189 ${sourceY+8}C214 ${sourceY+9} 211 147 249 129L410 129Q433 129 447 ${outY+10}L476 ${outY+6}`,"none",live,5.4)}
      ${hatch("SURVEY",85,s.feed==="survey")+hatch("TRAINING",172,s.feed==="training")}
      ${lever(85,s.guide==="open","CLEAR")+lever(172,s.guide==="mask","MASK")}
      ${grip(85,s.out==="hold","HOLD")+grip(172,s.out==="file","FILE")}
      ${E(189,sourceY,5.3,5.3,live,"#c1a476",.7)+E(476,outY,5.3,5.3,live,"#c1a476",.7)}
      ${paper}
     </svg>`;
 }
 function mount(art,form,quality){
   const controls=specs.map(v=>`<button class="office-patch-choice" type="button" data-report-patch="${v.v}" aria-label="${v.title}"
     style="--px:${100*v.x/660}%;--py:${100*v.y/302}%;--pw:${100*v.w/660}%;--ph:${100*v.h/302}%"></button>`).join("");
   art.innerHTML=`<div class="office-patch-board"><div data-report-board-image></div>${controls}</div>`;
   const img=art.querySelector("[data-report-board-image]"),buttons=[...art.querySelectorAll("[data-report-patch]")];
   for(const [i,btn]of buttons.entries())btn.addEventListener("click",()=>{
     const v=specs[i],el=form.elements.namedItem(v.k);el.value=v.v;el.dispatchEvent(new Event("input",{bubbles:true}));
   });
   return s=>{
     img.innerHTML=scene(s,quality);
     for(const [i,btn]of buttons.entries())btn.setAttribute("aria-pressed",String(s[specs[i].k]===specs[i].v));
   };
 }
 return {scene,mount};
})();
