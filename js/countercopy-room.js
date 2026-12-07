/* The transfer belongs to the room. A failed pull is not a lost item. */
"use strict";
const CountercopyRoom=((C,A)=>{
 const here=()=>State.get().room,edition=()=>C.edition(State.get().counts.code);
 const available=()=>State.flag("fullSurvey")===true&&(C.owns(here())||DutyGearRoom.listed().includes(C.home));
 const linked=(a,b)=>C.linked(a,b,available());
 const listed=()=>available()?[C.room,C.bay]:[];
 const read=e=>C.restore(State.flag(C.key),e);
 const go=r=>{if(linked(here(),r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);};
 const entry=hs=>available()?hs("cp-in",1181,514,79,89,"Turn right into the letter copying room"):"";
 let last=null;
 const scene=room=>hs=>{const e=edition();return A.render(room,read(e),e,last,Settings.get("quality"),hs,false,Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches);};
 const preview=room=>()=>{const e=edition();return A.render(room,read(e),e,null,Settings.get("quality"),()=>"",true);};
 const objective=()=>C.owns(here())&&!read(edition()).read?"Recover the letter before it was struck out":null;
 const hints=[
  "The cloth in the wetting alcove kept a sample from the first copy. Match the fibers before comparing the two marks.",
  "The wetting well changes how far the stain creeps. The roller pressure sets the pressed line’s width.",
  "The sample's long grooves have three stops. Match where its stain and its pressed line finish. Turn the clean copy over."
 ];
 const journal=()=>read(edition()).read?'<section class="investigation-journal"><h3>The Countercopy</h3><p>Etta stood at the north window and saw which families came home. The part of her letter ordering a second headcount was struck through on the posted original.</p></section>':"";
 const feedback={
  empty:"There’s nothing under the roller.",surface:"It beads on these fibers.",dry:"It stops before the mark.",washed:"The ink’s bleeding through.",
  pale:"I can barely make out the line.",crushed:"The roller flattens the impression.",copy:"The copy held. I can read it from the back."
 };
 function act(id,value){
  if(here()!==C.room||Rooms.transitioning()||Popups.count())return;
  const e=edition(),s=read(e),result=C.act(s,e,id,value);
  if(!result)return;
  const was=document.activeElement,focused=was?.matches(":focus-visible"),previous=was?.dataset?.hs;
  last=id==="pull"?{result,imprint:C.imprint(e,s.stock,s.wet,s.load)}:null;
  State.setFlag(C.key,s);
  Rooms.render();Game.refreshHUD();RoomFeedback.clear();
  AudioM[result==="read"?"pickup":"woodCatch"]();
  if(feedback[result])RoomFeedback.show(feedback[result]);
  if(result==="read"){
   State.logEvent("survey","Recovered the unredacted counterpart to Etta’s letter");
   Puzzles.paperPopup("ETTA’S LETTER","<p>I stood at the north window and counted them coming home. Count them again, by name. The House is counting the doors.</p><p><em>Etta</em></p>");
  }else if(previous&&focused){
   const target=result==="copy"?"cp-flip":previous;
   document.querySelector('#scene-holder #hotspots [data-hs="'+target+'"]')?.focus({preventScroll:true});
  }
 }
 const actions={"cp-in":()=>go(C.room),"cp-out":()=>go(C.home),"cp-bay":()=>go(C.bay),"cp-back":()=>go(C.room),
  "cp-pull":()=>act("pull"),"cp-flip":()=>act("flip")};
 for(const k of ["wet","stock","load"])for(const i of C.ids)actions["cp-"+k+"-"+i]=()=>act(k,i);
 function mount(room){if(room!==C.room)last=null;}
 return {owns:C.owns,linked,listed,entry,scene,preview,objective,hints,journal,actions,mount};
})(Countercopy,CountercopyArt);
