"use strict";
const KeeperBoltRoom=(()=>{
 const K=KeeperBolt,A=KeeperBoltArt,court="servicecourt",key="keeper-bolt";
 const here=()=>State.get().room;
 const owns=r=>r===K.bench||r===K.rear;
 const available=()=>UnderpaintRoom.enabled()&&UnderpaintRoom.courtProof()&&!ReturnDelivery.active();
 const linked=(a,b)=>(a===K.bench&&b===court)||(a===K.rear&&b===K.bench)||
   available()&&(a===court&&b===K.bench||a===K.bench&&b===K.rear);
 const listed=()=>available()?[K.bench,K.rear]:[];
 const edition=()=>K.edition(State.get().counts.code);
 const state=()=>K.restore(State.flag(key),edition());
 const objective=()=>owns(here())&&!state().filed?"Read the wear on the keeper’s old bolt jig":null;
 const hints=[
   "The working face has one rail worn bright. The other two show only short scratches.",
   "At the back, the brass crescent held the tapered end. Walking back around reverses your left and right.",
   "Seat the bar on the worn rail. Turn its tapered end to the side that meets the crescent, then draw the bar."
 ];
 const receipt=()=>Survey.enabled()&&state().filed
   ? '<details class="work-records" data-keeper-receipt><summary>Etta’s witness slip</summary><p>The office copy kept the bolt shut. Etta saw it slide and led Mara through while the glass still showed an empty doorway.</p></details>'
   : "";
 const journal=()=>state().filed?'<section class="investigation-journal"><h3>The Keeper’s Bolt</h3><p>Etta let the recording see a bar crossing an empty frame, not the person beside it. The slip records her taking Mara past the keeper while the copy still held the room shut.</p></section>':"";
 function go(room){
   if(!linked(here(),room)||Rooms.transitioning()||Popups.count())return;
   if(room===K.rear){
     const e=edition(),s=K.restore(State.flag(key),e);
     if(K.act(s,e,room,"see")==="seen")State.setFlag(key,s);
   }
   Rooms.goto(room);
 }
 function use(kind,value){
   if(!available()||!owns(here())||Rooms.transitioning()||Popups.count())return;
   const e=edition(),s=K.restore(State.flag(key),e),r=K.act(s,e,here(),kind,value);
   if(r==="ignore")return;
   const notes={noseat:"The bar isn’t seated.",unseen:"There’s a stop on the other face. I haven’t seen where it catches.",
     jam:"It drags in that rail.",reversejam:"The thick end hits the shoulder.",release:"The bar travels. Something slips out beneath it.",filed:"Etta passed by while the glass was looking at the iron."};
   if(r==="filed"){State.logEvent("survey","Filed Etta’s witness to the false closed frame");AudioM.discover();}
   else AudioM.woodCatch();
   if(!["noseat","unseen","jam","reversejam"].includes(r)){State.setFlag(key,s);Rooms.render();Game.refreshHUD();}
   if(notes[r])RoomFeedback.show(notes[r]);
 }
 const actions={"kb-enter":()=>go(K.bench),"kb-back":()=>go(here()===K.rear?K.bench:court),
   "kb-shelf":()=>UnderShelfRoom.enter(),
   "kb-rear":()=>go(K.rear),"kb-reverse":()=>use("reverse"),"kb-draw":()=>use("draw"),"kb-take":()=>use("take"),
   ...Object.fromEntries(K.names.map((_,i)=>["kb-rail"+i,()=>use("rail",i)]))};
 function enterArt(hs){
   if(!available())return {art:"",hot:""};
   return {art:'<g id="v_kb-entry"><path d="M799 520l112-37 22 11-115 41Z" fill="#554741" stroke="#2b2930" stroke-width="2"/><path d="M817 524l82-29" stroke="#b3916d" opacity=".6" fill="none"/><path d="M901 489l-6-16m8 14 16 3" stroke="#8d6958" stroke-width="2" fill="none"/></g>',
     hot:hs("kb-enter",796,460,135,81,"Follow the service mark to the keeper’s bench","v_kb-entry")};
 }
 return {owns,linked,listed,available,objective,hints,journal,receipt,actions,enterArt,
   scene:hs=>A.scene(here(),state(),edition(),hs,Settings.get("quality")),
   preview:r=>A.scene(r,K.fresh(),edition(),()=>"",Settings.get("quality"),true)};
})();
