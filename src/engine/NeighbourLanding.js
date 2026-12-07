/* The counterweight and wire only move a resident's shutter, never a player exit. */
"use strict";
const NeighbourLanding=(()=>{
  const home="westbedroom",landing="neighbourlanding",refuge="neighbourrefuge",key="neighbour-landing";
  const owns=id=>id===landing||id===refuge;
  const phases=Object.freeze({rest:"rest",echo:"echo",blocked:"blocked",crossed:"crossed"});
  const socket=seed=>{
    // The same two line diagrams are mirrored between visits.
    const bits=String(seed??"").match(/[0-9]/g)||[];
    return bits.length?Number(bits.at(-1))%2:0;
  };
  const state=raw=>{
    const crossed=raw?.phase===phases.crossed;
    return {
      slider:raw?.slider===0||raw?.slider===1?raw.slider:null,
      latch:crossed||raw?.latch===true,
      phase:crossed?phases.crossed:[phases.echo,phases.blocked].includes(raw?.phase)?raw.phase:phases.rest,
      met:crossed&&raw?.met===true,
    };
  };
  function step(raw,seed,room,action){
    const s=state(raw),crossed=s.phase===phases.crossed;
    if(room===refuge){
      if(action==="latch"&&!crossed)return {...s,latch:!s.latch,phase:phases.rest};
      if(action==="meet"&&crossed)return {...s,met:true};
    }else if(room===landing&&!crossed){
      if(action===0||action===1)return {...s,slider:action,phase:phases.rest};
      if(action==="pull"&&s.slider!==null)return {...s,phase:s.slider!==socket(seed)?phases.echo:
          s.latch?phases.crossed:phases.blocked};
    }
    return s;
  }
  const linked=(from,to,enabled)=>
    !!enabled&&((from===landing&&(to===home||to===refuge))||
                (from===home&&to===landing)||(from===refuge&&to===landing));
  return {home,landing,refuge,key,owns,phases,socket,state,step,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=NeighbourLanding;
