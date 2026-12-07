/* A clue, not a repeating answer position, should solve an archive file. */
"use strict";
const HistoryChoiceOrder=(()=>{
  function order(edition,record,puzzle,length){
    let state=2166136261;
    for(const c of JSON.stringify([String(edition??""),record,puzzle])){
      state^=c.codePointAt(0);state=Math.imul(state,16777619);
    }
    state=(state>>>0)||0x70f48caa;
    const slots=Array.from({length},(_,i)=>i);
    for(let at=length-1;at>0;at--){
      state^=state<<13;state^=state>>>17;state^=state<<5;
      const other=(state>>>0)%(at+1);
      [slots[at],slots[other]]=[slots[other],slots[at]];
    }
    return slots;
  }
  return Object.freeze({order});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HistoryChoiceOrder;
