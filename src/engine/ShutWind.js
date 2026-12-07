"use strict";
const ShutWind=(G=>{
  const home="neighbourrefuge",hub="windapron",wet="windintake",dry="windreturn",pocket="windpocket";
  const rooms=Object.freeze([hub,wet,dry,pocket]);
  const owns=id=>rooms.includes(id);
  const names=Object.freeze(["split tooth","two holes","scored edge","half moon"]);
  const apron=Object.freeze({x:0,z:2.7});
  const crouch=Object.freeze({x:.67,z:1.22});
  const side=Object.freeze([{x:2.52,z:2.7},{x:2.52,z:-2.2}]);
  const mod=n=>(n+4)%4;
  function edition(seed){
    const n=Number(seed)>>>0;
    const inlet=n%4,lip=Boolean((n>>>2)&1);
    return Object.freeze({inlet,outlet:mod(inlet+(lip?-1:1))});
  }
  const fresh=()=>({pose:0,lip:false,sawWet:false,sawDry:false,bent:false,filed:false});
  const sameFlow=(s,e)=>s.pose===e.inlet&&mod(s.pose+(s.lip?-1:1))===e.outlet;
  function restore(raw,e){
    const s=fresh();
    s.pose=G.safeAngle(raw?.pose);s.lip=raw?.lip===true;
    s.sawWet=raw?.sawWet===true;s.sawDry=raw?.sawDry===true;
    s.filed=s.sawWet&&s.sawDry&&raw?.filed===true&&sameFlow(s,e);
    s.bent=s.filed||s.sawWet&&s.sawDry&&raw?.bent===true&&sameFlow(s,e);
    return s;
  }
  function linked(from,to,available){
    if(from===hub&&to===home)return true;
    if(from===home&&to===hub)return available===true;
    return from===hub&&owns(to)&&to!==hub||to===hub&&owns(from)&&from!==hub;
  }
  function pass(s, pose=s.pose){
    const angle=G.angles[G.safeAngle(pose)];
    // The actual chamber-to-pocket path runs through the fixed side apron.
    return G.canWalk(angle,apron,side[0])&&G.canWalk(angle,side[0],side[1]);
  }
  function visit(s,e,from,to,available){
    if(!linked(from,to,available)||to===pocket&&!pass(s))return false;
    if(to===wet)s.sawWet=true;
    if(to===dry)s.sawDry=true;
    if(to===pocket&&s.sawWet&&s.sawDry&&sameFlow(s,e))s.bent=true;
    return true;
  }
  function act(s,e,from,k){
    if(s.filed)return "ignore";
    if(k==="file"&&from===pocket&&s.bent&&sameFlow(s,e)){s.filed=true;return "filed";}
    if(from!==hub||!G.mayTurn(apron))return "ignore";
    if(k==="turn-left"||k==="turn-right"){
      s.pose=G.turn(s.pose,k==="turn-left"?-1:1,apron);s.bent=false;return "turned";
    }
    if(k==="lip"){s.lip=!s.lip;s.bent=false;return "lip";}
    return "ignore";
  }
  const intensity=(s,e)=>s.pose!==e.inlet?"still":sameFlow(s,e)?"connected":"returning";
  return Object.freeze({home,hub,wet,dry,pocket,rooms,owns,names,apron,crouch,side,edition,fresh,restore,linked,pass,visit,act,intensity,sameFlow});
})(typeof module!=="undefined"&&module.exports?require("./ShutWindGeometry"):ShutWindGeometry);
if(typeof module!=="undefined"&&module.exports)module.exports=ShutWind;
