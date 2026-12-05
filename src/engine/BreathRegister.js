/* House 17: shared logical and physical signals for the Breath Register. */
"use strict";
const BreathRegister=(()=>{

const fresh=()=>({parts:0,coupled:false,rubbing:false,feeder:false,sleeve:null,witnessed:[],faults:0,sealed:false,filed:false});
const shapes=["hook","notch","ring","split"];
function layout(seed) {
  const n=Math.abs(Math.trunc(Number(seed)))||0;
  const witness=shapes[n%shapes.length];
  const other=shapes[(n+1)%shapes.length];
  const sleeve=Math.floor(n/4)%2;
  const rotation=Math.floor(n/8)%4;
  const signature=[
    {rebound:witness,feeder:"still",tether:"after"},
    {rebound:witness,feeder:"beats",tether:"together"},
    {rebound:other,feeder:"still",tether:"after"},
    {rebound:other,feeder:"still",tether:"none"},
  ];
  return {witness,sleeve,rows:signature.slice(rotation).concat(signature.slice(0,rotation))};
}
function signal(d,sleeve,port) {
  const r=d.rows[port];
  return sleeve===d.sleeve?r:{...r,feeder:"beats",tether:"together"};
}
const portOk=(d,p)=>p.rebound===d.witness&&p.tether==="after"&&p.feeder==="still";
const nearRoom=(room,id)=>({mouth:"floor",reed:"ward",trace:"ward",feeder:"floor",join:"floor",bleed:"floor"}[id]===room);
function operate(s,room,id,value,edition){
  if(s.filed)return "ignored";
  if(id==="proof"&&room==="quietward"&&s.sealed){s.filed=true;return "filed";}
  if(s.sealed)return "ignored";
  if(nearRoom(room,id)){
    if(id==="mouth"&&!(s.parts&1)){s.parts|=1;return "mouth";}
    if(id==="reed"&&!(s.parts&2)){s.parts|=2;return "reed";}
    if(id==="trace"){s.rubbing=true;return "traced";}
    if(id==="feeder"){s.feeder=true;return "feeder";}
    if(id==="join"&&s.parts===3){s.coupled=true;return "coupled";}
    if(id==="bleed"&&s.faults){s.faults=0;return "released";}
  }
  if(room!=="register")return "ignored";
  if(id==="turn"&&(value===0||value===1)&&s.coupled){s.sleeve=value;s.witnessed=[];return "turned";}
  if(!Number.isInteger(value)||value<0||value>=4)return "ignored";
  if(s.faults>=3)return "held";
  if(!s.coupled||!s.rubbing||!s.feeder||s.sleeve===null)return "unready";
  const d=layout(edition), p=signal(d,s.sleeve,value);
  if(id==="pulse"){if(!s.witnessed.includes(value))s.witnessed.push(value);return p;}
  if(id!=="seal")return "ignored";
  if(!s.witnessed.includes(value))return "unheard";
  if(portOk(d,p)){s.sealed=true;return "sealed";}
  s.faults++;
  return s.faults===3?"held":"false-return";
}
const edges=[
  ["home","floor"],["floor","ward"],["floor","register"],
];
function exits(s,room){
  const stable=s.sealed?edges.concat([["register","quietward"]]):edges;
  return stable.filter(e=>e.includes(room)).map(e=>e[e[0]===room?1:0]);
}
return {layout,signal,portOk,fresh,operate,exits};
})();
if(typeof module!=="undefined")module.exports=BreathRegister;
