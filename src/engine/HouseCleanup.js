"use strict";
/* The room never changes while you're watching. Only designated scenery can be moved. */
const HouseCleanup=(()=>{
 const key="service-floor-cleanup", rooms=Object.freeze(["reelbooth","reelbay","dryingservice","rainarchive"]);
 const clean=(r,flags)=>rooms.includes(r)&&flags?.[key]?.[r]==="wiped";
 const elapsed=n=>Number.isFinite(n)&&n>=0;
 function travel(st,to,beat=17000){
  if(to===st.room||!st.flags||!elapsed(st.playMs)||!elapsed(beat)||beat===0)return false;
  const raw=st.flags[key], next={};
  for(const id of rooms)if(raw?.[id]==="wiped"||elapsed(raw?.[id]))next[id]=raw[id];
  let changed=false;
  if(rooms.includes(st.room)&&next[st.room]!=="wiped"){
    next[st.room]=st.playMs+beat;changed=true;
  }
  if(rooms.includes(to)&&elapsed(next[to])){
    if(st.playMs>=next[to])next[to]="wiped";else delete next[to];
    changed=true;
  }
  if(changed)st.flags[key]=next;
  return changed;
 }
 return {key,rooms,travel,clean};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HouseCleanup;
