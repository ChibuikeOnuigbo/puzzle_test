/* The side passage is optional. All actions are physically in the room. */
"use strict";
const ReturnShuntRoom=((M,A)=>{
 const {home,desk,east,west,cover}=M.rooms,key="return-shunt",
   owned=Object.values(M.rooms).filter(id=>id!==home),here=()=>State.get().room;
 const owns=r=>owned.includes(r),enabled=()=>State.flag("fullSurvey")===true&&LongWardRoom.done()&&!State.flag("finalOpen");
 const seed=()=>State.get().counts.code;
 let rawRef=null,codeRef=null,gameRef=null,live=null,t0=0,lastStore=0,retreat=false;
 function state(room=here()){
   const raw=State.flag(key),code=seed(),game=State.get().flags;
   if(!live||rawRef!==raw||codeRef!==code||gameRef!==game||live.room!==room){
     live=M.restore(raw,code,room);
     rawRef=raw;codeRef=code;gameRef=game;
   }
   return live;
 }
 function save(s){
   const snap={...s,runner:{...s.runner}};
   State.setFlag(key,snap);rawRef=snap;codeRef=seed();gameRef=State.get().flags;live=s;
 }
 const linked=(a,b)=>enabled()&&M.linked(state(a),a,b);
 const listed=()=>enabled()?owned.filter(r=>r!==state().gone):[];
 const objective=()=>owns(here())&&enabled()&&!state().done?"Recover the scale record and witness what returns":null;
 const hints=[
   "Walk into both bays and look at the striker mark above a scale. Wind the clockwork behind the felt.",
   "Face the instruments so neither doorway is in view. Lower the blind. In the baffle room, crouch and ring the striker matching the live bay.",
   "When weight settles on the scale, turn away and pull the counterweight to trade the bay. Bring the record out before pulling the low return handle. Compare the runner’s wrist band again, then file the impression behind the felt.",
 ];
 const note="The ward put the same person back in the missing room. The restored wrist band still carries the notch from the first scale mark. Mara recorded one worker who returned, not two people.";
 const journal=()=>state()?.done?'<section class="investigation-journal"><h3>The Return Shunt</h3><p>'+note+'</p></section>':"";
 const homeArt=()=>enabled()?FloorHatchArt.draw({id:"rs-entry",x:345,y:573,w:183,h:42,kind:"grate"}):"";
 const homeSpot=hs=>enabled()?hs("rs-entry",336,552,204,98,"Take the service hatch into the shunt works","v_rs-entry"):"";
 const go=to=>{if(linked(here(),to)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(to);};
 function onTravel(from,to){
   if(from===to||!(owns(from)||owns(to)))return;
   const s=state(from);
   if(!M.arrive(s,to))return;
   if(retreat&&to===cover){s.covered=true;retreat=false;}
   save(s);t0=0;
 }
 const lines={wound:"That spring still pulls.",hidden:"The felt swallows my breath.",lost:"The doorway didn't shut. The wall filled it.",
   lure:"It heard that.", "wrong-ring":"The footsteps turned toward the desk.",
   traded:"The weight is still on it. The room is gone.",
   lifted:"The notch is here, pressed beside the reading.",
   restored:"The band, the weight. Both came back.", "same-runner":"Same band. Same notch.",
   "keep-low":"Get behind the felt first.",observed:"I can still see the door.", "no-weight":"The scale is unloaded.",
   "leave-bay":"The returning bay is still occupied.", unready:"Something hasn't been set yet."};
 function act(verb){
   if(!owns(here())||!enabled()||Rooms.transitioning()||Popups.count())return;
   const s=state(),r=M.act(s,here(),verb,seed());
   if(r==="ignored")return;
   save(s);
   if(r==="filed"){
     AudioM.discover();State.logEvent("survey","Filed the scale record from both sides of a room trade");State.setCheckpoint(note);
     RoomFeedback.show("One worker. Two arrivals.");
   }else{
     if(["lost","traded","restored"].includes(r))AudioM.close();
     if(r==="lure"||r==="wrong-ring")verb==="cup"?AudioM.dripPlink():AudioM.tapeStart();
     if(r==="lifted")AudioM.pickup();
     if(lines[r])RoomFeedback.show(lines[r]);
   }
   Rooms.render();Game.refreshHUD();
   if((r==="hidden"||r==="clear")&&Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&
      !matchMedia("(prefers-reduced-motion: reduce)").matches){
     const folded=r==="hidden", positions=folded?[0,-39]:[-39,0];
     document.querySelector("#scene-holder [data-shunt-felt-shift]")?.animate?.(
       positions.map(x=>({transform:`translateX(${x}px)`})),{duration:300,easing:"cubic-bezier(.24,.65,.18,1)"});
   }
 }
 function hear(){
   if(here()!==desk||!state().gone||state().panel)return;
   AudioM.woodCatch();RoomFeedback.show("The wood gives no echo.");
 }
 function tick(){
   const now=performance.now(),step=t0?Math.min(.27,(now-t0)/1000):0;t0=now;
   if(!step||document.hidden||!owns(here())||!enabled()||Rooms.transitioning()
      ||Popups.count()||CampaignWing.isOpen())return;
   const from=here(),s=state(),r=M.pulse(s,seed(),step);
   if(r==="retreat"){
     save(s);retreat=true;
     const next=from===desk?cover:desk;
     Rooms.goto(next,null,null,()=>{if(next!==cover&&retreat)Rooms.goto(cover,null,null,()=>RoomFeedback.show("It lost me behind the felt."));});
     return;
   }
   if(r){
     save(s);Rooms.render();Game.refreshHUD();
     if(r==="scale-loaded"){AudioM.woodCatch();RoomFeedback.show("A heavy click from one bay.");}
     else if(r==="found-desk"){AudioM.creakDoor();RoomFeedback.show("The footsteps stopped at the desk.");}
     else if(r==="restored"){AudioM.close();RoomFeedback.show("The weight just came back.");}
   }else if(s.phase==="traded"||s.target||M.visible(s)){
     if(now-lastStore>=1100){lastStore=now;save(s);}
     if(s.phase==="traded")document.querySelector("[data-shunt-clock]")?.setAttribute("transform",`rotate(${Math.round(s.timer/M.edition(seed()).hold*180)})`);
   }
 }
 window.setInterval(tick,160);
 window.addEventListener("pagehide",()=>{if(live&&owns(here())&&gameRef===State.get().flags)save(live);});
 function walk(){
   if(!owns(here())||!enabled()||Rooms.transitioning()||Popups.count())return;
   const initial=here(),s=state();
   return ReturnShuntNative.open(s,seed(),State.flag("return-shunt-pose"),(s,event)=>{
     save(s);
     if(event==="filed"){
       State.logEvent("survey","Filed the scale record from both sides of a room trade");
       State.setCheckpoint(note);
     }
   },(v,at,passage,lost)=>{
     if(lost){
       if(owns(at)&&at!==initial){State.setRoom(at);Annex.visit(at);}
       Rooms.render();Game.refreshHUD();RoomFeedback.show("Back in the room view.");return;
     }
     if(passage===home){State.setRoom(desk);Rooms.goto(home);return;}
     State.setFlag("return-shunt-pose",v);
     if(at!==initial){State.setRoom(at);Annex.visit(at);}
     Rooms.render();Game.refreshHUD();
   });
 }
 const actions={"rs-entry":()=>go(desk),"rs-world":walk,
   ...Object.fromEntries(Object.values(M.rooms).map(r=>["rs-go-"+r,()=>go(r)])),
   ...Object.fromEntries([east,west].map(r=>["rs-hear-"+r,hear])),
   ...Object.fromEntries(["face","trip","swap","wind","hide","cup","reed","lift","return","verify","file"].map(v=>["rs-"+v,()=>act(v)]))};
 const scene=room=>hs=>A.scene(M,room,state(room),M.edition(seed()),hs,Settings.get("quality"));
 const preview=room=>()=>A.scene(M,room,{...M.restore(State.flag(key),seed(),room),covered:false,panel:false,done:true},
   M.edition(seed()),()=>"",Settings.get("quality"),true);
 return {owns,enabled,linked,listed,objective,hints,journal,homeArt,homeSpot,onTravel,actions,scene,preview};
})(ReturnShunt(HouseDirector),ReturnShuntArt);
