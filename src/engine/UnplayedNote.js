/* Five physical pins, a reversing spindle and one felt catch. */
"use strict";
const UnplayedNote=(()=>{
  const room="unplayednote",home="dryingdrop",size=5,beat=.278;
  const names=["low reed","middle reed","high reed"];
  const mod=x=>((x%size)+size)%size;
  function edition(seed){
    const n=Number(seed)>>>0;
    const shuffle=[[0,1,2],[0,2,1],[1,2,0],[1,0,2],[2,0,1],[2,1,0]][(n>>>3)%6];
    const roll=[0,1,2,0,2].map(k=>shuffle[k]);
    const a={roll,start:(n*7+(n>>>4))%size,back:((n>>>1)^n)%2===0,rest:1+((n>>>2)+n)%3};
    return {...a,score:tune(a,a)};
  }
  const index=(s,t)=>mod(s.start+(s.back?-t:t));
  function tune(s,e){
    return Array.from({length:size},(_,t)=>s.rest===t?-1:e.roll[index(s,t)]);
  }
  function matches(s,e){const row=tune(s,e);return row.every((v,i)=>v===e.score[i]);}
  function restore(raw,e){
    const start=Number.isInteger(raw?.start)&&raw.start>=0&&raw.start<size?raw.start:0,
      rest=Number.isInteger(raw?.rest)&&raw.rest>=0&&raw.rest<size?raw.rest:-1,
      s={start,back:raw?.back===true,rest,open:false,filed:false};
    if(matches(s,e)){s.open=raw?.open===true;s.filed=s.open&&raw?.filed===true;}
    return s;
  }
  const linked=(a,b,available)=>a===room&&b===home||a===home&&b===room&&available===true;
  function session(seed,raw){const e=edition(seed);return {e,state:restore(raw,e),time:0,played:null,index:-1,result:""};}
  function action(t,id,n){
    const s=t.state,choice=Number.isInteger(n)&&n>=0&&n<size;
    if(id==="stop"&&t.played){t.played=null;t.index=-1;t.time=0;t.result="stopped";return "stopped";}
    if(t.played||s.filed)return "";
    if(id==="take"&&s.open){s.filed=true;return "filed";}
    if(s.open)return "";
    if(id==="start"&&choice){s.start=n;return "set";}
    if(id==="end"){s.back=!s.back;return "turned";}
    if(id==="felt"&&choice){s.rest=s.rest===n?-1:n;return "felt";}
    if(id==="crank"){
      t.played=tune(s,t.e);t.time=0;t.index=-1;t.result="";
      return "playing";
    }
    return "";
  }
  function tick(t,seconds){
    const dt=Number.isFinite(seconds)?Math.min(.10,Math.max(0,seconds)):0;
    if(!dt||!t.played)return null;
    t.time+=dt;
    const step=Math.floor(t.time/beat);
    if(step>=size){
      t.result=t.played.every((v,i)=>v===t.e.score[i])?"open":"wrong";
      if(t.result==="open")t.state.open=true;
      t.played=null;t.index=-1;t.time=0;
      return {result:t.result};
    }
    if(t.index!==step){t.index=step;return {beat:step,note:t.played[step]};}
    return null;
  }
  return {room,home,size,names,beat,edition,index,tune,matches,restore,linked,session,action,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UnplayedNote;
