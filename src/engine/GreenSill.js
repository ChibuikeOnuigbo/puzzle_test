/* The observed lintel cannot move. The path home is never part of the shift. */
"use strict";
const GreenSill = (() => {
  const home="rainbench",court="greensill",bay="sillalcove",witness="sillwitness";
  const key="green-sill", sideName=["left","right"], owns=id=>[court,bay,witness].includes(id);
  const edge=(id,from,to)=>({id,from,to});
  const door=i=>"aperture-"+sideName[i];
  const startingSide=seed=>Number.isSafeInteger(+seed)?Math.abs(+seed)%2:0;
  const side=(seed,s)=>startingSide(seed)^Number(s.shifted===true);
  function plan(seed,s,Director){
    return new Director({
      rooms:[home,court,bay,witness],start:court,exit:home,
      critical:[{id:"witness-slate",room:witness}],
      edges:[edge("way-home",court,home),edge("wash-bay",court,bay),edge(door(side(seed,s)),court,witness)]
    });
  }
  function turn(seed,s,observer,Director){
    if(s.shifted===true||observer!==bay)return null;
    const i=side(seed,s), live=plan(seed,s,Director);
    const result=live.tryShift({remove:[door(i)],add:[edge(door(1-i),court,witness)],trigger:"lookAway"},
      {playerRoom:observer,solved:[],preservedRooms:[court,bay]});
    return result.ok?{...s,shifted:true}:null;
  }
  function dog(seed,s,i){
    if(s.shifted!==true||i!==side(seed,s)||s.braced===true)return null;
    return {...s,braced:true};
  }
  const canCross=(s)=>s.shifted===true&&s.braced===true;
  function linked(from,to,s,available){
    if(from===court&&to===home||from===bay&&to===court||from===witness&&to===court)return true;
    if(from===court&&to===bay)return true;
    return !!(available&&(from===home&&to===court||from===court&&to===witness&&canCross(s)));
  }
  return {home,court,bay,witness,key,sideName,owns,side,door,turn,dog,canCross,plan,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=GreenSill;
