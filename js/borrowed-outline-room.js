/* A visual act: move under the actual lanterns, leave just one beam. */
"use strict";
const BorrowedOutlineRoom=((B,A)=>{
 let native=false;
 const here=()=>State.get().room,edition=()=>B.edition(State.get().counts.code);
 const ready=id=>id===here()&&!Rooms.transitioning()&&!Popups.count();
 const available=()=>State.flag("fullSurvey")===true&&(B.owns(here())||UnplayedNoteRoom.available());
 const linked=(a,b)=>B.linked(a,b,available());
 const listed=()=>available()?[B.room,B.wash]:[];
 const read=e=>B.restore(State.flag(B.key),e);
 const go=room=>{if(ready(here())&&linked(here(),room))Rooms.goto(room);};
 const entry=hs=>available()?hs("ol-in",21,533,82,89,"Turn left into the lantern dais"):"";
 const scene=hs=>{const e=edition();return A.scene(e,read(e),hs,Settings.get("quality"));};
 const wash=hs=>A.wash(edition(),hs,Settings.get("quality"));
 const preview=room=>()=>{const e=edition(),q=Settings.get("quality");return room===B.wash?A.wash(e,()=>"",q,true):A.scene(e,read(e),()=>"",q,true);};
 const objective=()=>B.owns(here())&&!read(edition()).filed?"Leave one shadow across both stitches":null;
 const hints=[
   "The side-room stencil shows where the head and wrist belong. One silhouette should cover both.",
   "With two lanterns lit you leave two outlines. Use the shutters to leave only one. Moving across the slabs changes where its outline falls.",
   "The floor rail lets you lower your shoulder. When the head and wrist cover the two stitches, pull the screen latch."
 ];
 const journal=()=>read(edition()).filed?'<section class="investigation-journal"><h3>The Borrowed Outline</h3><p>Etta was marked absent while she was in the room. Her shadow was the witness they couldn’t take away.</p></section>':"";
 function act(id,n){
   if(!ready(B.room))return;
   const e=edition(),s=read(e),out=B.act(s,e,id,n);
   if(!out)return;
   if(out==="wrong"){
     RoomFeedback.show(s.mask===3?"I’m leaving two shadows.":"The stitching still shows.");AudioM.woodCatch();return;
   }
   const had=document.activeElement?.dataset?.hs;
   const keyFocus=document.activeElement?.matches(":focus-visible");
   RoomFeedback.clear();State.setFlag(B.key,s);AudioM[out==="filed"?"pickup":"woodCatch"]();Rooms.render();Game.refreshHUD();
   if(out==="filed"){
     State.logEvent("survey","Recovered Etta’s lantern testimony");
     Puzzles.paperPopup("THE LANTERN NOTE","<p>They wouldn’t look me in the face. I let the lamp make a witness.</p><p><em>Etta</em></p>");
   }else if(had&&keyFocus){
     const want=out==="open"?"ol-ticket":had;
     document.querySelector(`#scene-holder #hotspots [data-hs="${want}"]`)?.focus({preventScroll:true});
   }
 }
 function startNative(){
   if(native||!ready(B.room))return;
   const ed=edition(),s=read(ed);
   native=OutlineWalkRoom.open(s,ed,(out,save)=>{
    if(out==="blocked")return;
    State.setFlag(B.key,save);AudioM[out==="filed"?"pickup":"woodCatch"]();
    if(out==="filed"){
     State.logEvent("survey","Recovered Etta’s lantern testimony");Game.refreshHUD();
    }
   },(exit,lost)=>{
    native=false;
    if(exit){go(exit);return;}
    if(here()!==B.room)return;
    Rooms.render();
    if(lost)RoomFeedback.show("The illustrated lantern dais still works.");
   });
 }
 const actions={"ol-world":startNative,"ol-in":()=>go(B.room),"ol-out":()=>go(B.home),"ol-bay":()=>go(B.wash),"ol-back":()=>go(B.room),
  "ol-left":()=>act("lamp",0),"ol-right":()=>act("lamp",1),"ol-posture":()=>act("posture"),
  "ol-shutter":()=>act("shutter"),"ol-ticket":()=>act("file")};
 for(let i=0;i<B.slabs.length;i++)actions["ol-step-"+i]=()=>act("walk",i);
 return {owns:B.owns,linked,listed,entry,scene,wash,preview,objective,hints,journal,actions};
})(BorrowedOutline,BorrowedOutlineArt);
