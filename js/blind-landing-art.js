"use strict";
const BlindLandingArt=(m)=>{
const positions={left:185,right:845};
function arch(s,seed,side){
  const x=positions[side];
  if(x===undefined)return "";
  const e=m.tells(s,seed,side);
  const intact=e===null||e.localShadow;
  const pull=e===null||e.draft;
  const ribbon=pull?"M226 158C198 184 176 198 151 201":"M226 158V229";
  const fate=e===null?"before":intact?"open":"void";
  const alt=e===null?"The jamb is still braced by its timber.":intact?
    "The timber throws a long edge across the sill. The ribbon pulls into the opening.":
    "No jamb shadow reaches the sill. The ribbon hangs straight.";
  return '<g data-blind-arch="'+side+'" data-blind-fate="'+fate+'" role="img" aria-label="'+alt+'" transform="translate('+x+' 202)">'+
      '<title>'+alt+'</title><path d="M0 269V86a132 86 0 0 1 264 0v183Z" fill="#201d23" stroke="#675957" stroke-width="9"/>'+
      '<path d="M15 263h235l45 51-330-1Z" fill="#57483d" stroke="#342b2d" stroke-width="7"/>'+
      (intact?'<path data-contact-shadow d="M253 264l-13 36-154 7 105-42Z" fill="#2f2930"/>':'')+
      '<path d="M216 143h22v18h-22Z" fill="#7e6d61" stroke="#3a3335" stroke-width="4"/>'+
      '<path data-ribbon="'+(pull?"drawn":"still")+'" d="'+ribbon+'" fill="none" stroke="#ceb28c" stroke-width="6"/>'+
      '<path d="M9 256l5-133M257 255l-9-101" stroke="#8a7567" stroke-width="4" opacity=".56"/></g>';
}
function marks(seed,pose,showAnchor=true){
  const d=m.footprint(seed,pose);
  if(!d)return "";
  const pos=[213,482,751];
  return '<g role="img" aria-label="Physical pin alignment"><title>Physical pin alignment</title>'+
      '<path d="M181 552h664v54H181Z" fill="#514441" stroke="#332b30" stroke-width="6"/>'+
      (showAnchor?'<path data-fixed-pin="'+pos[d.anchor]+'" d="M'+pos[d.anchor]+' 554l18-19 20 19" fill="none" stroke="#ad9275" stroke-width="8"/>':"")+
      '<path data-plate-pin="'+pos[d.carried]+'" d="M'+pos[d.carried]+' 597l18-19 20 19" fill="none" stroke="#d8ba87" stroke-width="8"/>'+
      (d.overlap&&showAnchor?'<path d="M'+(pos[d.anchor]+19)+' 552v26" stroke="#c4a472" stroke-width="3"/>':'')+
      '</g>';
}
return {arch,marks};
};
if(typeof module!=="undefined")module.exports=BlindLandingArt(require("../src/engine/BlindLanding"));
