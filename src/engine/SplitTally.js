/* Geometry for the original split receipt. No rendering or save dependencies. */
"use strict";
const SplitTally=(()=>{
  function edition(seed) {
    const n=Math.abs(Math.trunc(Number(seed)||0)), correct=n%3;
    const slots=[31+n%4*6,90+n%5*4,153+n%3*7];
    const heights=[1+n%3,1+(n+1)%3,1+(n+2)%3];
    const grain=53+n%6*17;
    const stock={slots,heights,grain,turn:false};
    return {
      stock, correct,
      foils:Array.from({length:3},(_,i)=>{
        const diff=(i-correct+3)%3;
        return {
          slots:diff===1?[slots[0],slots[1]+11,slots[2]]:[...slots],
          heights:[...heights],grain:diff===2?grain+18:grain,
          turn:diff===0?true:n%2===i%2,
        };
      }),
    };
  }
  function reflected(f,turn){
    if (!turn) return f;
    return {slots:[...f.slots].reverse().map(x=>200-x),heights:[...f.heights].reverse(),grain:200-f.grain};
  }
  function mismatch(a,b){
    return {edge:a.slots.some((n,i)=>n!==b.slots[i]||a.heights[i]!==b.heights[i]),grain:a.grain!==b.grain};
  }
  return {edition, reflected, mismatch};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SplitTally;
