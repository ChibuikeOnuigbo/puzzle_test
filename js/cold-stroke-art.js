"use strict";
// Standalone study of shape and motion for the Night Works desk exhibit.
// Progress fractions here drive pixel coordinates, never a real machine.
const ColdStrokeArt=(()=>{
const p=(d,fill,stroke="none",width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const circ=(x,y,r,fill,stroke="none",w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const fades=`<defs>
 <linearGradient id="ce-brass"><stop stop-color="#392c25"/><stop offset=".19" stop-color="#9c7f5d"/><stop offset=".44" stop-color="#ab8b64"/><stop offset=".71" stop-color="#4c382c"/><stop offset="1" stop-color="#2d2524"/></linearGradient>
 <linearGradient id="ce-glass"><stop stop-color="#1e2c2c"/><stop offset=".27" stop-color="#5d7b76"/><stop offset=".43" stop-color="#487270"/><stop offset=".73" stop-color="#2f4648"/><stop offset="1" stop-color="#202828"/></linearGradient>
 <linearGradient id="ce-iron" x2="10%" y2="100%"><stop stop-color="#666762"/><stop offset=".57" stop-color="#494b49"/><stop offset="1" stop-color="#2e3032"/></linearGradient>
 <linearGradient id="ce-board" x2="2%" y2="100%"><stop stop-color="#71544a"/><stop offset=".46" stop-color="#4d3b34"/><stop offset="1" stop-color="#2b2627"/></linearGradient></defs>`;
function clipTools(prefix,level){
 const pattern=new Array(level==="low"?0:level==="medium"?14:37).fill(null).map((_,i)=>{
  const x=103+(i*73)%439,y=285+(i*19)%23;
  return p(`M${x} ${y}q12 ${i%4-2} ${8+i%16} -.3`,"none",i%3?"#aa8270":"#2e2528",.65);
 }).join("");
 return `<g data-engine-board="${prefix}">${p("M102 273h438l58 61H44Z","url(#ce-board)","#252220",5)}
 ${p("M44 333h554v17H44Z","#4e3933","#282326",4)}
 ${p("M56 339h529m-477-56h428","none","#795c4d",2)}
 <g opacity=".69">${pattern}</g></g>`;
}
function cylinder(x,{cold,cycle}){
 return `<g transform="translate(${x} 244)" data-engine-cylinder="${cold?"cold":"warm"}">
 ${p("M-41-91h82v81l-10 16h-61L-41-7Z","url(#ce-brass)","#211e20",4)}
 ${p("M-36-83h72m-73 4h74m-69 67h63m-59 7h52","none","#b89467",1.5)}
 ${p("M-31-75H31v50H-31Z",cold?"#7c9390":"#45392e","#473b37",4)}
 ${p(`M-25 ${-52+cycle*15}H25v11h-50Z`,cold?"#5f736f":"#a38763","#342c2b",2)}
 ${p(`M-6 ${-95+cycle*10}V-142h12v${47+cycle*10}Z`,"url(#ce-brass)","#2e2726",1.5)}
 ${cold?p("M-26-69l15 11m2-8 18 14m-25 8 11 7m12-12 15 9","none","#c6d6c7",1):p("M-23-63h47m-48 4h47","none","#b38a62",1)}</g>`;
}
function chamber(x,{active,right}){
 return `<g transform="translate(${x} 274)" data-engine-vessel="${active?"condensing":"dry"}">
 ${p("M-56 0l-5-15 12-11h93l14 11L52 0Z","url(#ce-iron)","#2b2525",3)}
 ${p("M-43-27l-3-34 7-9v-18q34-10 79 0v18l6 9-4 34Z","url(#ce-glass)","#342e2b",3)}
 ${p("M-32-80l-3 41m6-45 5 35m32-31v27","none","#88a29b",1.8)}
 ${p("M-40-90h82v13h-82Z","url(#ce-brass)","#362c2a",3)}
 ${active?[[-19,-51],[-10,-66],[10,-47],[22,-56],[13,-36],[-27,-37]].map(([x,y],i)=>circ(x+(right?1:-1),y,1.9+(i%3)*.3,"#adc4b6")).join(""):""}
 </g>`;
}
function art({cycle=0,mode="separate",returnSide=0,real=0,latched=true,level="medium",inset=false}={}){
 const t=Number.isFinite(cycle)?Math.min(1,Math.max(0,cycle)):0;
 const cold=mode==="jacket",valid=!cold&&returnSide===real;
 const beam=(latched?t:-.11)*9;
 const hoseY=returnSide===0?204:220;
 return `${inset?'<g data-engine-demo="true">':'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 372" width="640" height="372" data-engine-demo="true">'}
 ${fades}${inset?"":'<rect width="640" height="372" fill="#302c2e"/>'}${clipTools("desktop",level)}
 ${p("M245 268v-119l32-26 32 26v119Z","url(#ce-iron)","#252325",6)}
 ${p("M142 139h315v16H142Z","url(#ce-iron)","#292728",5)}
 ${p(`M276 148Q308 129 333 ${167+beam}H417v27`,"none","#785e49",6)}
 ${returnSide===null?"":p(`M413 246q99 0 101-${274-hoseY}l0-3`,"none","#29262a",11)+p(`M413 246q99 0 101-${274-hoseY}l0-3`,"none",valid?"#899c87":"#8a6e62",5)}
 ${[0,1].map(i=>circ(514,204+i*16,6,real===i?"#3b524d":"#332827","#b59774",2)).join("")}
 ${cylinder(184,{cold,cycle:t})}${chamber(428,{active:mode==="separate",right:real===1})}
 ${circ(276,145,12,"url(#ce-brass)","#352c2b",3)}
 <g data-cs-rocker style="transform-origin:276px 145px">${p(`M148 ${126-beam}L276 144l130 ${-20+beam} 4 13-134 16-131 ${-9-beam}Z`,"url(#ce-iron)","#2a272a",3)}
 ${circ(276,146,6,"#b58e68","#3a302b",1.2)}</g>
 ${p("M219 233h92m-81-8v-56","none","#313032",4)}
 ${p("M87 282h64l16 27H72Z","url(#ce-brass)","#322826",3)}
 ${p("M111 263l30 4-6 9-15-2-4 18h-8Z","#d3a77c","#4e392e",2)}
 ${inset?"</g>":"</svg>"}`;
}
return {art};
})();
