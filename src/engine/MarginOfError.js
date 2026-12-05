/* Scratched intake signs encode what happened to a record, not an address. */
"use strict";
const MarginOfError=(()=>{
  const options=["hold","relay","quench"];
  const marks=["split-hook","paired-fork","bent-ridge"];
  const archive="proof";
  const edges=[
    ["vestibule","handoff"],["vestibule","foil"],["vestibule","bench"],
    ["bench","recess"],["bench",archive]
  ];
  const starts={pliers:"handoff",foil:"foil"};
  function edition(code){
    const n=(Math.abs(Math.trunc(Number(code)||0)))%12;
    const order=[...marks];
    if(n>=6)order.reverse();
    const j=Math.floor(n/2)%3;
    return {hold:order[j],relay:order[(j+1)%3],quench:order[(j+2)%3],flipped:n%2===1};
  }
  const fresh=()=>({room:"vestibule",seen:{handoff:false,foil:false},
    items:{...starts},joined:false,positive:false,routes:{},mistakes:0,held:false,opened:false,filed:false});
  function linked(s,to){
    return (to!==archive||s.opened)&&edges.some(([a,b])=>((a===s.room&&b===to)||(b===s.room&&a===to)));
  }
  function travel(s,to){
    if(!linked(s,to))return false;
    s.room=to;return true;
  }
  function observe(s,kind){
    if(!Object.hasOwn(s.seen,kind)||s.room!==kind)return false;
    s.seen[kind]=true;return true;
  }
  function take(s,id){
    if(!Object.hasOwn(starts,id)||s.items[id]!==s.room)return false;
    s.items[id]="carried";return true;
  }
  function join(s){
    if(s.room!=="bench"||s.joined||s.items.pliers!=="carried"||s.items.foil!=="carried")return false;
    s.joined=true;s.items={pliers:"seated",foil:"seated"};return true;
  }
  function turn(s){
    if(s.room!=="bench"||!s.joined||s.held||s.opened)return false;
    s.positive=!s.positive;return true;
  }
  function dispatch(s,op,mark){
    if(s.room!=="bench"||!s.joined||s.held||s.opened||!options.includes(op))return false;
    if(mark===""){delete s.routes[op];return true;}
    if(!marks.includes(mark))return false;
    for(const choice of options)if(s.routes[choice]===mark)delete s.routes[choice];
    s.routes[op]=mark;return true;
  }
  function attempt(s,code){
    if(s.room!=="bench"||s.opened)return "not-at-table";
    if(s.held)return "jammed";
    if(!s.seen.handoff||!s.seen.foil||!s.joined||!options.every(op=>s.routes[op]))return "unready";
    const e=edition(code);
    if(s.positive===e.flipped||options.some(op=>s.routes[op]!==e[op])){
      s.held=++s.mistakes>=3;return s.held?"jammed":"slipped";
    }
    s.mistakes=0;s.opened=true;return "opened";
  }
  function rest(s){
    if(s.room!=="recess"||!s.mistakes||s.opened)return false;
    s.held=false;s.mistakes=0;return true;
  }
  function file(s){
    if(s.room!==archive||!s.opened||s.filed)return false;
    s.filed=true;return true;
  }
  return {edition,fresh,linked,travel,observe,take,join,turn,dispatch,attempt,rest,file,options,marks};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MarginOfError;
