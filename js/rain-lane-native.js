"use strict";
const RainLaneNative=((R,S,A)=>{
 function open(s,save,reward,leave){
  const q=Settings.get("quality"),steady=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  const record={...s,seconds:0},N=ref=>R.restore(ref,State.get().counts.code);
  let event="",caught=0;
  const messages={heard:"The grate rings. Something turns toward you.",caught:"Back under the awning.",
   turned:"The stream changes sides.",kept:"Etta's slip is dry under the flap."};
  function play(result,onPickup=false){
   if(result==="kept"&&onPickup){reward();return;}
   const key=result==="masked"?"rain":result==="heard"?"grate":result==="caught"?"caught":"stone";
   AudioM.laneStep(key);
  }
  return BellView.open({
   state:()=>record,position:()=>S.spawn(record),actor:()=>S.watcher(record),
   advance(v,dt){
    record.seconds+=dt;
    if(!event)return {};
    const result=event;event="";
    save(N(record));
    play(result);
    return {cue:messages[result]};
   },
   leave(_v,requested,lost){save(N(record));leave(requested?.id==="back",lost);}
  },{
   title:"The Lane Under Rain",portrait:true,fitControls:true,touchStrafe:true,adaptive:true,
   fallback:"You can still follow the rain in room view.",
   space:{fresh:S.spawn,pick:S.pick,move(s,v,input,dt){
    const result=S.move(s,v,input,dt);
    if(result){event=result;if(result==="caught")caught++;}
   }},
   mesh:A.mesh(q,steady),
   trace:window.__QA__?v=>{window.__rainLaneNative={...v,at:record.at,lane:record.lane,alert:record.alert,kept:record.kept,caught,focus:S.pick(record,v)?.id};}:null,
   use(target,v){
    if(S.pick(record,v)?.id!==target.id)return "I can’t reach it from here.";
    if(target.id==="back")return false;
    const result=R.act(record,target.id==="letter"?"take":target.id);
    if(!result)return true;
    save(N(record));play(result,target.id==="letter");
    return messages[result]||true;
   }
  });
 }
 return Object.freeze({open});
})(RainLane,RainLaneSpace,RainLaneNativeArt);
