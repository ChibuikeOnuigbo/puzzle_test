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
 return {glyph,stamp,chevron,photo};
})();
