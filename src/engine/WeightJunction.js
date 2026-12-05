/* A reversible, three-room illustrated encounter. Pure game-state rules. */
"use strict";
const WeightJunction = (() => {
  const Director=typeof HouseDirector==="undefined"?require("./HouseDirector.js"):HouseDirector;
  const HOME="childroom",HUB="weightjunction",BELL="weightbell",LEDGER="weightledger";
  const rooms=[HOME,HUB,BELL,LEDGER];
  const links=[
    {id:"bedroom-return",from:HOME,to:HUB},
    {id:"bell-draft",from:HUB,to:BELL},
    {id:"ledger-shadow",from:HUB,to:LEDGER}
  ];
  const families=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0]];
  const titleByShape=["Round eye","Two teeth","Slanted cut"];
  const fresh=()=>({parts:0,trace:false,fitted:false,calibrated:false,strikes:0,folded:false,remaining:0,filed:false,returnedProof:false,
    watcher:{id:"copper-thread",room:LEDGER,heading:"toward-junction",suspended:false,travel:0}});
  function evidence(seed) {
    const n=Math.abs(Number(seed)||0);
    const row=families[n%6];
    const shift=1+n%2;
    const order=[row, families[(n+shift)%6],families[(n+3)%6]];
    const front=order.slice(n%3).concat(order.slice(0,n%3));
    return {front,back:row.slice().reverse()};
  }
  const describe=marks=>marks.map(i=>titleByShape[i]).join(", ");
  function graph(deleted,player,parts=0,filed=false,itemLocations={}){
    const g=new Director({rooms,edges:links,start:HOME,exit:HOME,
      critical:[{id:"bell-weight",room:BELL},{id:"original-strip",room:LEDGER}]});
    if(!deleted)return g;
    const collected=[...(parts&2?["bell-weight"]:[]),...(filed?["original-strip"]:[])];
    const exchange=deleted===BELL?{
      remove:["ledger-shadow"],
      add:[{id:"ledger-weighted",from:HUB,to:LEDGER}]
    }:{};
    return g.tryShift({deleteRooms:[deleted],trigger:"chime",...exchange},{playerRoom:player,collected,itemLocations}).ok?g:null;
  }
  function linked(s,from,to) {
    const g=graph(s.folded?BELL:null,from,s.parts,s.filed);
    return !!g&&[...g.edges.values()].some(e=>(e.to===to&&e.from===from)||(e.from===to&&e.to===from));
  }
  function restore(s) {
    if(!s.folded)return false;
    s.folded=false;s.remaining=0;s.watcher.suspended=false;
    if(s.filed)s.returnedProof=true;
    return true;
  }
  function use(s,room,action,value,seed) {
    const inRoom=(...ids)=>ids.includes(room);
    const w=s.watcher;
    if(action==="restore" && inRoom(HUB,LEDGER) && restore(s))return "restored";
    if(s.filed)return "ignored";
    if(action==="hook" && inRoom(HUB) && !(s.parts&1)){s.parts|=1;return "hook";}
    if(action==="bob" && inRoom(BELL) && !s.folded && !(s.parts&2)){s.parts|=2;return "bob";}
    if(action==="trace" && inRoom(LEDGER)){s.trace=true;return "trace";}
    if(action==="fit" && inRoom(HUB) && s.parts===3){s.fitted=true;return "fitted";}
    if(action==="cover" && inRoom(HUB) && s.strikes===3){
      s.strikes=0;w.room=LEDGER;w.heading="toward-junction";w.travel=0;
      return "recovered";
    }
    if(action==="align" && inRoom(HUB) && s.fitted && s.trace && !s.calibrated && s.strikes<3 && Number.isInteger(value)) {
      const selected=evidence(seed).front[value], back=evidence(seed).back;
      if(!selected)return "ignored";
      if(selected.every((m,i)=>m===back[back.length-1-i])){
        s.calibrated=true;s.strikes=0;w.room=LEDGER;w.heading="toward-junction";
        return "aligned";
      }
      s.strikes++;
      if(s.strikes>1){w.room=HUB;w.heading="toward-player";}
      return s.strikes===3?"held":"wrong";
    }
    if(action==="ring" && inRoom(HUB) && s.calibrated && !s.folded && !w.travel){
      if(w.room===BELL){w.heading="toward-bell";return "arrived";}
      w.room=HUB;w.heading="toward-bell";w.travel=1.3;return "ring";
    }
    if(action==="fold" && inRoom(HUB) && s.calibrated && !s.folded) {
      if(w.room!==BELL || w.travel)return "wait";
      if(!graph(BELL,room,s.parts,s.filed))return "unsafe";
      s.folded=true;s.remaining=17;w.suspended=true;return "folded";
    }
    if(action==="file" && inRoom(LEDGER) && s.folded && w.suspended && w.room===BELL){
      s.filed=true;return "filed";
    }
    return "ignored";
  }
  function tick(s,seconds) {
    if (!Number.isFinite(seconds)||seconds<=0) return "idle";
    if(s.folded){
      s.remaining=Math.max(0,s.remaining-seconds);
      if(!s.remaining){restore(s);return "restored";}
    } else if(s.watcher.travel>0) {
      s.watcher.travel=Math.max(0,s.watcher.travel-seconds);
      if(!s.watcher.travel){s.watcher.room=BELL;return "arrived";}
    }
    return "idle";
  }
  return {HOME,HUB,BELL,LEDGER,rooms,fresh,evidence,describe,graph,linked,restore,use,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WeightJunction;
