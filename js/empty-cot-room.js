"use strict";
const EmptyCotRoom=((C,A)=>{
 const here=()=>State.get().room,seed=()=>State.get().counts.code;
 const available=()=>State.flag("fullSurvey")===true&&(State.flag("green-sill")?.braced===true||C.owns(here()));
 const linked=(a,b)=>C.linked(a,b,available());
 const edition=()=>C.edition(seed());
 const read=()=>C.restore(State.flag(C.key),edition());
 const ready=room=>room===here()&&!Rooms.transitioning()&&!Popups.count();
 const go=target=>{if(ready(here())&&linked(here(),target))Rooms.goto(target);};
 const listed=()=>available()?[C.ward,C.bay]:[];
 const ward=hs=>A.ward(edition(),read(),hs,Settings.get("quality"),false,RoomArt.consume("cot-fold")
   &&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches);
 const wash=hs=>A.wash(edition(),hs,Settings.get("quality"));
 const preview=room=>()=>room===C.bay?A.wash(edition(),()=>"",Settings.get("quality"),true):
   A.ward(edition(),read(),()=>"",Settings.get("quality"),true);
 const entry=hs=>available()?hs("cot-in",22,522,80,96,"Turn left into the cot ward"):"";
 const objective=()=>C.owns(here())&&!read().filed?"Find out why they left a bed on the list":null;
 const hints=[
  "There are two brake impressions in the wash bay. It has the same viewing direction as the row of beds.",
  "The cot must match both cuts, not just one. Only one mark has a skid coming into it.",
  "Lift that catch. The transfer order is tied to the inside of the frame."
 ];
 const journal=()=>read().filed?'<section class="investigation-journal"><h3>Under the Empty Cot</h3><p>The ward was still occupied when the transfer order told them to write it down as vacant.</p></section>':"";
 function release(i,j){
   if(!ready(C.ward))return;
   const s=read(),r=C.release(s,edition(),i,j);
   if(r==="still"){
     AudioM.woodCatch();RoomFeedback.show("It settles back against its stop.");return;
   }
   if(r!=="lifted")return;
   RoomFeedback.clear();State.setFlag(C.key,s);RoomArt.trigger("cot-fold");AudioM.woodCatch();Rooms.render();
 }
 function take(){
   if(!ready(C.ward))return;
   const s=read();
   if(!C.take(s,edition()))return;
   State.setFlag(C.key,s);State.logEvent("survey","Recovered the ward’s original transfer order");
   AudioM.pickup();Rooms.render();Game.refreshHUD();
   Puzzles.paperPopup("TRANSFER ORDER",
     "<p>Strike out the names. Leave the bed numbers.</p><p>Mara's pencil has torn the margin: <em>I counted people, not furniture.</em></p>");
 }
 const actions={"cot-in":()=>go(C.ward),"cot-out":()=>go(C.home),"cot-wash":()=>go(C.bay),"cot-back":()=>go(C.ward),"cot-paper":take};
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)actions[`cot-brake-${i}-${j}`]=()=>release(i,j);
 return {owns:C.owns,linked,listed,ward,wash,preview,entry,objective,hints,journal,actions};
})(EmptyCot,EmptyCotArt);
