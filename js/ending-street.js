/* A short, optional look back. No save progression, score, or clock changes. */
"use strict";
const EndingStreet=(()=>{
 const select=(kind,destination)=>kind==="erase"?"empty":destination==="sleeve"?"sealed":"numbered";
 const captions={
   numbered:["The gateposts and the house are still there.","The brass 17 is still fixed to the door."],
   sealed:["The house is still there, but the public return has no number.","The plate is blank. The address is in the sealed evidence."],
   empty:["The gap between 16 and 18 is still there. Nothing stands on it.","The path ends in grass. There is no door or number."],
 };
 const brief=(result,near)=>captions[result][near?1:0];
 function empty(near){
   // Draw the same frontage from the curb. The real boundary posts still
   // bracket the lot. Nothing is painted where the front door would be.
   const trees=Array.from({length:22},(_,i)=>{
     const x=34+i*56+((i*83)%33),top=206+(i*109)%89,h=515-top;
     return `<path d="M${x} 512q${-14+i%4*7} ${-h*.69} ${i%2?-15:13} ${-h}m0 0-17 50m17-50 23 63m-20 26-31-31m28 32 29-41"`+
       ` fill="none" stroke="${i%2?"#233038":"#303d44"}" stroke-width="${i%3===0?5:3}" opacity="${i%3===1?.48:.72}"/>`;
   }).join("");
   const grass=Array.from({length:43},(_,i)=>{
     const x=186+i*21+(i*13%11),y=497+(i*23)%68;
     return `<path d="M${x} ${y}q-2-14-8-19m8 19q4-12 9-16m-9 16-14-9" fill="none" stroke="${i%2?"#4c5e58":"#353f3f"}" stroke-width="1.5" opacity=".8"/>`;
   }).join("");
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${near?"407 370 466 245":"0 55 1280 645"}" data-street-world="empty" aria-hidden="true">
    <defs><linearGradient id="ending-empty-sky" x2="0%" y2="100%"><stop stop-color="#151d29"/><stop offset=".55" stop-color="#515763"/><stop offset="1" stop-color="#716e65"/></linearGradient>
    <linearGradient id="ending-empty-lawn" x2="0%" y2="100%"><stop stop-color="#4e524b"/><stop offset="1" stop-color="#202727"/></linearGradient></defs>
    <rect width="1280" height="720" fill="url(#ending-empty-sky)"/>
    <path d="M0 356q184-50 256-21t241 8q112-33 197 2t259-11q171-13 327 33v149H0Z" fill="#516063" opacity=".42"/>
    <path d="M0 401q130-40 298-20t186-35q149 63 272 17t200-3q179 40 324 25v132H0Z" fill="#35474d"/>
    ${trees}
    <path d="M0 507q218-22 357-16t282-23q166 18 282 16t359 14v224H0Z" fill="url(#ending-empty-lawn)"/>
    <path d="M492 539q67-22 167-14t185 14q-103 11-183 8t-169-8Z" fill="#303936" opacity=".78"/>
    <path d="M600 720l29-73-13-43 18-51 13 4-9 42 15 45 18 76Z" fill="#77746a" opacity=".64"/>
    <path d="M0 655q203-8 371 0t272 4q275-14 637-7v68H0Z" fill="#26282a" opacity=".72"/>
    <path d="M0 659q213-8 387 2t320-1q259-7 573-5" fill="none" stroke="#7d7164" stroke-width="5" opacity=".58"/>
    ${grass}${ReturnDelivery.porchGates(true)}
    </svg>`;
 }
 function kept(result,near){
   const art=Rooms.cameraFrame("porch","second-delivery");
   art.dataset.streetWorld=result;
   art.setAttribute("viewBox",near?"470 225 340 327":"0 45 1280 670");
   art.querySelector('[id$="-v_secondpacket"]')?.remove();
   art.querySelector('[id$="-v_note"]')?.remove();
   const text=art.querySelector('[id$="-v_numplate"] text');
   if(result==="sealed"&&text)text.remove();
   return art;
 }
 function mount(panel,kind,destination){
   if(!panel)return;
   const result=select(kind,destination);
   const art=panel.querySelector("[data-ending-evidence]"),caption=panel.querySelector("figcaption");
   const buttons=Array.from(panel.querySelectorAll("[data-street-view]"));
   let near=false,painted=false;
   const draw=()=>{
     const close=near;
     if(result==="empty"){
       if(!art.firstElementChild)art.innerHTML=empty(close);
       else art.firstElementChild.setAttribute("viewBox",close?"407 370 466 245":"0 55 1280 645");
     }else{
       if(!art.firstElementChild)art.append(kept(result,close));
       else art.firstElementChild.setAttribute("viewBox",close?"470 225 340 327":"0 45 1280 670");
     }
     buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(close===(i===1))));
     caption.textContent=brief(result,close);
     painted=true;
   };
   panel.addEventListener("toggle",()=>{if(panel.open&&!painted)draw();});
   buttons.forEach((b,i)=>b.addEventListener("click",()=>{near=i===1;draw();}));
   if(panel.open)draw();
 }
 const html=`<details class="ending-lookback"><summary>Look back at the street</summary>
   <figure><div data-ending-evidence></div><figcaption aria-live="polite"></figcaption></figure>
   <div class="ending-lookback-views" aria-label="Lookout position">
    <button class="btn small" type="button" data-street-view="curb" aria-pressed="true">From the curb</button>
    <button class="btn small" type="button" data-street-view="close" aria-pressed="false">Look closer</button>
   </div></details>`;
 return {html,mount};
})();
