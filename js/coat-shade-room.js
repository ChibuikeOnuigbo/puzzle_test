/* An optional piece of the hidden witness shipment; safe to leave. */
"use strict";
const CoatShadeRoom=((M,A)=>{
 const key="coat-shade-v1",r=()=>State.get().room,e=()=>M.edition(State.get().counts.code);
 const read=()=>M.init(e(),State.flag(key));
 const owns=room=>M.rooms.includes(room),enabled=()=>State.flag("fullSurvey")===true&&!!PinPocketRoom.receipt();
 const linked=(from,to)=>enabled()&&M.linked(from,to),listed=()=>enabled()?M.rooms:[];
 const objective=()=>owns(r())&&enabled()&&!read().filed?"Recover the ward affidavit from behind the sightline":null;
 const witness="Mara named the night porter as a witness, not as the person who closed the ward. The office filed his coat, then quietly removed his name.";
 const receipt=()=>read().filed?"<p>"+witness+"</p>":"";
 const journal=()=>read().filed?'<section class="investigation-journal"><h3>The Room That Kept Its Coat</h3>'+receipt()+'</section>':"";
 const hints=[
   "Three bright openings in the Sight Gallery point back at the rail. The separate round cable eye operates the old drawer.",
   "Use the actual cloth perimeter to hide every bright slit. The coat can hang from any of the three hooks, facing either way.",
   "When no light gets through, the circular cable eye must still be clear of the cloth. Pull it and keep the affidavit that slides out."
 ];
 const response={
   take:"Someone took their name off the collar.", "coat-first":"The hooks are bare.",
   covered:"The cloth has fallen over the cable eye.",
   seen:"It caught the movement. I pulled back under the rail.",
   release:"No light stepped through. The drawer came out.",
   collect:"They remembered his coat. Not him."
 };
 function go(to){if(linked(r(),to)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(to);}
 function save(s,event){
   State.setFlag(key,s);
   if(event==="collect"){
     State.setCheckpoint(witness);State.logEvent("survey","Recover the night porter’s sealed affidavit");
   }
 }
 function walk(){
   if(!enabled()||r()!==M.rail||Rooms.transitioning()||Popups.count())return;
   CoatShadeNative.open(e(),read(),State.flag("coat-view"),save,(v,request,lost)=>{
     if(r()!==M.rail)return;
     State.setFlag("coat-view",request?.walked||lost?null:{x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,lamp:v.lamp});
     Rooms.render();Game.refreshHUD();
     if(lost)RoomFeedback.show("Back at the same rail.");
   });
 }
 function run(keyVerb,n) {
   if(!enabled()||!owns(r())||Rooms.transitioning()||Popups.count())return;
   const s=read(),result=M.act(e(),s,r(),keyVerb,n);
   if(!result)return;
   if(!["coat-first","covered"].includes(result)){
     save(s,result);
     if(result==="release"||result==="collect")AudioM.discover();
     else if(result==="seen")AudioM.woodCatch(.03);
     else AudioM.woodCatch();
     Rooms.render();Game.refreshHUD();
     if(!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
       const holder=document.querySelector("#scene-holder");
       if(result==="hang"||result==="flip"){
         const cloth=holder.querySelector("[data-coat-current]");
         if(cloth){
           cloth.style.transformBox="fill-box";cloth.style.transformOrigin="center top";
           cloth.animate([{transform:result==="flip"?"scaleX(.28)":"rotate(-2deg)"},{transform:"none"}],
             {duration:225,easing:"cubic-bezier(.22,.65,.32,1)"});
         }
       }else if(result==="seen"){
         holder.querySelector("[data-coat-retreat]")?.animate(
           [{opacity:0,transform:"translate(-39px,0)"},{opacity:.94,transform:"translate(0,0)",offset:.34},{opacity:.23}],
           {duration:590,easing:"ease-out"});
       }
     }
   }
   if(response[result])RoomFeedback.show(response[result]);
 }
 const actions={"coat-entry":()=>go(M.rack),"coat-walk":walk,"coat-flip":()=>run("flip"),"coat-release":()=>run("release"),"coat-collect":()=>run("collect"),
   ...Object.fromEntries(M.stops.flatMap((_,i)=>[["coat-take-"+i,()=>run("take",i)],["coat-hang-"+i,()=>run("hang",i)]])),
   ...Object.fromEntries([M.home,...M.rooms].map(to=>["coat-to-"+to,()=>go(to)]))};
 const entry=hs=>enabled()?A.enter(hs):{art:"",hit:""};
 const scene=room=>hs=>A.scene(room,read(),e(),hs,Settings.get("quality"));
 const preview=room=>()=>A.scene(room,read(),e(),()=>"",Settings.get("quality"),true);
 return {owns,enabled,linked,listed,objective,hints,receipt,journal,actions,entry,scene,preview};
})(CoatShade,CoatShadeArt);
