/* The House may reset only the listed, optional props. No inventory, room graph,
   movement, awareness, achievement or clue writes belong in this module. */
"use strict";
const HouseReactions=(()=>{
 const room="frontbedroom";
 const catalog=Object.freeze({
   sash:Object.freeze({flag:"frontSashOpen",anim:"front-sash",warn:17000,act:34000,delayAway:false,
     note:"The front bedroom sash pulled itself shut."}),
   drawer:Object.freeze({flag:"bedside-drawer",anim:"bedside-drawer",warn:11000,act:27000,delayAway:true,
     note:"The front bedroom drawer slid home."}),
 });
 function key(id){return "small-house-reaction-"+id;}
 function model(spec,data,now,near){
   if(!data||!Number.isFinite(data.since)||data.since>now)return "idle";
   if(now-data.since<spec.warn)return "held";
   if(now-data.since<spec.act)return "warning";
   if(near&&(spec.delayAway||!Number.isFinite(data.warningAt)||now-data.warningAt<spec.act-spec.warn))return "warning";
   return "corrected";
 }
 function toggle(id,open){
   const spec=catalog[id];
   if(!spec||State.get().room!==room)return;
   State.logTime();
   State.setFlag(key(id),open?{since:State.get().playMs,phase:"held"}:false);
 }
 function phase(id){
   const spec=catalog[id];
   if(!spec)return "idle";
   const record=State.flag(key(id));
   return State.flag(spec.flag)?(record?.phase||"idle"):"idle";
 }
 function tick(){
   if(document.hidden||Rooms.transitioning()||Popups.count()||CampaignWing.isOpen())return;
   if(!Object.keys(catalog).some(id=>State.flag(key(id))))return;
   State.logTime();
   const {room:here,playMs:now}=State.get(),near=here===room;
   let redraw=false;
   for(const [id,spec] of Object.entries(catalog)){
     const record=State.flag(key(id));
     if(!record)continue;
     if(!State.flag(spec.flag)){State.setFlag(key(id),false);continue;}
     const next=model(spec,record,now,near);
     if(next==="idle"){State.setFlag(key(id),false);continue;}
     if(next===record.phase)continue;
     if(next==="warning"){
       State.setFlag(key(id),{since:record.since,phase:"warning",warningAt:now});
       if(near){redraw=true;id==="sash"?AudioM.creakDoor():AudioM.woodCatch();}
     }
     if(next==="corrected"){
       State.setFlag(key(id),false);
       State.setFlag(spec.flag,false);
       State.logEvent("house",spec.note);
       if(near){RoomArt.trigger(spec.anim);AudioM.close();redraw=true;}
     }
   }
   if(redraw)Rooms.render();
 }
 function warning(id){
   if(phase(id)!=="warning")return "";
   if(id==="sash"){
     return `<g data-house-prop-warning="sash" pointer-events="none" aria-hidden="true">
       <path d="M893 335h79l-15 10h-47Zm12 12h40l-11 3h-23Z" fill="#93b0bc" fill-opacity=".53"/>
       <path d="M904 340h53m-47 5h30" stroke="#bfced0" stroke-opacity=".56" fill="none"/>
       <path d="M925 331l-6 13m22-15-6 14" stroke="#a1b6bd" stroke-width="1.4" opacity=".54"/>
     </g>`;
   }
   return `<g data-house-prop-warning="drawer" pointer-events="none" aria-hidden="true">
     <path d="M825 485h28m-31 2h35" stroke="#c79e6b" stroke-width="1.25" opacity=".56"/>
     <path d="M820 487l-3 3m43-3 3 3" stroke="#818074" stroke-width="1.15" opacity=".7"/>
   </g>`;
 }
 return {catalog,model,toggle,phase,tick,warning};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HouseReactions;
