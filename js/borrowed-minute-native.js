/* Free walking and the illustrated relay share the same active-time overlap reducer. */
"use strict";
const BorrowedMinuteNative=((B,W,A)=>{
 function open(seed,saved,save,end){
   const s=B.session(seed,saved),initial=W.entry();
   s.p={x:initial.x,z:initial.z};let prior=null,stride=0;
   const brief={foil:"Foil in the spool",recording:"The needle follows your steps",sealed:"Foil ready. Return to the spool",
     empty:"It didn’t hold the wave plate long enough",playing:"Playback. Walk onto the ribbed plate",
     reset:"Playback stopped. Foil retained",cancel:"Unfinished cut cleared",
     open:"Both contacts held. The drawer has lifted",again:"No overlap. The foil is still ready",
     witness:"Etta signed the book alone. The machine counted two"};
   function note(result){
     if(result==="foil"||result==="witness")save(s.saved,result);
     if(result==="sealed"||result==="open")AudioM.woodCatch();
     return brief[result]||"";
   }
   return BellView.open({
     position:()=>initial,state:()=>s,actor:()=>s.ghost&&({
       room:"relay",position:s.ghost,stride:Settings.get("reducedMotion")?0:Math.floor(stride/.24)%3}),
     advance(v,dt){
       if(v.z< -1.18&&v.x> -3.05&&v.x< -2.09)return {passage:"exit"};
       const result=B.tick(s,dt,v);
       if(s.ghost&&prior)stride+=Math.hypot(s.ghost.x-prior.x,s.ghost.z-prior.z);
       if(!s.ghost)stride=0;
       prior=s.ghost;
       return {cue:note(result)};
     },
     leave(v,requested,lost){
       if(window.__QA__)delete window.__minuteNative;
       end(requested?.name==="exit"&&!lost,lost);
     }
   },{
     title:"Walk the Borrowed Minute",space:W,mesh:A.world,portrait:true,touchStrafe:true,
     fallback:"3D is unavailable. The illustrated relay still solves the same two plates.",
     use(f,v){
       if(f.name==="exit")return false;
       if(!W.can(s,v,f))return true;
       const old=s.at;s.at=f.node;
       const result=B.action(s,f.name);
       s.at=old;
       return note(result)||true;
     },
     trace:window.__QA__?v=>{window.__minuteNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,phase:s.phase,open:s.open,
       foil:s.saved.foil,filed:s.saved.filed,echo:s.ghost&&{...s.ghost},live:s.liveDown,echoDown:s.echoDown,streak:s.streak,
       fittings:W.fittings(s)};}:null,
   });
 }
 return {open};
})(BorrowedMinute,BorrowedMinuteWalk,BorrowedMinuteNativeArt);
