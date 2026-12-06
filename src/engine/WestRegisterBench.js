/* The same physical strips appear on the wall and in the binding press. */
"use strict";
const WestRegisterBench=(()=>{
  const key="west-sleeve",ids="ABCDE",settings=Object.freeze([16,17,18]);
  function strips(seed){
    const edition=((Number(seed)||0)%5+5)%5,shift=Number.isInteger(edition)?edition:0;
    return [3,-2,4,-3,1].map((rate,index)=>{
      const minute=[2,6,11,15,17][(index+shift)%5],printed=8*60+minute+rate;
      return {strip:ids[index],rate,minute,reading:`${Math.floor(printed/60)}:${String(printed%60).padStart(2,"0")}`};
    });
  }
  const restore=raw=>({test:typeof raw?.test==="string"&&/^[A-E]$/.test(raw.test)?raw.test:null,
    dial:settings.includes(raw?.dial)?raw.dial:16});
  function act(s,id){
    if(id==="dial"){s.dial=settings[(settings.indexOf(s.dial)+1)%3];return true;}
    if(!/^[A-E]$/.test(id))return false;
    s.test=s.test===id?null:id;return true;
  }
  function check(s,list,wallFixed){
    if(!wallFixed)return "wall";
    if(!s.test)return "empty";
    const test=list.find(x=>x.strip===s.test);
    if(!test||test.minute<=16)return "late";
    return s.dial===test.minute?"file":"time";
  }
  return {key,settings,strips,restore,act,check};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WestRegisterBench;
