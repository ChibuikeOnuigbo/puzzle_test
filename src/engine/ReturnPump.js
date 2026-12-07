/* Return Pump: deterministic pipe routing and recoverable pressure. */
"use strict";
const ReturnPump = (() => {
  const PUMP="returnpump", LEDGER="weightledger", BELL="weightbell";
  const names=["Ring","Fork","Slash"];
  const heads=["Low","Middle","High"];
  const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  const fresh=()=>({parts:0,assembled:false,bell:false,map:false,inlet:null,outlet:null,strikes:0,primed:false,filed:false});
  function evidence(seed) {
    const n=Math.abs(Math.trunc(Number(seed)))||0;
    // Cut-outs in the bell collar identify the feed; below the glass,
    // pipe runs terminate at three heads in a different order each survey.
    const order=permutations[n%6], feed=Math.floor(n/6)%3;
    return {order,feed,head:order[feed]};
  }
  function linked(s,a,b) {
    if(b===PUMP)[a,b]=[b,a];
    return a===PUMP && (b===LEDGER || (b===BELL && s.primed));
  }
  function use(s,room,action,value,seed) {
    if(room===BELL&&action==="bell") {s.bell=true;return "read";}
    if(room!==PUMP)return "ignored";
    if(action==="file"&&s.primed&&!s.filed){s.filed=true;return "filed";}
    if(s.primed)return "ignored";
    if(action==="handle"&&!(s.parts&1)){s.parts|=1;return "handle";}
    if(action==="gasket"&&!(s.parts&2)){s.parts|=2;return "gasket";}
    if(action==="map"){s.map=true;return "read";}
    if(action==="bleed"&&s.strikes===3){s.strikes=0;return "bled";}
    if(action==="fit"&&s.parts===3){s.assembled=true;return "fit";}
    if(s.strikes===3)return "held";
    if(["inlet","outlet"].includes(action)&&Number.isInteger(value)&&value>=0&&value<3){
      s[action]=value;return "selected";
    }
    if(action!=="stroke")return "ignored";
    if(!s.assembled || !s.bell || !s.map || s.inlet===null || s.outlet===null)return "incomplete";
    const {feed,head}=evidence(seed);
    if(s.inlet===feed&&s.outlet===head){s.primed=true;s.strikes=0;return "primed";}
    s.strikes++;
    return s.strikes===3?"held":"wrong";
  }
  return {PUMP,LEDGER,BELL,names,heads,fresh,evidence,linked,use};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ReturnPump;
