"use strict";
const UnderShelf=(G=>{
  const room="undershelf",returnRoom="keeperback",cartZ=1.4,reachZ=2.40;
  const linked=(from,to,available)=>from===room&&to===returnRoom||
    from===returnRoom&&to===room&&available===true;
  const fresh=()=>({cart:-1,phase:"quiet"});
  const valid=i=>Number.isInteger(i)&&i>=0&&i<G.rails.length;
  const carton=i=>valid(i)?G.trolley(G.rails[i],cartZ):null;
  const listener=d=>({x:d.slot,y:G.profiles.crawler.eye,z:.64});
  // Only the visible last step is performed; the creature starts already
  // clear of the jamb, and never sweeps through the stationary trolley.
  const entrance=d=>({x:d.slot,y:0,z:G.wallFar+G.profiles.crawler.r+.02});
  const stride=(side,pair)=>((side>0?Math.PI:0)+pair*.9)/(Math.PI*2);
  const reach=d=>({x:d.tray,y:G.profiles.crawler.eye,z:reachZ});
  function sheltered(d,i){
    const barrier=carton(i),there=reach(d);
    return !!barrier && !G.visible(d,listener(d),there,barrier) &&
      G.march(d,G.profiles.person,{x:d.archX,z:reachZ},there,barrier);
  }
  function restore(raw,d){
    const cart=valid(raw?.cart)?raw.cart:-1;
    const phases=["quiet","waiting","close","filed"];
    let phase=phases.includes(raw?.phase)?raw.phase:"quiet";
    if((phase==="close"||phase==="filed")&&!sheltered(d,cart))phase="quiet";
    return {cart,phase};
  }
  function act(s,d,where,kind,pick){
    if(where!==room||s.phase==="filed")return "ignore";
    if(kind==="cart"&&s.phase!=="close"&&valid(pick)&&s.cart!==pick){
      s.cart=pick;return "rolled";
    }
    if(kind==="plate"&&s.phase==="quiet"){
      s.phase="waiting";return "clang";
    }
    if(kind==="retreat"&&s.phase==="close"){
      s.phase="waiting";return "retreated";
    }
    if(kind==="approach"&&s.phase==="waiting"){
      if(!sheltered(d,s.cart)){s.phase="quiet";return "flinch";}
      s.phase="close";return "covered";
    }
    if(kind==="take"&&s.phase==="close"&&sheltered(d,s.cart)){
      s.phase="filed";return "kept";
    }
    return "ignore";
  }
  return Object.freeze({room,returnRoom,cartZ,reachZ,linked,fresh,carton,listener,entrance,stride,reach,sheltered,restore,act});
})(typeof module!=="undefined"&&module.exports?require("./UnderShelfGeometry"):UnderShelfGeometry);
if(typeof module!=="undefined"&&module.exports)module.exports=UnderShelf;
