"use strict";
// Millimetres; the two felt pads sit against the inside faces of a centered carrier.
const CarrierFit=(()=>{
  const pad=5;
  function layout(half){
    if(!Number.isInteger(half)||half<50||half>105)throw RangeError("Invalid folio size");
    const board=2*half,openings=[board+2,board+12,board+26];
    return {half,board,openings,pad};
  }
  function trial(spec,open,unfolded){
    if(!unfolded)return {kind:"folded"};
    if(!spec.openings.includes(open))return {kind:"unset"};
    const halfGap=(open-spec.board)/2,free=halfGap-pad;
    if(free<0)return {kind:"pinched",free};
    if(free>2)return {kind:"loose",free};
    return {kind:"seated",free};
  }
  return Object.freeze({layout,trial});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CarrierFit;
