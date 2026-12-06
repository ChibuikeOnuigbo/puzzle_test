"use strict";
const BacklitAlibiRoom=((M,A)=>{
 const here=()=>State.get().room,seed=()=>State.get().counts.code,owns=id=>id===M.room;
 const available=()=>State.flag("fullSurvey")===true&&StilledReelRoom.available()&&StilledReelRoom.done()&&!State.get().finalOpen;
 const linked=(a,b)=>M.linked(a,b,available());
 const listed=()=>available()?[M.room]:[];
 const read=()=>M.session(seed(),State.flag(M.key));
 const done=()=>read().s.filed;
 const objective=()=>owns(here())&&!done()?"Match the shadows to the witness marks":null;
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Backlit Alibi</h3><p>The recreated shadows show there were two people in the relay bay. Someone scraped the outline of the second pair of shoulders off the paper.</p></section>':"";
 const hints=[
   "The broken and dotted outlines are scratched into the receiving screen. Switch on the trolley lamp and compare them to the cast shapes.",
   "The two handles move the separate iron forms. Sliding the lamp moves both shadows, more for the form nearest it.",
   "When both hard edges sit on their own marks, expose the plate and take the witness."
 ];
 const scene=hs=>A.scene(read(),hs,Settings.get("quality"));
 const preview=()=>A.scene(M.session(seed()),()=>"",Settings.get("quality"),true);
 const fromBay=hs=>available()?{art:A.turnSign(),hot:A.enter(hs)}:{art:"",hot:""};
 function go(r){if(linked(here(),r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);}
 const cues={lamp:"Two shadows. They only recorded one of us.",
   dark:"The lamp is still off.",blur:"The edges still don’t match the scrape marks.",
   print:"There. Two shoulders, clear as day.",filed:"A second person crossed the bay. The reel left them out."};
 function use(id){
   if(!owns(here())||Popups.count()||Rooms.transitioning())return;
   const g=read(),result=M.act(g,id);
   if(!result)return;
   if(["lamp","moved","print","filed"].includes(result)){
     const old=document.activeElement?.dataset?.hs;
     State.setFlag(M.key,g.s);Rooms.render();if(result==="moved")RoomFeedback.clear();
     if(result==="print"){AudioM.woodCatch();document.querySelector('[data-hs="ba-take"]')?.focus({preventScroll:true});}
     else if(result==="filed"){
       AudioM.discover();State.logEvent("survey","Filed the second silhouette in the Alibi");
       document.querySelector('[data-hs="ba-out"]')?.focus({preventScroll:true});Game.refreshHUD();
     }else{
       AudioM.woodCatch();if(old)document.querySelector('#hotspots [data-hs="'+old+'"]')?.focus({preventScroll:true});
     }
   }
   if(cues[result])RoomFeedback.show(cues[result]);
 }
 function openNative(){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   return BacklitAlibiNative.open(read(),State.flag("backlit-walk-pose"),(s,result)=>{
     State.setFlag(M.key,s);
     if(result==="filed"){State.logEvent("survey","Filed the second silhouette in the Alibi");AudioM.discover();}
     else AudioM.woodCatch();
   },(pose,crossed,lost)=>{
     if(lost){RoomFeedback.show("3D closed. The lamp and plate keep their settings.");return;}
     if(crossed){State.setFlag("backlit-walk-pose",null);go(M.home);}
     else{State.setFlag("backlit-walk-pose",pose);Rooms.render();Game.refreshHUD();}
   },cues);
 }
 const actions={"ba-in":()=>go(M.room),"ba-out":()=>go(M.home),"ba-world":openNative,
   ...Object.fromEntries(["a","b","lamp","expose","take","arm"].map(id=>["ba-"+id,()=>use(id)]))};
 return {owns,available,linked,listed,objective,journal,hints,scene,preview,fromBay,actions};
})(BacklitAlibi,BacklitAlibiArt);
