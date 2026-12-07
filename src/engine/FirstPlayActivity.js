"use strict";
/* An input-window estimate, never a wall clock or a log of player events. */
const FirstPlayActivity=(()=>{
  const version="house17-blind-v2",basis="recent-input-v1",graceMs=90000;
  const fresh=()=>({basis,graceMs,milliseconds:0,chapters:{}});
  const matches=a=>a?.basis===basis&&a?.graceMs===graceMs&&Number.isSafeInteger(a.milliseconds)&&
    a.milliseconds>=0&&a.chapters&&typeof a.chapters==="object"&&!Array.isArray(a.chapters);
  function eventCounts(e,locked=false){
    if(!e?.isTrusted)return false;
    if(e.type==="pointerdown")return e.isPrimary!==false&&e.button===0;
    if(e.type==="keydown")return typeof e.key==="string"&&!!e.key&&
      !["Shift","Control","Alt","Meta","CapsLock","NumLock","ScrollLock","OS","Unidentified"].includes(e.key);
    if(e.type==="wheel")return Math.abs(e.deltaX)+Math.abs(e.deltaY)>0;
    return e.type==="pointermove"&&locked&&Math.abs(e.movementX)+Math.abs(e.movementY)>=2;
  }
  function accrue(a,budget,elapsed,chapter){
    if(!matches(a)||!Number.isSafeInteger(elapsed)||elapsed<0||!Number.isSafeInteger(budget)||budget<0||
      typeof chapter!=="string"||!chapter||Object.hasOwn(Object.prototype,chapter))return 0;
    const earned=Math.min(graceMs,budget,elapsed);
    if(earned>0){
      a.milliseconds+=earned;
      a.chapters[chapter]=(Number.isSafeInteger(a.chapters[chapter])&&a.chapters[chapter]>=0?a.chapters[chapter]:0)+earned;
    }
    return Math.min(graceMs,budget)-earned;
  }
  function snapshot(a){
    if(!matches(a))return null;
    return {basis,graceMs,milliseconds:a.milliseconds,chapters:{...a.chapters}};
  }
  return Object.freeze({fresh,eventCounts,accrue,snapshot,version,basis,graceMs});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FirstPlayActivity;
