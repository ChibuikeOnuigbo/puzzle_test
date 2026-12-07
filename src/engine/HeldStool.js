"use strict";
// Model one real weight-bearing prop; neither the copy nor an untested stool
// counts as a foothold. Looking away is an action, not a clock or animation.
const HeldStool=(()=>{
  const home="refugeloft",bay="stoolbay",landing="stoollanding",key="held-stool";
  const owns=r=>r===bay||r===landing;
  const valid=n=>n===0||n===1;
  const real=seed=>(Number(seed)>>>0)%2;
  function restore(raw){
    const stool=valid(raw?.stool)?raw.stool:null;
    const hook=stool!==null&&raw?.hook===true;
    const stood=raw?.stood===true;
    const helped=stood&&raw?.helped===true;
    return {stool,hook,held:hook&&raw?.held===true,away:raw?.away===true,stood,helped};
  }
  function foothold(s,seed){return !s.away&&s.held&&s.hook&&s.stool===real(seed);}
  function links(a,b,{available,s}){
    if(a===bay&&b===home)return true;
    if(a===landing&&b===bay)return true; // never strand an occupant, even on an old/incomplete save
    if(a===home&&b===bay)return available;
    return a===bay&&b===landing&&s.stood===true;
  }
  function act(raw,action,n,seed){
    const s=restore(raw);
    if(action==="turn"||action==="leave"){
      const lookingAway=action==="leave"||!s.away;
      s.away=action!=="leave"&&lookingAway;
      if(lookingAway&&!s.stood){
        s.held=s.hook&&s.stool===real(seed);
        if(!s.held){s.stool=null;s.hook=false;}
      }
      return {s,result:action==="leave"?"left":s.away?"away":"front"};
    }
    if(s.away)return {s,result:""};
    if(action==="help"&&s.stood){
      s.helped=true;return {s,result:"helped"};
    }
    if(action==="cross"){
      if(s.stood)return {s,result:"crossed"};
      if(!foothold(s,seed))return {s,result:s.hook?"untested":"unstable"};
      s.stood=true;return {s,result:"crossed"};
    }
    if(s.stood)return {s,result:""};
    if(action==="move"&&valid(n)&&!s.hook){
      s.stool=s.stool===n?null:n;s.held=false;
      return {s,result:"moved"};
    }
    if(action==="clip"&&s.stool!==null){
      s.hook=!s.hook;s.held=false;
      return {s,result:s.hook?"clipped":"loose"};
    }
    return {s,result:action==="clip"?"empty":""};
  }
  return {home,bay,landing,key,owns,real,restore,links,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HeldStool;
