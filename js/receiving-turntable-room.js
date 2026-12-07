/* The old delivery proof opens the way to a new optional inquiry. No ordinary
 * door or existing ending gains a lock. The living machine only controls its deck. */
"use strict";
const ReceivingTurntableRoom=((T,A)=>{
 const {home,service,cradle,alcove}=T,areas=[service,alcove],owns=id=>areas.includes(id),
  enabled=()=>State.flag("fullSurvey")===true&&Boolean(CreasedAddressRoom.receipt()),live=()=>State.get().room;
 const safePost=Object.freeze({x:0,z:-2.51});
 const remote="The dock can’t take my weight while the catch is open.";
 const proofText="Mara came through Receiving. The clerk signed her into the house later, after the platform had already been put away.";
 const hints=["On the wall is the worn tread from Mara’s dock. Compare its two marks and its jaw.","Fit the same shape to the catch, then turn the deck to the dock where both marks agree.","Seat the catch before stepping onto the boards. The old record is inside the alcove."];
 const messages={"does-not-seat":"The shoe strikes the rim instead of sliding in.","release-first":"The catch is still seated.","seated":"The shoe slid in cleanly.","recovered":"They put the platform away before they wrote her name."};
 const data=()=>{const e=T.pattern(State.get().counts.code),s=T.restore(e,State.flag(T.key));return {e,s};};
 const receipt=()=>enabled()&&data().s.proof?"<p>"+proofText+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>The Receiving Turntable</h3>'+receipt()+"</section>":"";
 const objective=()=>owns(live())&&enabled()&&!data().s.proof?"Recover the original Receiving record":null;
 const ready=()=>enabled()&&!Rooms.transitioning()&&!Popups.count();
 let turning=null;
 function linked(a,b){
   if(a===alcove&&b===service)return true; // Always let a damaged old save walk back.
   if(!enabled())return false;
   const {e,s}=data();
   if(a===service&&b===alcove)return !turning&&T.linked(e,s,service,cradle)&&T.linked(e,s,cradle,alcove);
   return T.linked(e,s,a,b);
 }
 function store(s,result){State.setFlag(T.key,s);
   if(result==="recovered"){State.setCheckpoint(proofText);State.logEvent("survey","Recovered the Receiving record");}
 }
 function travel(to){
   const from=live();if(!ready()&&!(from===alcove&&to===service&&!Rooms.transitioning()&&!Popups.count()))return;
   if(!linked(from,to))return;
   if(from===service&&to===home)turning=null;
   const {s}=data();s.room=to===home?service:to;store(s);Rooms.goto(to);
 }
 function use(verb,arg){
   if(!ready()||turning||!(owns(live())))return;
   const {e,s}=data();s.room=live();
   if(verb==="note"&&s.room===alcove&&!T.linked(e,s,alcove,cradle))return;
   const r=T.act(e,s,verb,arg,safePost);
   if(r==="turning"){
     const motion=Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
     AudioM.woodCatch();
     if(!motion){for(let i=0;i<8;i++)T.step(s,.12);store(s);Rooms.render();Game.refreshHUD();return;}
     const ticket={s,last:performance.now()};turning=ticket;
     const loop=now=>{
       if(turning!==ticket)return;
       if(live()!==service||Rooms.transitioning()){turning=null;return;}
       if(Popups.count()||document.hidden){ticket.last=now;requestAnimationFrame(loop);return;}
       const done=T.step(s,Math.max(0,Math.min(.12,(now-ticket.last)/1000)));
       ticket.last=now;
       if(!done){
         const node=document.querySelector("#scene-holder>svg [data-rt-deck]");
         if(node)node.outerHTML=A.deck(T.pose(s),Settings.get("quality"),false);
         requestAnimationFrame(loop);return;
       }
       turning=null;store(s);Rooms.render();Game.refreshHUD();
     };
     requestAnimationFrame(loop);return;
   }
   if(["picked","seated","free","recovered"].includes(r)){
     store(s,r);if(r==="recovered")AudioM.discover();else AudioM.woodCatch();
     Rooms.render();Game.refreshHUD();
   }else if(r==="does-not-seat")AudioM.woodCatch();
   if(messages[r])RoomFeedback.show(messages[r]);
 }
 function walk(){
   const room=live();if(!ready()||turning||!owns(room))return;
   const {e,s}=data();
   if(room===alcove&&!T.linked(e,s,alcove,cradle))return;
   const save=(next,r)=>{const copy={...next,room:next.room===alcove?alcove:service};store(copy,r);};
   ReceivingTurntableNative.open(e,s,room,save,(to,lost)=>{
     if(lost)RoomFeedback.show("The same platform works in the illustrated view.");
     if(room!==to)requestAnimationFrame(()=>travel(to));else{Rooms.render();Game.refreshHUD();}
   });
 }
 function cross(){
   if(!ready()||live()!==service||turning)return;
   if(!linked(service,alcove)){RoomFeedback.show(data().s.docked?"The other end meets a bricked-up bay.":remote);return;}
   travel(alcove);
 }
 function frame(hs,preview,key,box,receiving,caption){
   return {art:RoomArt.threshold(key,box,{open:true,leaf:false,arch:false,stone:"#786756",receiving}),
    hit:preview?"":hs(key,box.x,box.y,box.width,box.height,caption,"v_"+key)};
 }
 function entry(hs,preview){
   if(!enabled())return {art:"",hit:""};
   return frame(hs,preview,"rt-entry",{x:1019,y:177,width:154,height:349},service,"Enter the Receiving gallery");
 }
 function scene(id,preview=false){return (hs=()=>{})=>{
   const {e,s}=data(),onDeck=id===service;
   const f=onDeck?frame(hs,preview,"rt-home",{x:1021,y:176,width:152,height:349},home,"Return to the stock room"):
     frame(hs,preview,"rt-back",{x:162,y:177,width:160,height:350},service,"Return over the deck");
   const other=onDeck?{art:"",hit:""}:ReceivingWitnessTapeRoom.entry(hs,preview);
   let hot=f.hit+other.hit;
   const add=(id,x,y,w,h,label)=>{if(!preview)hot+=hs("rt-"+id,x-w/2,y-h/2,w,h,label,"v_rt-"+id);};
   if(onDeck){
     const h=A.hardware;
     add("minus",...h.minus,68,55,"Turn the deck left");add("plus",...h.plus,71,55,"Turn the deck right");
     add("catch",...h.clamp,115,67,s.docked?"Withdraw the catch":"Seat the selected shoe");
     h.tray.forEach((x,i)=>add("shoe-"+i,x,630,118,48,"Take the "+T.rims[i]+"-shaped shoe"));
     add("lane",...h.mouth,90,45,"Cross the dock");
     add("native",...h.native,91,58,"Walk around the Receiving dock");
   }else{
     if(!s.proof)add("note",713,490,118,60,"Lift the original Receiving record");
     add("native",1060,612,91,58,"Walk around the Receiving alcove");
   }
   return onDeck?A.scene(e,s,Settings.get("quality"),{door:f.art,hot}):A.alcove(s,Settings.get("quality"),{door:f.art+other.art,hot});
 };}
 const actions={"rt-native":walk,"rt-entry":()=>travel(service),"rt-home":()=>travel(home),"rt-back":()=>travel(service),
   "rt-lane":cross,"rt-minus":()=>use("turn",-1),"rt-plus":()=>use("turn",1),
   "rt-note":()=>use("note"),"rt-catch":()=>use(data().s.docked?"undock":"dock"),
   ...Object.fromEntries(T.rims.map((v,i)=>["rt-shoe-"+i,()=>use("select",v)]))};
 return Object.freeze({owns,linked,listed:()=>enabled()?areas:[],entry,scene,actions,journal,receipt,objective,hints});
})(ReceivingTurntable,ReceivingTurntableArt);
