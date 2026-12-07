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
 const shedProof=Object.freeze({room:"rainarchive",ajar:"rain-shed-proof-raised",due:"rain-shed-proof-away",
   closed:"rain-shed-proof-settled",noticed:"rain-shed-proof-reset-noticed"});
 const stageCloth=Object.freeze({room:"scenerydock",ajar:"scenery-canvas-raised",due:"scenery-canvas-away",
    closed:"scenery-canvas-folded",noticed:"scenery-canvas-noticed"});
 const galleryRag=Object.freeze({room:"audiencegallery",ajar:"gallery-rag-up",due:"gallery-rag-away",
    closed:"gallery-rag-turned",noticed:"gallery-rag-noticed"});
 const liftRag=Object.freeze({room:"nellwork",ajar:"nell-lift-rag-raised",due:"nell-lift-rag-away",
   closed:"nell-lift-rag-folded",noticed:"nell-lift-rag-noticed"});
 function repairOnTravel(st,to,beat,prop){
   const flags=st.flags;
   if(st.room===prop.room&&flags[prop.ajar]===true){
     flags[prop.due]=st.playMs+beat;return true;
   }
   if(to!==prop.room||!elapsed(flags[prop.due]))return false;
   if(flags[prop.ajar]===true&&st.playMs>=flags[prop.due]){
     flags[prop.ajar]=false;flags[prop.closed]=true;
   }
   delete flags[prop.due];return true;
 }
 function travel(st,to,beat=17000){
  if(to===st.room||!st.flags||!elapsed(st.playMs)||!elapsed(beat)||beat===0)return false;
  const raw=st.flags[key], next={};
  for(const id of rooms)if(raw?.[id]==="wiped"||elapsed(raw?.[id])||(reactiveRoom(id)&&raw?.[id]==="disturbed"))next[id]=raw[id];
  const drawerChanged=repairOnTravel(st,to,beat,drawer),clothChanged=repairOnTravel(st,to,beat,stageCloth),ragChanged=repairOnTravel(st,to,beat,galleryRag),proofChanged=repairOnTravel(st,to,beat,shedProof),liftChanged=repairOnTravel(st,to,beat,liftRag);
  let changed=false;
  if(rooms.includes(st.room)&&next[st.room]!=="wiped"&&(!reactiveRoom(st.room)||next[st.room]==="disturbed")){
    next[st.room]=st.playMs+beat;changed=true;
  }
  if(rooms.includes(to)&&elapsed(next[to])){
    if(st.playMs>=next[to])next[to]="wiped";else if(reactiveRoom(to))next[to]="disturbed";else delete next[to];
    changed=true;
  }
  if(changed)st.flags[key]=next;
  return changed||drawerChanged||clothChanged||ragChanged||proofChanged||liftChanged;
 }
 return {key,rooms:autoRooms,activeRooms:Object.freeze([...rooms,stageCloth.room,galleryRag.room,liftRag.room]),travel,clean,disturbed,disturb,drawer,shedProof,stageCloth,galleryRag,liftRag};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HouseCleanup;
