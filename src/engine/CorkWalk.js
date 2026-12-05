/* House 17: two hand-fitted footfalls. Only committed movement makes noise. */
"use strict";
const CorkWalk = (() => {
  const HOME="study", BENCH="corkbench", RUN="corkwalk";
  const pairs=[3,5,9,6,10,12];
  const fresh=()=>({parts:0,fit:false,print:false,stage:0,alert:0,cover:"",filed:false});
  function layout(code) {
    const n=Math.abs(Math.trunc(Number(code)))||0;
    return [0,1].map(stage=>{
      const index=(n+Math.floor(n/6)+stage*3)%6;
      const marked=pairs[index], quiet=15^marked;
      const wrong=pairs.filter(m=>m!==quiet&&m!==marked);
      const options=[quiet,wrong[(n+stage)%4],wrong[(n+stage+1+(n%2))%4]];
      const shift=(n+stage)%3;
      return {marked, quiet, routes:options.slice(shift).concat(options.slice(0,shift))};
    });
  }
  const linked=(a,b)=>[HOME,RUN].some(r=>(a===BENCH&&b===r)||(b===BENCH&&a===r));
  function use(s,room,id,value,seed) {
    if(s.filed)return "ignored";
    if(id==="shoe"&&room===BENCH&&!(s.parts&1)){s.parts|=1;return "shoe";}
    if(id==="cork"&&room===RUN&&!(s.parts&2)){s.parts|=2;return "cork";}
    if(id==="fit"&&room===BENCH&&s.parts===3&&!s.fit){s.fit=true;return "fitted";}
    if(id==="imprint"&&room===BENCH&&s.fit&&!s.print){s.print=true;return "marked";}
    if(room!==RUN)return "ignored";
    if(id==="hide"&&s.alert>0&&!s.cover){s.cover="checking";return "checking";}
    if(id==="yield"&&s.cover==="checking"){s.cover="passed";s.alert=0;return "passed";}
    if(id==="stand"&&s.cover){s.cover="";return "out";}
    if(s.cover)return "covered";
    if(id==="proof"&&s.stage===2&&s.alert<3){s.filed=true;return "filed";}
    if(id!=="tread"||!Number.isInteger(value)||value<0||value>2||s.stage>=2)return "ignored";
    if(!s.fit||!s.print)return "unready";
    if(s.alert>=3)return "held";
    const e=layout(seed)[s.stage];
    if(e.routes[value]===e.quiet){s.stage++;return s.stage===2?"across":"quiet";}
    s.alert++;
    if(s.alert===3){s.stage=0;return "held";}
    return "noise";
  }
  return {HOME,BENCH,RUN,linked,fresh,layout,use};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CorkWalk;
