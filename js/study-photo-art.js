/* Original miniature photographs and identical drawn stamps on paper and clasp. */
"use strict";
const StudyPhotoArt=(()=>{
 const p=(d,f,s="none",sw=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const r=(x,y,w,h,c,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
 const e=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
 const glyphs=Object.freeze({
   sun:p("M12 4v2m0 12v2M4 12h2m12 0h2M6.3 6.3l1.4 1.4m8.6 8.6 1.4 1.4m-11.4 0 1.4-1.4m8.6-8.6 1.4-1.4","none","currentColor",1.5)+e(12,12,4.1,4.1,"currentColor"),
   moon:p("M14.3 2.9a8.9 8.9 0 1 0 6.4 13.4 7.6 7.6 0 0 1-6.4-13.4Z","currentColor"),
   star:p("M12 2.9 14.45 9l6.4.48-4.9 4.2 1.5 6.24L12 16.55 6.55 19.9l1.5-6.24-4.9-4.2L9.55 9Z","currentColor")
 });
 const glyph=name=>glyphs[name]||"";
 const stamp=name=>`<svg class="study-stamp" viewBox="0 0 24 24" data-study-stamp="${name}" aria-hidden="true" focusable="false">${glyph(name)}</svg>`;
 const chevron=up=>`<svg class="study-chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${p(up?"M4 10l4-4 4 4":"M4 6l4 4 4-4","none","currentColor",1.55)}</svg>`;
 function photo(id){
   let art="";
   if(id==="photoA"){
     art=r(0,0,90,68,"#6e5a49")+
      p("M0 57h90v11H0Z","#554c43")+p("M0 57h90m-66 0-8 11m38-11 9 11","none","#3d3936",1.35)+
      r(12,17,54,48,"#81634e","#42382e",2)+p("M9 17h60v6H9Z","#b18c60","#584938",1.1)+
      p("M21 61V43q0-15 17-17t17 17v18Z","#282c2d","#493d32",2)+
      p("M24 57q16-5 29 0v4H24Z","#5f4839")+
      p("M36 58q-5-4-1-10 1 5 4 3l2-10q7 9 4 17Z","#bc8756")+
      p("M31 61q4-6 7-2 4-4 12 2Z","#dc9e65")+
      p("M25 48h28m-25-7v18m8-21v21m8-21v21m7-17v21","none","#504844",1.55)+
      p("M14 30h7m-6 8h7m-8 7h6m39-15h7m-9 9h9m-8 8h9M17 54h4m35 1h7","none","#584a3b",.9);
   }else if(id==="photoB"){
     art=r(0,0,90,68,"#72675b")+r(10,7,52,43,"#9ea3a0","#453e36",2)+
       p("M11 40q9-8 16-5 1-8 15-5 12-2 18 3v16H11Z","#556565")+
       p("M13 40 23 31l6 8m15 4 5-10 7 6","none","#77837d",1)+
       p("M10 28h52M35 8v40","none","#484740",2)+
       p("M8 9h8l-1 41H8Zm50 0h7v42h-8Z","#817265","#50483e",1)+
       p("M9 49h54l14 10H3Z","#896e58","#473d35",1.2)+
       p("M13 47q22 1 34-1l15 8-46 2-11-4Z","#9e8170","#624e3f",1.2)+
       p("M15 50l37 1-9 3m-34 6h64v8H9Z","#5b584c","#3e3a35",1.15)+
       p("M18 62h42","none","#9a826d",1);
   }else{
     art=r(0,0,90,68,"#69635a")+p("M0 65l13-19L67 18v7L24 61H0Z","#4a4642")+
       p("M5 63 13 61V54h10v-8h10v-8h10v-8h10v-8h10v-8h12v49Z","#51554f","#3b3835",1.35)+
       Array.from({length:6},(_,i)=>p(`M${13+i*10} ${54-i*8}h12m-9 1 2-.8`,"none",i%2?"#aaa293":"#c3b39a",1.25)).join("")+
       p("M7 41l55-35m-46 31v17m12-24v14m12-22v14m12-22v14m9-21v14","none","#3e3936",1.75)+
       p("M0 63h90v5H0Z","#635a55")+p("M14 65h55","none","#928778",.8);
   }
   // Grain is drawn deterministically; clue clocks and stamps are separate.
   return art+Array.from({length:19},(_,i)=>{
     const x=3+(i*53)%82,y=2+(i*43)%64;
     return p(`M${x} ${y}l${2+(i%4)} -.3`,"none",i%3?"#3334344c":"#d2c8a04c",.53);
   }).join("");
 }
 const covers=Object.freeze({
   photoA:[52.95,30.86,9.2],
   photoB:[83.61,22.48,7.9],
   photoC:[71.33,16.41,7.8]
 });
 const lowPos=Object.freeze({photoA:[42,16,9],photoB:[83,24,8.6],photoC:[80,20,8.6]});
 const C=(x,y,r,f,s="#474237",w=.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const T=(x,y,ink,size,label)=>`<text x="${x}" y="${y}" fill="${ink}" font-size="${size}" text-anchor="middle" font-family="Georgia,serif">${label}</text>`;
 const modulo=(n,d)=>((n%d)+d)%d;
 function dial(x,y,r,total,{label,trim="#61523d",paper="#b2a184",ink="#41382d",detail=true}={}){
   const minute=modulo(total,60),h=modulo(total,720)/2;
   const turn=(a)=>` transform="rotate(${a})"`;
   const needle=(klass,a,len,w)=>`<path data-study-hand="${klass}" d="M0 ${r*.12}V${-(len*r)}" fill="none" stroke="${ink}" stroke-width="${r*w}" stroke-linecap="round"${turn(a)}/>`;
   return `<g transform="translate(${x} ${y})" data-study-face="${label||""}">`+
     C(0,0,r,trim,"#3a3228",r*.045)+C(0,0,r*.867,paper,"#79684b",r*.053)+
     Array.from({length:60},(_,i)=>{
       const major=i%5===0,L=r*(major?.719:.764),edge=r*.805;
       if(!detail&&!major&&i%2)return "";
       return `<path d="M0 -${edge}V-${L}" stroke="${ink}" opacity="${major?".93":".8"}" stroke-width="${r*(major?.042:.023)}"${turn(i*6)}/>`;
     }).join("")+
     T(0,-r*.51,ink,r*.205,"12")+T(r*.575,r*.078,ink,r*.184,"3")+
     T(0,r*.631,ink,r*.18,"6")+T(-r*.58,r*.078,ink,r*.186,"9")+
     needle("hour",h,.47,.073)+needle("minute",minute*6,.705,.054)+C(0,0,r*.08,ink,"#b9985c",r*.026)+"</g>";
 }
 function print(id,minute,symbol,q,mark){
   const textured=q!=="low",[x,y,rr]=(textured?covers:lowPos)[id];
   const texture=textured?`<image href="art/study-prints/print-${id.at(-1).toLowerCase()}-${q}.webp" x="4" y="3" width="100" height="106" preserveAspectRatio="none"/>`:
     `<g transform="translate(4 3) scale(1.11111 1.55882)">${photo(id)}</g>`;
   const handheld=textured?"":p(`M${x-rr-1} ${y+rr+2}h${(rr+1)*2}v3h-${(rr+1)*2}Z`, "#665342","#433a30",1);
   return `<svg viewBox="0 0 108 122" aria-hidden="true" focusable="false" data-study-framed="${id}">`+
     r(0,0,108,122,"#b8a689","#74644f",1.35)+texture+
     `<g transform="translate(4 3)">${handheld+dial(x,y,rr,480+minute,{label:mark,trim:textured?"#675339":"#534432",paper:"#aa9875"})}</g>`+
     p("M4 109h100v-106H4Z","none","#837459",.53)+
     T(10,117,"#63543f",3.7,mark)+
     `<g transform="translate(91 110) scale(.39)" style="color:#594d3a" data-study-stamp="${symbol}">${glyph(symbol)}</g>`+
     p("M1 13l3-9m102 4-2 6M3 116l7 3m93-5-3 7","none","#d2c4a9",.68)+"</svg>";
 }
 const comparisonReading=correction=>({office:480,sample:480-correction});
 function comparison(letter,correction){
   // These faces were checked at the same instant. They never show the
   // actual subject time printed in any of the three photographs.
   const {office:center,sample}=comparisonReading(correction);
   return `<svg data-study-comparison viewBox="0 0 120 43" aria-hidden="true" focusable="false">`+
     p("M1 4 38 1l41 2 40-1v39l-49-1-29 2-40-1Z","#a79b7d","#74654e",.5)+
     dial(25,18,14.9,center,{label:"office",paper:"#bfb291"})+
     dial(95,18,14.9,sample,{label:letter,paper:"#b3a586"})+
     p("M44 18h32m-29 0 2-2m22 2-2 2","none","#6b5840",.6)+
     T(60,14,"#5c4f3c",3.8,"SAME MOMENT")+T(25,37.5,"#4e4435",4,"OFFICE")+T(95,37.5,"#4e4435",4,letter)+"</svg>";
 }
 function contactStrip(ids){
   const edge=r(0,0,330,76,"#221f1c","#4c4035",2)+r(7,5,316,66,"#35302b","#51483b",1);
   const holes=Array.from({length:23},(_,i)=>r(14+i*13.5,7,5,3,"#756b57")+r(14+i*13.5,66,5,3,"#756b57")).join("");
   const frames=ids.map((id,i)=>`<g data-study-strip-frame="${id}" transform="translate(${20+i*100} 15) scale(.94 .68)">${photo(id)}</g>`).join("");
   return edge+holes+frames+p("M12 72h307","none","#7b694c",1);
 }
 function markedPrint(id,symbol){
   return `<svg viewBox="0 0 110 94" aria-hidden="true" data-study-framed="${id}">`+
     r(1,1,108,92,"#ac9b7f","#624f3b",1.3)+`<g transform="translate(10 7)">${photo(id)}</g>`+
     `<g transform="translate(83 73) scale(.74)" style="color:#3c2e24" data-study-stamp="${symbol}">${glyph(symbol)}</g>`+
     p("M11 79h26m-26 4h14","none","#746149",.7)+"</svg>";
 }
 return {glyph,stamp,chevron,photo,print,comparison,comparisonReading,contactStrip,markedPrint};
})();
