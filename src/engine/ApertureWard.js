/* House 17's original fixed-index, optical shadow apparatus. */
"use strict";
const ApertureWard = (() => {
  const SIZE=5;
  const walk=Object.freeze({
    landing:["home","store","inspection","gantry"],
    store:["landing"],inspection:["landing","landingwell"],
    landingwell:["inspection","gantry"],gantry:["landing","landingwell","recess"],
    recess:["gantry","record"],record:["recess"],
  });
  const mod=(n,m)=>((n%m)+m)%m;
  const center=2;
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  const mapCell=(p,facing,clocking,inverse=false)=>{
    let [x,y]=p.map(n=>n-center);
    const mirror=()=>{if(facing)[x,y]=[-x,y];};
    if(!inverse)mirror();
    for(let i=0;i<mod(inverse?-clocking:clocking,4);i++)[x,y]=[-y,x];
    if(inverse)mirror();
    return [x+center,y+center];
  };
  function diagram(edition){
    const s=String(edition??"").replace(/\D/g,"").padStart(4,"0").slice(-4).split("").map(Number);
    const facing=Boolean((s[0]+s[3])%2),clocking=(s[1]+s[2])%4;
    // A reference pattern with no reflection or rotation that fixes all
    // three labeled sockets. Distinct punched outlines identify each.
    const offset=(s[0]+s[2])%2;
    const worn=[[0,1+offset],[4-offset,1],[1,4]];
    const shadow=worn.map(c=>mapCell(c,facing,clocking,true));
    return {worn,facing,clocking,shadow};
  }
  const fresh=()=>({room:"landing",wedge:false,shoe:false,joined:false,card:false,carrier:false,hot:false,
    strikes:0,pin:[null,null,null],light:false,opened:false,filed:false});
  function linked(s,to){
    return (Array.isArray(walk[s.room])&&walk[s.room].includes(to))&&
      (!["recess","record"].includes(to)||s.opened);
  }
  const valid=c=>Array.isArray(c)&&c.length===2&&c.every(t=>Number.isInteger(t)&&t>=0&&t<SIZE);
  function projected(s,d){return s.pin.map(c=>valid(c)?mapCell(c,d.facing,d.clocking):null);}
  function inSlot(s,i,c){return Number.isInteger(i)&&i>=0&&i<3&&valid(c)&&!s.pin.some((pin,j)=>j!==i&&valid(pin)&&same(pin,c));}
  function act(s,action,value,edition){
    const r=s.room,d=diagram(edition);
    if(action==="wedge"&&r==="store"&&!s.wedge){s.wedge=true;return "take";}
    if(action==="shoe"&&r==="landingwell"&&!s.shoe){s.shoe=true;return "take";}
    if(action==="card"&&r==="inspection"){s.card=true;return "card";}
    if(action==="carrier"&&r==="landingwell"){s.carrier=true;return "carrier";}
    if(action==="join"&&r==="gantry"&&s.wedge&&s.shoe&&!s.joined){s.joined=true;return "join";}
    if(action==="pin"&&r==="gantry"&&s.joined&&!s.opened&&!s.hot&&inSlot(s,value?.i,value?.cell)){
      s.pin[value.i]=[...value.cell];return "set";
    }
    if(action==="lift"&&r==="gantry"&&s.joined&&!s.opened&&!s.hot&&Number.isInteger(value)&&value>=0&&value<3&&s.pin[value]){s.pin[value]=null;return "set";}
    if(action==="expose"&&r==="gantry"&&!s.opened&&!s.hot){
      if(!s.joined||!s.card||!s.carrier||!s.pin.every(valid))return "incomplete";
      if(!projected(s,d).every((p,i)=>same(p,d.worn[i]))){
        s.strikes++;
        if(s.strikes>=3){s.hot=true;s.light=false;return "heat";}
        return "wrong";
      }
      s.opened=true;s.light=true;return "opened";
    }
    if(action==="rest"&&r==="landingwell"&&s.hot){s.hot=false;s.strikes=0;return "cooled";}
    if(action==="file"&&r==="record"&&s.opened&&!s.filed){s.filed=true;return "filed";}
    return "ignored";
  }
  return {SIZE,diagram,mapCell,fresh,linked,walk,projected,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ApertureWard;
