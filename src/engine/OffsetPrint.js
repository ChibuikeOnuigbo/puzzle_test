/* Parallax witness: rendering and answer share a physical pinhole model. */
"use strict";
const OffsetPrint=(()=>{
  const home="foldstair", bay="offsetprint", view="offsetwindow", key="offset-print";
  const eyes=Object.freeze([-1.2,1.2]), focal=335, mid=640, tolerance=.016;
  const shapes=Object.freeze(["Ring","Split","Point"]);
  const owns=id=>id===bay||id===view;
  const ray=(x,p)=>(p.x-x)/p.z;
  const align=(side,p,q)=>Math.abs(ray(eyes[side],p)-ray(eyes[side],q))<=tolerance+1e-10;
  const point=(p,e,s)=>({x:e+(p.x-e)*s,z:p.z*s});
  const screen=(side,p)=>mid+focal*ray(eyes[side],p);
  function edition(code){
    const n=Math.abs(Number(code)||0)%10000;
    const t={x:.35+(n%19-9)*.021,z:3.9+(n%13-6)*.065};
    const made=[t,point(t,eyes[0],.58+(n%7)*.022),point(t,eyes[1],1.65-(n%11)*.016)];
    const mirror=n%2?-1:1;
    const mirrorPoint=p=>({x:p.x*mirror,z:p.z});
    // Each of the other pins lies along one line of sight. The witness
    // ruling behind the carrier bank lies on both true rays, not on a seed key.
    const witness=mirrorPoint(t);
    const places=made.map((_,i)=>mirrorPoint(made[(n%3+i)%3]));
    const matches=eyes.map((_,side)=>places.flatMap((p,i)=>align(side,p,witness)?[i]:[]));
    const solution=matches[0].filter(i=>matches[1].includes(i));
    return {witness,places,matches,answer:solution.length===1?solution[0]:null};
  }
  const state=raw=>{
    const filed=raw?.filed===true;
    return {side:raw?.side===1?1:0,seat:Number.isInteger(raw?.seat)&&raw.seat>=0&&raw.seat<3?raw.seat:null,
      filed,met:filed&&raw?.met===true};
  };
  function step(raw,e,id,move){
    const s=state(raw);
    if(id===view&&move==="record"&&s.filed)return {next:{...s,met:true},result:"record"};
    if(id!==bay)return {next:s,result:"ignored"};
    if(move==="left"||move==="right")return {next:{...s,side:Number(move==="right")},result:"look"};
    if(s.filed)return {next:s,result:"ignored"};
    if(Number.isInteger(move)&&move>=0&&move<3)return {next:{...s,seat:move},result:"seat"};
    if(move==="print"){
      if(s.seat===null)return {next:s,result:"empty"};
      if(s.seat!==e.answer)return {next:{...s,seat:null},result:"false"};
      return {next:{...s,filed:true},result:"real"};
    }
    return {next:s,result:"ignored"};
  }
  function linked(a,b,ready,raw){
    if(!ready)return false;
    return (a===home&&b===bay)||(a===bay&&b===home)||(a===view&&b===bay)||
      (a===bay&&b===view&&state(raw).filed);
  }
  return {home,bay,view,key,eyes,focal,mid,tolerance,shapes,owns,align,ray,screen,edition,state,step,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=OffsetPrint;
