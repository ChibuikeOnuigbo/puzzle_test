/* Live glass and a frozen contact disagree about which rail held weight. */
"use strict";
const WitnessHandoff=(()=>{
  const home="wqrecord", crossing="whjunction", shop="whshop", west="whwest", east="wheast", refuge="whcover";
  const tracks=[west,east];
  const graph=Object.freeze({
    [home]:Object.freeze([crossing]),[crossing]:Object.freeze([home,shop,west,east,refuge]),
    [shop]:Object.freeze([crossing]),[west]:Object.freeze([crossing]),[east]:Object.freeze([crossing]),[refuge]:Object.freeze([crossing])
  });
  const flip=profile=>profile.slice().reverse().map(v=>v===1?3:v===3?1:v);
  // Opposite-facing rail contacts invert the order and the sloping scratches.
  function edition(seed){
    const k=Math.abs(Math.trunc(Number(seed)||0))%32;
    const patterns=[[1,2,1],[1,1,2],[2,1,1],[2,3,2],[3,1,3],[1,3,3],[3,3,2],[2,1,2]];
    const mark=patterns[Math.floor(k/4)], code=flip(mark), live=(k>>1)&1, safe=tracks[k&1];
    // A tempting older imprint is the unturned profile; it never matches the real one.
    const depth=(Math.floor(k/4)+live)%3;
    return {mark,code,live,safe,depth,imprints: safe===west?[code,mark]:[mark,code]};
  }
  const fresh=()=>({paper:false,jaw:false,joined:false,calibrated:false,vane:0,read:0,
    railMask:0,flipped:false,source:null,selected:null,stop:null,alarm:0,sent:null,filed:false});
  function restore(obj,seed){
    const s=fresh(),e=edition(seed);
    if(!obj||typeof obj!=="object")return s;
    s.paper=obj.paper===true;s.jaw=obj.jaw===true;s.joined=s.paper&&s.jaw&&obj.joined===true;
    s.vane=obj.vane===1?1:0;s.calibrated=obj.calibrated===true;
    const mask=n=>Number.isInteger(n)?Math.max(0,Math.min(3,n)):0;
    s.read=s.calibrated?mask(obj.read):0;
    s.railMask=mask(obj.railMask);
    s.source=s.joined&&s.read===3&&[0,1].includes(obj.source)?obj.source:null;
    s.flipped=s.source!==null&&obj.flipped===true;
    s.selected=tracks.includes(obj.selected)?obj.selected:null;
    s.stop=[0,1,2].includes(obj.stop)?obj.stop:null;
    s.alarm=mask(obj.alarm);
    s.sent=s.flipped&&s.source===1-e.live&&s.railMask===3&&s.stop===e.depth&&obj.sent===e.safe?e.safe:null;
    s.filed=s.sent!==null&&obj.filed===true;
    return s;
  }
  const linked=(a,b)=>!!graph[a]?.includes(b);
  function act(s,room,id,seed){
    const e=edition(seed);
    if(room===shop){
      if(id==="paper"&&!s.paper){s.paper=true;return "taken";}
      if(id==="join"&&s.paper&&s.jaw&&!s.joined){s.joined=true;return "joined";}
      if(id==="flip"&&s.source!==null&&!s.sent){s.flipped=!s.flipped;return "turned";}
    }
    if(room===refuge){
      if(id==="jaw"&&!s.jaw){s.jaw=true;return "taken";}
      if(id==="hide"&&s.alarm){s.alarm=0;return "hidden";}
    }
    if(tracks.includes(room)){
      if(id==="sill"){s.railMask|=1<<tracks.indexOf(room);return "read";}
      if(id==="file"&&s.sent===room&&!s.filed){s.filed=true;return "filed";}
    }
    if(room!==crossing)return "ignored";
    if(id==="test"){
      s.vane=1-s.vane;s.calibrated=true;
      return "tested";
    }
    if(id==="pane0"||id==="pane1"){
      if(s.calibrated)s.read|=id==="pane0"?1:2;
      return "viewed";
    }
    if((id==="print0"||id==="print1")&&s.joined&&!s.sent){
      if(s.read!==3)return "unready";
      const next=Number(id.at(-1));
      if(s.source===next)return "ignored";
      s.source=next;s.flipped=false;return "printed";
    }
    if(id==="send"){
      if(s.sent)return "ignored";
      if(s.alarm===3)return "jammed";
      if(s.source===null||s.railMask!==3||!s.selected||s.stop===null)return "unready";
      if(s.source===1-e.live&&s.flipped&&s.selected===e.safe&&s.stop===e.depth){s.sent=s.selected;s.alarm=0;return "sent";}
      s.alarm++;return s.alarm===3?"jammed":"wrong";
    }
    if(id.startsWith("shoe-")&&!s.sent&&["0","1","2"].includes(id.slice(5))){
      s.stop=Number(id.slice(5));return "selected";
    }
    if(id.startsWith("fork-")&&!s.sent&&tracks.includes(id.slice(5))){
      s.selected=id.slice(5);return "selected";
    }
    return "ignored";
  }
  return {home,crossing,shop,west,east,refuge,tracks,graph,flip,edition,fresh,restore,linked,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WitnessHandoff;
