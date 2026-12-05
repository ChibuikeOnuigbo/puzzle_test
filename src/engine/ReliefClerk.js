/* House 17: two people move separately; checking a sightline never moves either. */
"use strict";
const ReliefClerk=(()=>{
  const plan=Object.freeze({
    linenroom:["reliefentry"], reliefentry:["linenroom","reliefstock","reliefrub","reliefwalk"],
    reliefstock:["reliefentry"], reliefrub:["reliefentry"], reliefwalk:["reliefentry","reliefshelter","reliefexit"],
    reliefshelter:["reliefwalk"], reliefexit:["reliefwalk","linenroom"]
  });
  const phaseCount=4;
  const fresh=()=>({cloth:false,clips:false,rub:false,assembled:false,mount:-1,patrol:0,clerk:0,alarm:0,covered:false,seen:false,letter:false,rescued:false});
  function restore(blob){
    const s=fresh();if(!blob||typeof blob!=="object"||Array.isArray(blob))return s;
    for(const k of ["cloth","clips","rub","covered","seen","letter"])s[k]=blob[k]===true;
    s.assembled=blob.assembled===true&&s.clips&&s.cloth;
    const integer=(key,min,max,d)=>Number.isInteger(blob[key])&&blob[key]>=min&&blob[key]<=max?blob[key]:d;
    s.mount=s.assembled?integer("mount",0,2,-1):-1;
    s.patrol=integer("patrol",0,phaseCount-1,0);
    s.clerk=s.assembled&&s.rub?integer("clerk",0,2,0):0;
    s.alarm=integer("alarm",0,3,0);
    s.rescued=s.clerk===2&&blob.rescued===true;
    return s;
  }
  function edition(seed){
    const v=String(seed??"").split("").reduce((n,c)=>((n*31)^c.charCodeAt(0))>>>0,1969);
    const mixed=(Math.imul(v^(v>>>15),0x45d9f3b)^Math.imul(v^(v>>>7),0x119de1f3))>>>0;
    const n=mixed%96,first=n%3,alternate=Math.floor(n/3)%2;
    return {bays:[first,(first+1+alternate)%3],starts:[Math.floor(n/6)%4,Math.floor(n/24)]};
  }
  const reverse=rail=>2-rail;
  const beside=rail=>rail===2?1:rail+1;
  function current(s,seed){
    const i=Math.min(s.clerk,1),e=edition(seed),bay=e.bays[i],phase=(s.patrol+e.starts[i])%phaseCount;
    // The inspector stops at the outside, the central glass, then the
    // opposite wall. A double-wide pass cannot be hidden by one curtain.
    const other=beside(bay),far=3-bay-other;
    const seen=[1<<bay,(1<<bay)|(1<<other),1<<other,1<<far][phase];
    return {i,bay,other,phase,seen,mark:reverse(bay)};
  }
  function maySignal(s,seed){
    if(!s.rub||!s.assembled||s.mount<0||s.clerk>=2||s.alarm>=3)return false;
    const w=current(s,seed);
    return w.bay===s.mount&&!(w.seen&(1<<w.other));
  }
  function linked(a,b,s){
    if(!plan[a]?.includes(b))return false;
    return b!=="reliefexit"||s.clerk===2;
  }
  function act(s,room,action,seed,hasLetter=false){
    if(room==="reliefentry"&&(action==="meet"||action==="letter")){
      if(action==="letter"&&!hasLetter)return "blocked";
      s.seen=true;if(action==="letter")s.letter=true;
      return action==="letter"?"remembered":"introduced";
    }
    if(room==="reliefstock"&&["cloth","clips"].includes(action)&&!s[action]){
      s[action]=true;return "taken";
    }
    if(room==="reliefrub"&&action==="rub"){s.rub=true;return "read";}
    if(room==="reliefshelter"&&action==="hide"&&s.alarm>0){
      s.alarm=0;s.covered=true;return "passed";
    }
    if(room==="reliefexit"&&action==="file"&&s.clerk===2&&!s.rescued){
      s.rescued=true;return "rescued";
    }
    if(room!=="reliefwalk"||s.clerk>=2)return "blocked";
    if(action==="assemble"){
      if(s.assembled||!s.cloth||!s.clips)return "unready";
      s.assembled=true;return "assembled";
    }
    if(action==="observe"){
      s.patrol=(s.patrol+1)%phaseCount;return "observed";
    }
    if(/^mount-[012]$/.test(action)&&s.assembled){
      s.mount=+action.slice(-1);return "mounted";
    }
    if(action!=="signal")return "blocked";
    if(s.alarm>=3)return "halted";
    if(!s.assembled||!s.rub||s.mount<0)return "unready";
    if(!maySignal(s,seed)){
      s.alarm++;s.covered=false;s.patrol=(s.patrol+1)%phaseCount;return "spotted";
    }
    s.clerk++;s.covered=false;s.patrol=(s.patrol+1)%phaseCount;
    return s.clerk===2?"across":"crossed";
  }
  return {plan,fresh,restore,edition,reverse,beside,current,maySignal,linked,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ReliefClerk;
