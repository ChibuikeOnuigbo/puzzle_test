"use strict";
const ShutWindNative=((K,G,S)=>{
 function open(){
   if(!ShutWindRoom.walkAllowed()||Rooms.transitioning()||Popups.count())return;
   const e=ShutWindRoom.walkEdition(),s={...ShutWindRoom.walkState(),edition:e};
   const start=S.clean(s,ShutWindRoom.walkPosition());
   let rotation=null,clock=0,previous=null;
   const save=v=>ShutWindRoom.walkSave(s,S.clean(s,v));
   const animate=()=>Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&
     !matchMedia("(prefers-reduced-motion: reduce)").matches;
   const reply={wet:K.wet,dry:K.dry,out:K.home};
   BellView.open({
     position:()=>start,state:()=>s,actor:()=>null,
     advance(v,dt){
       if(rotation){
         rotation.ms=Math.min(.44,rotation.ms+dt);
         const t=rotation.ms/.44,j=t*t*(3-2*t);
         s.activeAngle=rotation.from+j*rotation.radians;
         if(t===1){s.sweeping=false;s.activeAngle=null;rotation=null;}
       }
       let cue="";
       if(v.room==="pocket"&&previous!=="pocket"&&!s.filed){
         K.visit(s,e,K.hub,K.pocket,true);
         cue=s.bent?"The cloth draws in. The strip is loose.":K.intensity(s,e)==="returning"?
           "The draft pushes away from the slit.":"I need the two actual duct marks and a living draft.";
         save(v);
       }
       if(v.room!==previous){previous=v.room;save(v);}
       clock+=dt;
       if(clock>=.9){clock=0;save(v);}
       return {cue};
     },
     leave(v,target,lost){
       if(window.__QA__)delete window.__windNative;
       save(v);
       Rooms.render();Game.refreshHUD();
       if(lost){RoomFeedback.show("The illustrated turning room is still open.");return;}
       if(Object.hasOwn(reply,target?.name))ShutWindRoom.walkTo(reply[target.name]);
     }
   },{
     space:S,mesh:ShutWindNativeArt.world,title:"Walk the Turning Vestibule",portrait:true,touchStrafe:true,
     fallback:"3D is unavailable. The illustrated turning room still reaches both ducts.",
     use(target,v){
       if(Object.hasOwn(reply,target.name))return false;
       if(target.name==="file"){
         if(S.zone(v)!=="pocket"||K.act(s,e,K.pocket,"file")!=="filed")return true;
         save(v);ShutWindRoom.walkFiled();return "The living draft really turned.";
       }
       if(!S.safeControl(s,v,target.name))return "Use the grip from outside the bearing ring.";
       const old=s.pose,result=K.act(s,e,K.hub,target.name);
       if(result==="ignore")return true;
       if(result==="turned"&&animate()){
         s.sweeping=true;s.activeAngle=G.angles[old];
         rotation={from:s.activeAngle,ms:0,radians:(target.name==="turn-right"?1:-1)*Math.PI/2};
       }
       save(v);AudioM.woodCatch();
       return result==="turned"?"The wing moves on its spindle.":"The elbow has been reversed.";
     },
     trace:window.__QA__?v=>{
       window.__windNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,room:v.room,pose:s.pose,lip:s.lip,bent:s.bent,
          filed:s.filed,sweeping:s.sweeping===true,angle:S.heading(s)};
     }:null
   });
 }
 return {open};
})(ShutWind,ShutWindGeometry,ShutWindSpatial);
