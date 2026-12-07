/* A three-cylinder tracing press. Chases the actual ink channel at each seam. */
"use strict";
const SurveyUnderprint=(()=>{
  const room="surveyunderprint",home="falsemeridian",key="survey-underprint";
  const grooves=Object.freeze([[2,0,1],[1,0,2],[1,2,0]].map(Object.freeze));
  const mod=n=>(n%3+3)%3;
  const shift=(i,input,position)=>mod(grooves[i][input]+position);
  function edition(seed){
    const n=(Number(seed)>>>0)%24;
    const start=mod(n),stop=[1+(n&1),1+((n>>>1)&1),1+((n>>>2)&1)];
    return {start,proof:trace(stop,start).slice(1)};
  }
  function trace(positions,start){
    const path=[start];
    for(let i=0;i<3;i++)path.push(shift(i,path[i],positions[i]));
    return path;
  }
  function read(t){
    const path=trace(t.s.positions,t.e.start),miss=t.e.proof.findIndex((lane,i)=>lane!==path[i+1]);
    return {path,miss};
  }
  function session(seed,raw){
    const e=edition(seed),values=raw?.positions,positions=Array.from({length:3},(_,i)=>[0,1,2].includes(values?.[i])?values[i]:0);
    const t={e,s:{positions,opened:false,filed:false,noticed:raw?.noticed===true},flow:null,mark:null};
    t.s.opened=raw?.opened===true&&read(t).miss<0;
    t.s.filed=t.s.opened&&raw?.filed===true;
    if(t.s.opened)t.mark={...read(t),progress:3};
    return t;
  }
  function act(t,id){
    if(id==="rag"&&!t.s.noticed){t.s.noticed=true;return "rag";}
    if(t.flow)return "";
    if(id==="take"&&t.s.opened&&!t.s.filed){t.s.filed=true;return "filed";}
    if(t.s.opened)return "";
    if(/^[012]$/.test(id)){
      t.s.positions[Number(id)]=mod(t.s.positions[Number(id)]+1);
      t.mark=null;
      return "turned";
    }
    if(id!=="trace")return "";
    t.flow={...read(t),progress:0};
    t.mark=t.flow;
    return "flow";
  }
  function tick(t,dt){
    if(!t.flow||!(dt>0)||!Number.isFinite(dt))return "";
    const f=t.flow,end=f.miss<0?3:f.miss+1;
    f.progress=Math.min(end,f.progress+Math.min(.1,dt)*2.8);
    if(f.progress<end)return "";
    t.flow=null;
    if(f.miss>=0)return "miss";
    t.s.opened=true;
    return "opened";
  }
  const linked=(a,b,canEnter)=>a===room&&b===home||a===home&&b===room&&canEnter===true;
  return {room,home,key,grooves,shift,edition,trace,read,session,act,tick,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SurveyUnderprint;
