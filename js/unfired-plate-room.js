/* Main Survey evidence for a new campaign, optional for older surveys.
 * No key or paper changes the Transfer Landing's ordinary stair. */
"use strict";
const UnfiredPlateRoom=((M,A)=>{
 const here=()=>State.get().room;
 const e=()=>M.edition(State.get().counts.code);
 const read=()=>M.init(e(),State.flag(M.key));
 const owns=r=>M.rooms.includes(r);
 const enabled=()=>State.flag("fullSurvey")===true&&SurveyHandoff.done();
 const pending=()=>State.flag("unfiredPlateRequired")===true&&enabled()&&!read().filed;
 const linked=(from,to)=>(enabled()||owns(from))&&M.linked(from,to);
 const listed=()=>enabled()||owns(here())?M.rooms:[];
 const objective=()=>owns(here())&&!read().filed?"Recover the cold press’s original transfer":null;
 const story="The dry service plate left a chalk impression before the recorder called the range lit. The copied dispatch borrowed the clerk’s time as well as her name.";
 const receipt=()=>read().filed?"<p>"+story+"</p>":"";
 const journal=()=>read().filed?'<section class="investigation-journal"><h3>The Unfired Plate</h3>'+receipt()+'</section>':"";
 const hints=[
   "Two old foot marks are still on the soot rubbing. Note where each sits around the upright seam.",
   "Find the trivet whose feet can occupy both marks. The quarter-turn handle moves its whole body, not the marked positions one at a time.",
   "Slide a wedge under the cradle until the bubble is stable in the centre. Then pull the press and keep its impression."
 ];
 const replies={take:"The marks underneath are still sharp.",empty:"The range is bare.",
   feet:"A foot rides over the lip. It won’t take an even print.",
   tilt:"The plate drifts against the stop.",press:"The chalk takes the whole stamp.",
   filed:"The plate was cold when they copied it."};
 function go(to){if(linked(here(),to)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(to);}
 function press(id,n){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   const s=read(),result=M.act(e(),s,here(),id,n);
   if(!result)return;
   if(result!=="empty"){
     State.setFlag(M.key,s);
     if(result==="filed"){State.setCheckpoint(story);State.logEvent("survey","Recovered the original cold service impression");}
     if(result==="filed"||result==="press")AudioM.discover();else AudioM.woodCatch();
     Rooms.render();Game.refreshHUD();
     if(!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
       const prop=document.querySelector("#scene-holder [data-unfired-mounted]");
       if(prop&&["turn","wedge","tilt","feet"].includes(result)){
         prop.style.transformBox="fill-box";prop.style.transformOrigin="center";
         prop.animate([{transform:result==="turn"?"rotate(-5deg)":"rotate(1.8deg)"},{transform:"none"}],
           {duration:215,easing:"cubic-bezier(.24,.64,.34,1)"});
       }
     }
   }
   if(replies[result])RoomFeedback.show(replies[result]);
 }
 const dressKey="unfired-room-dressings-v1";
 const dressing={
   [M.bay]:"They swept the floor, but not under the stand.",
   [M.rack]:"Someone wrapped the sharp edges in the dishcloth.",
   [M.press]:"A cuff print in the press oil. Someone leaned over this."
 };
 const dressingUsed=r=>State.flag(dressKey)?.[r]===true;
 function touchDressing(){
   const room=here(),line=dressing[room];
   if(!line||dressingUsed(room)||Rooms.transitioning()||Popups.count())return;
   State.setFlag(dressKey,{...State.flag(dressKey),[room]:true});
   AudioM.woodCatch();
   Rooms.render();
   RoomFeedback.show(line);
 }
 const actions={"unfired-dressing":touchDressing,"unfired-entry":()=>go(M.bay),"unfired-turn":()=>press("turn",1),"unfired-press":()=>press("press"),
   "unfired-take-print":()=>press("take-print"),
   ...Object.fromEntries([0,1,2].flatMap(i=>[["unfired-take-"+i,()=>press("take",i)],["unfired-wedge-"+i,()=>press("wedge",i)]])),
   ...Object.fromEntries([M.home,...M.rooms].map(id=>["unfired-to-"+id,()=>go(id)]))};
 const entry=hs=>enabled()?A.floorEntry(hs):{art:"",hit:""};
 const scene=r=>hs=>A.render(r,read(),e(),hs,Settings.get("quality"),false,dressingUsed(r));
 const preview=r=>()=>A.render(r,read(),e(),()=>"",Settings.get("quality"),true,dressingUsed(r));
 return {owns,enabled,pending,linked,listed,objective,hints,receipt,journal,actions,entry,scene,preview};
})(UnfiredPlate,UnfiredPlateArt);
