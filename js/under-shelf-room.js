"use strict";
const UnderShelfRoom=(()=>{
 const K=UnderShelf,A=UnderShelfArt,G=UnderShelfGeometry,key="under-shelf";
 let rollFrom=null,emerge=false;
 const here=()=>State.get().room;
 const owns=r=>r===K.room;
 const available=()=>KeeperBoltRoom.available();
 const linked=(from,to)=>K.linked(from,to,from===K.returnRoom&&available());
 const listed=()=>available()?[K.room]:[];
 const layout=()=>G.layout(State.get().counts.code);
 const state=()=>K.restore(State.flag(key),layout());
 const hints=[
   "The bolts on the floor are cart stops. The bright rails lead to the gap the creature uses. They aren’t the same track.",
   "Press the spring plate from the edge of the room. Look where the crawler stops, then look at the sleeve.",
   "Put the cloth between its eyes and the sleeve, not necessarily right in front of the low gap."
 ];
 const objective=()=>owns(here())&&state().phase!=="filed"?"Reach the pressure sleeve without being seen":null;
 const journal=()=>Survey.enabled()&&state().phase==="filed"
   ? '<section class="investigation-journal"><h3>The Under-Shelf Route</h3><p>The office called the crossing an adult. The slot can barely take a trolley. Etta’s wax kept the little feet and the edge of Mara’s scarf.</p></section>' : "";
 function go(target){
   if(Rooms.transitioning()||Popups.count()||!linked(here(),target)) return;
   if(here()===K.room){
     const s=state();
     if(K.act(s,layout(),K.room,"retreat")==="retreated")State.setFlag(key,s);
   }
   Rooms.goto(target);
 }
 function use(kind,choice){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   const d=layout(),s=state(),previous=s.cart,out=K.act(s,d,here(),kind,choice);
   if(out==="ignore")return;
   const notes={
     rolled:"The cloth drops almost to the floor.",
     clang:"I heard claws under the shelf.",
     flinch:"It saw my ankles. Back.",
     covered:"The cloth blocks its view. The sleeve is within reach.",
     retreated:"The cart’s still there.",
     kept:"Tiny feet. Mara’s scarf. The office called that a person."
   };
   State.setFlag(key,s);
   if(out==="clang"||out==="flinch")AudioM.woodCatch();
   if(out==="kept"){State.logEvent("survey","Filed Etta’s pressure wax from under the shelf");AudioM.discover();}
   rollFrom=out==="rolled"?previous:null;
   emerge=out==="clang";
   try { Rooms.render(); } finally { rollFrom=null;emerge=false; }
   Game.refreshHUD();
   if(out!=="rolled")RoomFeedback.show(notes[out]);
 }
 const actions={"us-out":()=>go(K.returnRoom),"us-plate":()=>use("plate"),"us-approach":()=>use("approach"),
   "us-retreat":()=>use("retreat"),"us-take":()=>use("take"),
   ...Object.fromEntries(G.rails.map((_,i)=>["us-cart"+i,()=>use("cart",i)]))};
 return {owns,available,linked,listed,objective,hints,journal,actions,enter:()=>go(K.room),
   scene:hs=>A.scene(state(),layout(),hs,Settings.get("quality"),false,rollFrom,emerge),
   preview:()=>A.scene(K.fresh(),layout(),()=>"",Settings.get("quality"),true)};
})();
