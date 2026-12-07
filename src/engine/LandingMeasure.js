/* Stable height for the old stair, not the one the house has painted. */
"use strict";
const LandingMeasure = (() => {
  // Order from lowest tread to highest. The split circle marks the tread
  // where the witness signed; the other two pots have different cuts.
  const symbols = ["split circle", "two notches", "triangle"];
  const shape = (seed) => {
    const n=Math.abs(Math.trunc(Number(seed)||0));
    return Array.from({length:3},(_,i)=>symbols[(n+i*(1+(Math.floor(n/3)%2)))%3]);
  };
  const reading = (marks,i) => Number.isInteger(i)&&i>=0&&i<3 ? marks[i] : null;
  function press(selected,seed){
    if(reading(shape(seed),selected)===null)return "choose";
    return reading(shape(seed),selected)===symbols[0]?"witness":"copy";
  }
  return {shape,reading,press};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LandingMeasure;
