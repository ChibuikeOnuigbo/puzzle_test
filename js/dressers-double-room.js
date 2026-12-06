"use strict";
const DressersDoubleRoom=(()=>{
 const D=DressersDouble,A=DressersDoubleArt,key="dressers-double";
 let busy=0;
 const here=()=>State.get().room;
 const edition=()=>D.edition(State.get().counts.code);
 const state=()=>D.restore(State.flag(key),edition());
 const available=()=>UnheardFloorRoom.enabled()&&UnheardFloorRoom.done()&&!State.get().ending;
 const linked=(a,b)=>D.linked(a,b,available());
 const listed=()=>available()||D.owns(here())?D.rooms:[];
 const permitted=()=>!Rooms.transitioning()&&!Popups.count();
 const objective=()=>D.owns(here())&&!state().filed?"Recover the original dress list":null;
 const hints=[
   "Check the two open side rooms. The gouged mark shows where the upper shoe lifts. In the sorting niche the carbon dips to a different mark.",
   "The tall trace on the upper cam goes to the shoe’s mark. Set the short trace on the lower cam to the other mark. Face the lower plate’s little rivet the same way as the keeper in the sorting niche.",
   "Turn the crank. Pull a spoiled sheet out of the return tray to try again. If the sheet lies flat, take it."
 ];
 const journal=()=>state().filed?'<section class="investigation-journal"><h3>The Dresser’s Double</h3><p>The original list puts Nell’s coat and name on two hooks. She was entered a second time as her own replacement. The porter circled the real arrival and kept the sheet out of the office’s reach.</p></section>':"";
 const notes={
   look:"I’ve only seen part of the feed path.",
   "crease-loft":"The shoe pressed down too early.",
   "crease-floor":"The carbon caught on the lower lip.",
   "catch-backs-out":"The rivet was on the wrong side of the catch.",
   intact:"The sheet came through whole.",
   cleared:"The tray slides free.",
   filed:"Her own replacement. They put the same name on both hooks."
 };
 function focus(name){
   if(name)document.querySelector('#hotspots [data-hs="'+name+'"]')?.focus({preventScroll:true});
 }
 function go(to){
   if(!permitted())return;
   const from=here(),s=state();
   if(!D.visit(s,from,to,available()))return;
   if(D.owns(to))State.setFlag(key,s);
   busy=0;Rooms.goto(to);
 }
 function action(id){
   if(!permitted()||performance.now()<busy)return;
   const from=here(),s=state(),e=edition(),old=document.activeElement?.dataset.hs,quality=Settings.get("quality");
   const res=D.act(s,e,from,id);
   if(res==="ignore")return;
   if(res==="look"){RoomFeedback.show(notes.look);return;}
   State.setFlag(key,s);
   Rooms.render();Game.refreshHUD();
   const fallback=id==="clear"?"dd-feed":id==="take"?"dd-out":id==="feed"?(res==="intact"?"dd-take":"dd-clear"):null;
   focus(old&&fallback?fallback:old);
   if(id==="feed"||id==="high"||id==="low"||id==="reverse"){
     const host=document.querySelector("#scene-holder #v_dd-rig");
     if(A.animate(host,s,e,quality,res,()=>here()===D.hub))busy=performance.now()+(id==="feed"?1085:215);
     AudioM.woodCatch();
   }else if(res==="filed"){
     State.logEvent("survey","Kept Nell’s original list from the dresser");
     AudioM.discover();
   }else if(res==="cleared")AudioM.woodCatch();
   if(notes[res])RoomFeedback.show(notes[res]);
 }
 const trace=()=>{
   if(!permitted())return;
   if(here()===D.upperRoom)RoomFeedback.show("The gouged station is where the shoe has to lift.");
   if(here()===D.lowerRoom)RoomFeedback.show("The old carbon dips under that little rivet.");
 };
 const actions={"dd-entry":()=>go(D.hub),"dd-out":()=>go(D.home),"dd-back":()=>go(D.hub),
   "dd-shoe":()=>go(D.upperRoom),"dd-sort":()=>go(D.lowerRoom),"dd-trace":trace,
   ...Object.fromEntries(["high","low","reverse","feed","clear","take"].map(id=>["dd-"+id,()=>action(id)]))};
 return {available,linked,listed,owns:D.owns,objective,hints,journal,actions,
   openFromNative(){if(here()===D.home&&available())go(D.hub);},
   scene:hs=>A.scene(here(),state(),edition(),hs,Settings.get("quality")),
   preview:room=>A.scene(room,D.fresh(),edition(),()=>"",Settings.get("quality"),true)};
})();
