/* Spatial wrapper for the same canonical ServiceChime timer and Pardon. */
"use strict";
const ChimeHall=Chime=>{
  const rooms=Object.freeze({ready:"chimefoyer",escape:"chimehall",landing:"chimelanding",cover:"chimepress",retry:"chimetether",escaped:"linenroom"});
  const source=[0,1,2];
  function create(correct,pardon=100,saved=null,{visibleSills=false}={}){
    const logic=Chime.start(correct,pardon,saved?.timer);
    const inspect=source.map(i=>source.concat(3).includes(saved?.inspect?.[i])?saved.inspect[i]:0);
    let abort=["time","copy"].includes(saved?.failed)?saved.failed:logic.get().status==="retry"?"time":"";
    let phase=abort?"retry":logic.get().status==="retreat"?
      (saved?.cover===true&&logic.closed()?"cover":"landing"):"escape";
    const snapshot=()=>({timer:logic.save(),inspect:inspect.slice(),cover:phase==="cover",failed:abort});
    function act(kind,index){
      if(phase==="escape"&&source.includes(index)){
        if(kind==="sill"||kind==="tap"){
          inspect[index]|=kind==="sill"?1:2;
          return kind;
        }
        if(kind==="cross"){
          if(visibleSills?!(inspect[index]&2):inspect[index]!==3)return "need-tells";
          const next=logic.choose(index,true);
          if(next.status==="retreat"){phase="landing";return "crossed";}
          if(next.status==="retry"){phase="retry";abort="copy";return "failed";}
        }
      }
      if(phase==="landing"){
        if(kind==="latch"&&!logic.closed()){logic.closeLatch();return "latched";}
        if(kind==="walk"&&logic.closed()){phase="cover";return "moved";}
      }
      if(phase==="cover"&&kind==="hide"&&logic.takeCover().status==="escaped"){
        phase="escaped";return "escaped";
      }
      return "blocked";
    }
    function tick(seconds,options={}){
      if(phase==="retry"||phase==="escaped")return "blocked";
      if(logic.time(seconds,options).status==="retry"){
        abort="time";phase="retry";return "failed";
      }
      return "running";
    }
    return {act,tick,snapshot,room:()=>rooms[phase],status:()=>phase,closed:logic.closed,pardon:logic.pardon,tells:logic.tells,
      clock:()=>({remaining:logic.get().remaining,allotted:logic.get().allottedSeconds})};
  }
  return {create,rooms};
};
if(typeof module!=="undefined"&&module.exports)module.exports=ChimeHall(require("./ServiceChime"));
