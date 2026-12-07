/* House 17: one real floor-level transfer and one reversible safety stop. */
"use strict";
const StoneHoist = ((Director) => {
  const HOME="handoff", HUB="stonehoist", APRON="hoistapron", LEDGER="hoistledger";
  const parts=["gauge","bob"];
  const edge=(id,from,to,oneWay=false)=>({id,from,to,oneWay});
  const fresh=()=>({parts:0,assembled:false,datumSeen:false,lipSeen:false,slot:null,jam:"",moved:false,filed:false});
  function layout(seed) {
    const n=Math.abs(Math.trunc(Number(seed)))||0;
    const datum=n%3+1, shoulder=Math.floor(n/3)%3+2;
    const options=[{foot:datum,lip:shoulder+1},{foot:datum,lip:shoulder-1},
      {foot:datum===3?2:datum+1,lip:shoulder+1}];
    const rotate=Math.floor(n/9)%3;
    return {datum,shoulder,options:options.slice(rotate).concat(options.slice(0,rotate))};
  }
  function topology(s,room=HUB) {
    const graph=new Director({rooms:[HOME,HUB,APRON,LEDGER],start:HOME,exit:HOME,
      edges:[edge("return",HOME,HUB),edge("right-apron",HUB,APRON),
        edge("crawl-duct",APRON,HUB,true),edge("ledger-return",LEDGER,HUB,true)],
      critical:[{id:parts[0],room:HUB},{id:parts[1],room:APRON}]});
    if(s.moved) {
      const collected=parts.filter((_,i)=>s.parts&(1<<i));
      const shifted=graph.tryShift({remove:["right-apron"],add:[edge("left-landing",HUB,LEDGER)],trigger:"chime"},
        {playerRoom:room,collected,solved:[]});
      if(!shifted.ok)return null;
    }
    return graph;
  }
  function leads(s,from,to) {
    const graph=topology(s,from);
    return !!graph&&[...graph.edges.values()].some(e=>
      (e.from===from&&e.to===to)||(!e.oneWay&&e.to===from&&e.from===to));
  }
  function action(s,room,id,value,seed) {
    if(id==="proof"&&room===LEDGER&&s.moved&&!s.filed){s.filed=true;return "filed";}
    if(s.moved)return "ignored";
    if(room===APRON){
      if(id==="bob"&&!(s.parts&2)){s.parts|=2;return "bob";}
      if(id==="underside"){s.lipSeen=true;return "underside";}
      return "ignored";
    }
    if(room!==HUB)return "ignored";
    if(id==="gauge"&&!(s.parts&1)){s.parts|=1;return "gauge";}
    if(id==="seam"){s.datumSeen=true;return "seam";}
    if(id==="assemble"&&s.parts===3&&!s.assembled){s.assembled=true;return "assembled";}
    if(id==="release"&&s.jam){s.jam="";return "released";}
    if(id==="select"&&s.assembled&&!s.jam&&Number.isInteger(value)&&value>=0&&value<3){
      s.slot=value;return "selected";
    }
    if(id!=="transfer")return "ignored";
    if(s.jam)return "held";
    if(!s.assembled||s.parts!==3||!s.datumSeen||!s.lipSeen||!Number.isInteger(s.slot)||s.slot<0||s.slot>2)return "unready";
    const d=layout(seed), f=d.options[s.slot];
    if(f.foot!==d.datum){s.jam="floor";return "floor";}
    if(f.lip<d.shoulder){s.jam="shoulder";return "shoulder";}
    if(!topology({...s,moved:true}))return "held";
    s.moved=true;return "shifted";
  }
  return {HOME,HUB,APRON,LEDGER,fresh,layout,topology,leads,action};
})(typeof require==="function"?require("./HouseDirector"):HouseDirector);
if(typeof module!=="undefined"&&module.exports)module.exports=StoneHoist;
