/* No. 17's old light count: recognise true openings, not painted frames. */
"use strict";
const WindowLedger = (() => {
  const kinds=Object.freeze(["glass","brick","paint"]);
  const permutations=Object.freeze([[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]]);
  function edition(seed) {
    let n=Math.abs(Math.trunc(Number(seed)||0))%216;
    return [0,1].map(i=>{
      const count=1+Math.floor(n/(i?3:1))%3;
      const band=Array.from({length:3},(_,j)=>j<count?kinds[0]:kinds[1+((j-count+i)%2)]);
      return permutations[Math.floor(n/(i?36:6))%6].map(j=>band[j]);
    });
  }
  const count=row=>row.filter(value=>value==="glass").length;
  function match(rows,dials) {
    return Array.isArray(dials)&&dials.length===2&&dials.every((value,i)=>Number.isInteger(value)&&value===count(rows[i]));
  }
  return {edition,count,match};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WindowLedger;
