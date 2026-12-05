/* Glass film and physical frame finish. Keep overlays attached to the pane or
   moving sash that owns them. These never cover an open aperture. */
"use strict";
const WindowFinish=(()=>{
 const tier=()=>Settings.get("quality")||"high";
 function pane(id,x,y,w,h,{damp=false}={}){
   const q=tier();
   if(q==="low")return "";
   const sheen="pane-sheen-"+id;
   return `<g data-pane-finish="${id}" data-tier="${q}" pointer-events="none" aria-hidden="true">
    <defs><linearGradient id="${sheen}" x2="85%" y2="33%"><stop stop-color="#aac6ce" stop-opacity=".28"/><stop offset=".37" stop-color="#759097" stop-opacity=".06"/><stop offset=".57" stop-color="#bdcbce" stop-opacity=".18"/><stop offset="1" stop-color="#718381" stop-opacity=".015"/></linearGradient></defs>
    <image x="${x}" y="${y}" width="${w}" height="${h}" href="art/window-materials/glass-${q}.webp" preserveAspectRatio="none" opacity="${damp?.86:.65}"/>
    <rect x="${x+.5}" y="${y+.5}" width="${w-1}" height="${h-1}" fill="url(#${sheen})" opacity="${damp?.34:.23}"/>
    <path d="M${x+2} ${y+2}h${w-4}m-${w-4} 0v${h-4}" fill="none" stroke="#b3c7cb" stroke-width="1" opacity=".15"/>
   </g>`;
 }
 function frame(id,x,y,w,h,{cold=false,rim=7,glazing=false}={}){
   const q=tier();
   if(q==="low")return "";
   const v="window-stile-"+id,rail="window-rail-"+id, src="art/window-materials/grain-"+q+".webp";
   const strip=(x,y,w,h,paint)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${paint})"/>`;
   const n=q==="high"?75:48,strength=cold?.43:.62;
   return `<g data-window-finish="${id}" data-tier="${q}" pointer-events="none" aria-hidden="true">
    <defs>
     <pattern id="${v}" patternUnits="userSpaceOnUse" width="${n}" height="${n}"><image href="${src}" width="${n}" height="${n}"/></pattern>
     <pattern id="${rail}" href="#${v}" patternTransform="rotate(90)"/>
    </defs>
    <g opacity="${strength}">${strip(x-rim,y,rim,h,v)}${strip(x+w,y,rim,h,v)}
    ${strip(x-rim,y-rim,w+2*rim,rim,rail)}${strip(x-rim,y+h,w+2*rim,rim,rail)}</g>
    <path d="M${x-1} ${y+h}V${y-1}h${w+2}M${x+1} ${y+h+1}h${w-1}" fill="none" stroke="${cold?"#a2afad":"#ad9277"}" stroke-width="1.2" opacity=".55"/>
    ${glazing&&q==="high"?`<path d="M${x-4} ${y+12}v15m0 16v19m${w+8} ${h*.48}v8m0 6v13" stroke="#b5af96" stroke-width="1.1" opacity=".38" fill="none"/>`:""}
   </g>`;
 }
 return {pane,frame};
})();
