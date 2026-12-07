"use strict";
const ReturnTicketRoom=((M,A)=>{
 const here=()=>State.get().room,state=()=>M.normalize(State.flag(M.key));
 const edition=()=>M.edition(State.get().counts.code);
 const active=()=>!Rooms.transitioning()&&!Popups.count();
 const scene=hs=>A.render(Settings.get("quality"),state(),edition(),hs);
 const preview=()=>A.render(Settings.get("quality"),state(),edition(),()=>"",true);
 const linked=(a,b,available)=>a===M.parent&&b===M.room?available:a===M.room&&b===M.parent;
 const objective=()=>here()===M.room&&!state().filed?"Find the original return ticket":null;
 const hints=["The brass die has real openings. The spots printed on the three tickets look the same.",
  "Seat each ticket under the lamp. Compare where the light passes to the holes in the brass.",
  "Use the lower checking slot while the matching ticket is mounted."];
 const journal=()=>state().filed?'<section class="investigation-journal"><h3>The Original Return</h3><p>Only one ticket was really punched. The other arrivals were copied to keep a seat open for someone who did not return.</p></section>':"";
 function move(b){if(active())Rooms.goto(b);}
 function act(op,i){
  if(!active()||here()!==M.room)return;
  const s=state(),result=M.step(s,edition(),op,i);
  if(!result){if(op==="recover")RoomFeedback.show(s.card===null?"Nothing is seated.":"I can’t see through it.");return;}
  if(result==="copy"){RoomFeedback.show("Ink where the die should cut.");AudioM.woodCatch();return;}
  const key=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
  State.setFlag(M.key,s);RoomFeedback.clear();
  if(!Rooms.redrawParts(here(),["ot-live","hotspots"],scene))Rooms.render();
  Game.refreshHUD();
  if(key&&result!=="filed")document.querySelector('#scene-holder>svg>#hotspots [data-hs="'+key+'"]')?.focus({preventScroll:true});
  if(result==="filed"){
   State.logEvent("survey","Recovered the only ticket the recorder had actually punched");
   AudioM.discover();
   Puzzles.paperPopup("ONE RETURN",'<p>I kept stamping copies so the recorder would leave the seat empty. Only yours went through the die. Turn the clock toward the wall before you leave.</p><p><em>Mara</em></p>');
  }else AudioM.woodCatch();
 }
 const actions={"ot-entry":()=>move(M.room),"ot-back":()=>move(M.parent),"ot-lamp":()=>act("lamp"),
  "ot-recover":()=>act("recover"),...Object.fromEntries([0,1,2].map(i=>["ot-seat-"+i,()=>act("seat",i)]))};
 return Object.freeze({actions,state,scene,preview,linked,objective,hints,journal});
})(ReturnTicket,ReturnTicketArt);
