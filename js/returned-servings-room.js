/* The wagon never occupies an ordinary door. Visit either end at any time. */
"use strict";
const ReturnedServingsRoom=((M,A)=>{
 const home="stockpantry",front="returnservingfront",rail="returnservingrail",back="returnservingback";
 const rooms=[front,rail,back],owns=id=>rooms.includes(id);
 const live=()=>State.get().room;
 const enabled=()=>State.flag("fullSurvey")===true&&WashReceipt.canVisit()&&WashReceipt.get("filed")===true;
 const linked=(a,b)=>enabled()&&[[home,front],[front,rail],[rail,back]].some(pair=>pair.includes(a)&&pair.includes(b)&&a!==b);
 const data=()=>{const e=M.edition(State.get().counts.code);return {e,s:M.restore(e,State.flag(M.key))};};
 const pending=()=>State.flag("returnedServingsRequired")===true&&enabled()&&!data().s.filed;
 const evidence="The untouched plate is Mara’s. The pantry kept it warm after the office crossed her name off the house roll.";
 const receipt=()=>enabled()&&data().s.filed?"<p>"+evidence+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>Three Servings Returned</h3>'+receipt()+'</section>':"";
 const objective=()=>enabled()&&owns(live())&&!data().s.filed?"Follow the returned place setting":null;
 const hints=[
  "The three used outlines show how the handles sat. Both sides of the service passage are open.",
  "The wagon rolls on the fixed rail. Turn the handles until the tips miss each pair of bronze stops.",
  "The rack at the far end will take the original three angles, not every arrangement that clears the passage."
 ];
 function go(id){
  if(Rooms.transitioning()||Popups.count()||!linked(live(),id))return;
  // These are genuine opposite viewpoints, not inspect buttons.
  const n=id===front?0:id===back?1:-1;
  if(n>=0){const {e,s}=data();M.act(s,e,"observe",n);State.setFlag(M.key,s);}
  Rooms.goto(id);
 }
 function use(kind,n){
  if(!enabled()||live()!==rail||Rooms.transitioning()||Popups.count())return;
  const {e,s}=data(),out=M.act(s,e,kind,n);
  if(out==="unchanged"||out==="end-stop")return;
  if(out==="snag"){
    const gate=Math.min(s.station,s.station+n),blocked=M.clears(s.angles,gate);
    A.markSnag(blocked,gate);
    AudioM.woodCatch();RoomFeedback.show("A handle caught at the guide.");return;
  }
  if(out==="incomplete"){
    RoomFeedback.show(s.seen!==3?"I should see where the last plate was left.":"The places do not match the worn shelf.");return;
  }
  State.setFlag(M.key,s);
  if(out==="filed"){
   State.setCheckpoint(evidence);State.logEvent("survey","Filed the untouched meal from the service return");
   AudioM.discover();
  }else AudioM.woodCatch();
  Rooms.render();Game.refreshHUD();
  if(out==="filed")RoomFeedback.show("They left her supper untouched.");
 }
 function openNative(){
  if(live()!==rail||!enabled()||Rooms.transitioning()||Popups.count())return;
  const {e,s}=data(),before=s.filed;
  const opened=ReturnedServingsNative.open(e,s,{save(next){State.setFlag(M.key,next);},leave(next,lost){
   if(s.filed&&!before){State.setCheckpoint(evidence);State.logEvent("survey","Filed the untouched meal from the service return");}
   if(lost)RoomFeedback.show("The illustrated passage still holds the wagon.");
   if(next!==rail)requestAnimationFrame(()=>go(next));else{Rooms.render();Game.refreshHUD();}
  }});
  if(!opened)RoomFeedback.show("The illustrated passage still holds the wagon.");
 }
 const door=(id,to,x,w=160)=>RoomArt.threshold(id,{x,y:153,width:w,height:345},{open:true,leaf:false,arch:false,stone:"#5e5145",receiving:to});
 const entry=(hs,preview=false)=>enabled()?{art:door("returns-entry",front,854,151),hit:preview?"":hs("returns-entry",854,153,151,345,"Enter the service return","v_returns-entry")}:{art:"",hit:""};
 const scene=(id,preview=false)=>(hs=()=>{})=>{
   const {s,e}=data(),kind=id===front?"front":id===rail?"rail":"back";
   let hit="",doors="";
   const spot=(name,x,y,w,h,label)=>{if(!preview)hit+=hs("returns-"+name,x,y,w,h,label,"v_returns-"+name);};
   const portal=(to,x,label)=>{doors+=door("returns-to-"+to,to,x);spot("to-"+to,x,153,160,345,label);};
   if(id===front){portal(home,117,"Return to the Cold Pantry");portal(rail,1001,"Enter the wagon passage");}
   if(id===rail){portal(front,117,"Return to the near shelf");portal(back,1001,"Walk to the far shelf");spot("native",304,627,92,49,"Walk beside the wagon");}
   if(id===back){portal(rail,117,"Return to the wagon passage");}
   if(id===rail&&!s.filed){
    for(const [i,x,y] of A.contacts(s))spot("turn-"+i,x-54,y-37,108,72,"Turn "+["left","middle","right"][i]+" serving tray");
    for(const [n,x,y] of A.grips(s))if(s.station+n>=0&&s.station+n<=2)spot("roll-"+n,x-47,y-28,94,57,n===1?"Pull wagon toward the serving rack":"Return wagon along the rail");
    if(s.station===2)spot("keep",718,179,108,91,"Take the original meal tally");
   }
   return A.scene(kind,e,s,{doors,hit,quality:Settings.get("quality"),preview});
 };
 const actions={"returns-entry":()=>go(front),"returns-keep":()=>use("keep"),"returns-native":openNative,
  ...Object.fromEntries([home,...rooms].map(id=>["returns-to-"+id,()=>go(id)])),
  ...Object.fromEntries(M.trays.map((_,n)=>["returns-turn-"+n,()=>use("turn",n)])),
  "returns-roll-1":()=>use("roll",1),"returns-roll--1":()=>use("roll",-1)};
 return Object.freeze({owns,enabled,linked,listed:()=>enabled()?rooms:[],pending,receipt,journal,objective,hints,entry,scene,actions});
})(ReturnedServings,ReturnedServingsArt);
