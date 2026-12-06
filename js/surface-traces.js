/* Floor dressing for the service route. This never participates in locks or the Pardon Meter. */
"use strict";
const SurfaceTraces=(()=>{
 const layouts=Object.freeze({
   reelbooth:{x:169,y:617,w:196,h:64,a:-4,tone:"#766d61",lines:[
     "The glass broke on this side of the screen.","The dust is settled. That smear isn’t."]},
   reelbay:{x:988,y:633,w:218,h:70,a:3,tone:"#867367",lines:[
     "Someone swept this under the wall, then went back for the paper.","The stain goes under the grit. It was here first."]},
   dryingservice:{x:779,y:636,w:204,h:64,a:-7,tone:"#72766c",lines:[
     "A dry strip in all this water. Something was standing here.","The plaster came down after the floor was washed."]},
   rainarchive:{x:309,y:626,w:244,h:77,a:4,tone:"#777261",lines:[
     "It smelled of wet paper before I opened the door.","The top sheet is soaked. The stain reaches the dry one underneath."]},
 });
 const fallback=(color)=>`<path d="M13 50l16-18 59-4 22 25-8 14-92-9Z" fill="#372b24"/>
   <path d="M19 48l32-21 34 3 14 23-41 5Z" fill="${color}"/>
   <path d="M53 44l15-18 28 7 9 16-10 12-35-8-9 5-19-5Z" fill="#552522" opacity=".85"/>
   <path d="M14 42l11-9 9 2 8 11-13 9-13-2Zm84 13 18-10 10 11-7 5Z" fill="#75695d"/>
   <path d="M17 59l72-20 13 6L38 66Z" fill="#4d392c"/><path d="M88 46l14-5 7 9Z" fill="#465854"/>`;
 const ns="http://www.w3.org/2000/svg";
 function mount(svg,room,registerHotspot){
   const l=layouts[room];if(!l||!svg)return;
   const mid=svg.querySelector("#layer-mid"),hot=svg.querySelector("#hotspots");
   if(!mid||!hot)return;
   const {x,y,w,h,a,tone,lines}=l,q=Settings.get("quality");
   const node=document.createElementNS(ns,"g");
   node.id="v-surface-trace";node.setAttribute("data-surface-trace",room);node.setAttribute("pointer-events","none");
   node.setAttribute("transform",`translate(${x} ${y}) rotate(${a} ${w/2} ${h/2})`);
   node.innerHTML=`<ellipse cx="${w*.47}" cy="${h*.77}" rx="${w*.43}" ry="${h*.16}" fill="#100e10" opacity=".28"/><g data-surface-lift>`+
    (q==="low"?`<g transform="scale(${w/133} ${h/71})">${fallback(tone)}</g>`:
    `<image href="art/surface-traces/recovery-${q==="high"?"high":"medium"}.webp" width="${w}" height="${h}" preserveAspectRatio="none" opacity=".84"/>`)+"</g>";
   mid.append(node);
   // Keep away from authored interactions even when they appear later in the story.
   const own={x,y:y-3,w,h:h+5};
   const clash=[...hot.querySelectorAll(".hotspot")].some(el=>{
     const b=el.getBBox();
     return b.width>0&&b.height>0&&own.x<b.x+b.width&&b.x<own.x+own.w&&own.y<b.y+b.height&&b.y<own.y+own.h;
   });
   if(clash)return;
   hot.insertAdjacentHTML("beforeend",registerHotspot("surface-trace",own.x,own.y,own.w,own.h,"Look closer at the stained debris",node.id));
 }
 function inspect(room){
   const l=layouts[room];if(!l||Investigation.trapped())return;
   Dialogue.say(Dialogue.pick("surface-trace-"+room,l.lines));
   AudioM.woodCatch();
   if(!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
     const debris=document.querySelector("#v-surface-trace [data-surface-lift]");
     if(debris){
       debris.getAnimations().forEach(a=>a.cancel());
       debris.animate([{translate:"0 0"},{translate:"0 -2px",offset:.27},{translate:"0 0"}],{duration:240,easing:"ease-out"});
     }
   }
 }
 return {mount,inspect};
})();
