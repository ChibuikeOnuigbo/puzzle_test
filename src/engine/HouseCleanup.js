"use strict";
/* The room never changes while you're watching. Only designated scenery can be moved. */
const HouseCleanup=(()=>{
 const key="service-floor-cleanup",reactive=Object.freeze(["creasedpress","creasedstock"]),
  autoRooms=Object.freeze(["reelbooth","reelbay","dryingservice","rainarchive"]),rooms=Object.freeze([...autoRooms,...reactive]);
 const reactiveRoom=r=>reactive.includes(r);
 const disturbed=(r,flags)=>reactiveRoom(r)&&(flags?.[key]?.[r]==="disturbed"||elapsed(flags?.[key]?.[r]));
 function disturb(r,flags){
  if(!reactiveRoom(r)||!flags)return null;
  const safe={};
  for(const id of rooms){
   const v=flags[key]?.[id];
   if(v==="wiped"||elapsed(v)||(reactiveRoom(id)&&v==="disturbed"))safe[id]=v;
  }
  safe[r]="disturbed";return safe;
 }
 const clean=(r,flags)=>rooms.includes(r)&&flags?.[key]?.[r]==="wiped";
 const elapsed=n=>Number.isFinite(n)&&n>=0;
 const drawer=Object.freeze({room:"rainarchive",ajar:"rain-shed-drawer",due:"rain-shed-drawer-away",closed:"rain-shed-drawer-closed",
   noticed:"rain-shed-drawer-noticed"});
 function drawerOnTravel(st,to,beat){
   const flags=st.flags;
   if(st.room===drawer.room&&flags[drawer.ajar]===true){
     flags[drawer.due]=st.playMs+beat;return true;
   }
   if(to!==drawer.room||!elapsed(flags[drawer.due]))return false;
   if(flags[drawer.ajar]===true&&st.playMs>=flags[drawer.due]){
     flags[drawer.ajar]=false;flags[drawer.closed]=true;
   }
   delete flags[drawer.due];return true;
 }
 function travel(st,to,beat=17000){
  if(to===st.room||!st.flags||!elapsed(st.playMs)||!elapsed(beat)||beat===0)return false;
  const raw=st.flags[key], next={};
  for(const id of rooms)if(raw?.[id]==="wiped"||elapsed(raw?.[id])||(reactiveRoom(id)&&raw?.[id]==="disturbed"))next[id]=raw[id];
  const drawerChanged=drawerOnTravel(st,to,beat);
  let changed=false;
  if(rooms.includes(st.room)&&next[st.room]!=="wiped"&&(!reactiveRoom(st.room)||next[st.room]==="disturbed")){
    next[st.room]=st.playMs+beat;changed=true;
  }
  if(rooms.includes(to)&&elapsed(next[to])){
    if(st.playMs>=next[to])next[to]="wiped";else if(reactiveRoom(to))next[to]="disturbed";else delete next[to];
    changed=true;
  }
  if(changed)st.flags[key]=next;
  return changed||drawerChanged;
 }
 return {key,rooms:autoRooms,activeRooms:rooms,travel,clean,disturbed,disturb,drawer};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HouseCleanup;
