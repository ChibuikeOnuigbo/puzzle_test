/* The live branch is identified by its draft, not its label. */
"use strict";
const ColdHandoff=(()=>{
  const home="cotwash",landing="warmreturn",ward="warmahandoff",key="cold-handoff";
  const symbols=Object.freeze(["fork","ring","ladder"]);
  const own=room=>room===landing||room===ward;
  const linked=(from,to,open)=>open&&((from===home||from===ward)&&to===landing||from===landing&&(to===home||to===ward));
  const slot=x=>Number.isInteger(x)&&x>=0&&x<symbols.length;
  function edition(seed){
    const n=(Math.imul((Number(seed)>>>0)^0x31b1e2bb,0x9e3779b1)>>>0);
    const a=n%3,flip=(n>>>7)&1;
    const symbolsInBay=[a,(a+1+flip)%3,(a+2-flip)%3];
    const ports=[a,(a+1+flip)%3,(a+2-flip)%3].reverse();
    return {symbolsInBay,ports,live:(n>>>13)%3,inside:(n>>>22)&1};
  }
  function restore(raw,e){
    const thawed=raw?.thawed===true;
    return {tested:raw?.tested===true,wrap:thawed?e.ports.indexOf(e.live):slot(raw?.wrap)?raw.wrap:null,
      flap:thawed?e.inside:raw?.flap===0||raw?.flap===1?raw.flap:null,thawed,kept:thawed&&raw?.kept===true};
  }
  function stroke(s,e,action,i){
    if(action==="test"){s.tested=true;return "test";}
    if(action==="letter"){
      if(!s.thawed)return "";
      if(s.kept)return "reread";
      s.kept=true;return "letter";
    }
    if(s.thawed)return "";
    if(action==="wrap"&&slot(i)){s.wrap=s.wrap===i?null:i;return "adjust";}
    if(action==="flap"&&(i===0||i===1)){s.flap=i;return "adjust";}
    if(action!=="pull")return "";
    // The open seam bleeds warmth back into the cold return. An intact
    // jacket alone is not enough if the warming box's damper vents outside.
    if(s.wrap===null||e.ports[s.wrap]!==e.live)return "leak";
    if(s.flap!==e.inside)return "vent";
    s.thawed=true;
    return "thaw";
  }
  return {home,landing,ward,key,symbols,own,linked,edition,restore,stroke};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ColdHandoff;
