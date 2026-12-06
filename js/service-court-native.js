/* The illustrated controls remain available when 3D is unavailable. */
"use strict";
const ServiceCourtNative=(()=>{
 const M=ServiceCourtSpatial,C=ServiceCourt,Art=ServiceCourtNativeArt;
 const scene=()=>{
   Rooms.render();Game.refreshHUD();
 };
 function open(){
   if(!UnderpaintRoom.walkAllowed()||Rooms.transitioning()||Popups.count())return;
   const s=UnderpaintRoom.walkState(),started=M.clean(s,UnderpaintRoom.walkPosition());
   let caught=false,clock=0;
   BellView.open({
     position:()=>started,state:()=>s,actor:()=>null,
     advance(view,dt){
       const result=M.step(s,view);
       if(result==="caught"){
         caught=true;
         if(!s.filed)s.side=-1;
         UnderpaintRoom.walkSave(s,M.fresh());
         AudioM.distantKnock();return {caught:true};
       }
       clock+=dt;
       if(result||clock>=.94){UnderpaintRoom.walkSave(s,M.clean(s,view));clock=0;}
       return {cue:{dry:"Dry stones. The trail is elsewhere.",trail:"The wet heels stop beneath this curb.",back:"Back under the lean-to."}[result]};
     },
     leave(view,_target,lost){
       if(window.__QA__)delete window.__courtNative;
       if(!caught)UnderpaintRoom.walkSave(s,M.clean(s,view));
       scene();
       if(caught)RoomFeedback.show("The lantern caught that step. I’m back under the lean-to.");
       else if(lost)RoomFeedback.show("The illustrated court is still open.");
     }
   },{
     space:M,mesh:Art.lit(s.edition),title:"Walk the Service Court",portrait:true,touchStrafe:true,
     fallback:"3D is unavailable. The illustrated court still reaches the sash.",
     shelter:v=>v.room==="shelter"||v.room==="crossing"&&C.obscured(s.edition,s.screen,v.x,v.z),
     use(target,v){
       // Recheck the point picked from the same depth and ray model.
       if(target.name.startsWith("rail")){
         if(v.z<=5.6||s.side>=0)return true;
         const n=Number(target.name.at(-1));
         if(C.act(s,s.edition,C.room,"screen",n)==="screen"){UnderpaintRoom.walkSave(s,M.clean(s,v));AudioM.woodCatch();}
         return "The cane screen slides onto its stop.";
       }
       if(target.name==="sash"&&C.act(s,s.edition,C.room,"recover")==="filed"){
         UnderpaintRoom.walkSave(s,M.clean(s,v));
         State.logEvent("survey","Recovered Mara’s sash where the lantern lost the wet trail");
         AudioM.discover();return "She marked the service latch inside the sash.";
       }
       return true;
     },
     trace:window.__QA__?v=>{window.__courtNative={x:v.x,z:v.z,view:v.room,yaw:v.yaw,pitch:v.pitch,screen:s.screen,side:s.side,filed:s.filed};}:null
   });
 }
 return {open};
})();
