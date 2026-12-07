/* A remembered voice led through the repaired joint, not another lock. */
"use strict";
const EchoJointRoom=(()=>{
 const M=EchoJoint,G=EchoJointSpatial(M),key="echo-joint",home="wqrecord";
 const ids={landing:"ejland",bench:"ejbench",rubbing:"ejrub",service:"ejduct",return:"ejreturn",adjuster:"ejadjust",
    joint:"ejwalk",archive:"ejarchive",lookout:"ejlook"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const here=()=>lookup[State.get().room],owns=id=>Object.hasOwn(lookup,id),seed=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&WitnessRoom.done(),done=()=>State.flag(key)?.proof===true;
 const pending=()=>enabled()&&State.flag("echoJointRequired")===true&&!done()&&!State.flag("finalOpen");
 function data(r=here()){return {...M.fresh(),...State.flag(key),room:r||"landing"};}
 const listed=()=>enabled()?Object.entries(ids).filter(([r])=>!["joint","archive"].includes(r)||data().secured)
   .filter(([r])=>r!=="lookout"||done()).map(([,id])=>id):[];
 function linked(from,to){
   if(!enabled())return false;
   if(from===home||to===home)return (from===home?to:from)===ids.landing;
   return owns(from)&&owns(to)&&M.linked(data(lookup[from]),lookup[to]);
 }
 const verdict="The second reply came back through the same joint. Only one visitor spoke, and someone else was already beyond the landing.";
 const receipt=()=>done()?"<p>"+verdict+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>One Returning Voice</h3>'+receipt()+
   (State.flag(key).looked?"<p>The lookout still had the lowered trace of a second person, without a matching doorway in their name.</p>":"")+"</section>":"";
 const objective=()=>here()&&!done()?"Trace the actual reply":"";
 const hints=[
   "Read the chalk mark from its old hinge side. Reverse the outside grooves if the arrow faces back toward the hinge.",
   "Fit the cane into the brass joint. Count worn lips on the duct after accounting for the horizontal groove; the bearing's three levels wrap around.",
   "The fixed stair lets the shear latch loose. The correct joint is physically continuous; you can cross it in room view even without WebGL."
 ];
 const homeArt=()=>enabled()?EchoJointArt.homeArt():"";
 const homeSpot=hs=>enabled()?hs("ej-enter",1004,249,185,274,"Walk to the old echo joint","v-ej-enter"):"";
 function go(r){
   if(!enabled()||Popups.count()||Rooms.transitioning())return;
   const a=State.get().room,b=r==="home"?home:ids[r];
   if(!linked(a,b))return;
   if(owns(a)){const s=data();s.room=lookup[b]||"landing";s.under=false;State.setFlag(key,s);}
   Rooms.goto(b);
 }
 let motion=0;
 function glide(old,next){
   if(motion)cancelAnimationFrame(motion);motion=0;
   if(here()!=="adjuster"||Settings.get("reducedMotion")||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   let span=0,last=performance.now();
   function frame(now){
     motion=0;
     const wood=document.querySelector("#scene-holder [data-ej-joint]");
     if(!wood||here()!=="adjuster")return;
     if(!document.hidden&&!Popups.count())span+=Math.min(60,now-last);last=now;
     const t=Math.min(1,span/183),ease=t*t*(3-2*t);
     wood.outerHTML=EchoJointArt.joint({...next,pivot:old.pivot+(next.pivot-old.pivot)*ease,rise:old.rise+(next.rise-old.rise)*ease},M,M.plate(seed()));
     if(t<1)motion=requestAnimationFrame(frame);
   }
   motion=requestAnimationFrame(frame);
 }
 const feedback={joined:"The cane cushions the brass joint.",sheared:"The joint scrapes across the wrong bearing.",
   jammed:"The shear latch has held. Use the fixed stair.",bearing:"The landing joins the other side.",
   recovered:"The latch lets go under cover.",filed:"The one returning voice goes in the record."};
 function act(id,v){
   if(!enabled()||!here()||Popups.count()||Rooms.transitioning())return;
   if(motion){cancelAnimationFrame(motion);motion=0;}
   const s=data(),old={pivot:s.pivot,rise:s.rise},out=M.press(s,id,v,seed()),e=M.plate(seed());
   if(out==="ignored")return;
   if(["sheared","bearing","joined","recovered"].includes(out))AudioM.woodCatch();
   if(out==="filed"){State.setCheckpoint(verdict);State.logEvent("survey","The original speech route was filed.");AudioM.discover();}
   State.setFlag(key,s);Rooms.render();Game.refreshHUD();
   if(out==="positioned")glide(old,s);
   if(out==="read")RoomFeedback.show(id==="upper"?"The chalk trace rests at the "+EchoJointArt.sig[e.negative]+" and "+(e.turn?"faces the hinge.":"faces away from the hinge."):"The duct has "+e.wear+" worn "+(e.wear===1?"lip.":"lips."));
   else if(feedback[out])RoomFeedback.show(feedback[out]);
 }
 // Evidence physically draws on entering these rooms. The optional
 // accessible descriptions remain instead of acting as hidden prerequisites.
 function onView(room){
   if(!enabled()||!owns(room))return;
   const s=data(lookup[room]);
   if(M.ack(s))State.setFlag(key,s);
 }
 let lastEcho=-Infinity;
 function hear(){
   if(!enabled()||here()!=="archive"||!done()||Popups.count()||Rooms.transitioning())return;
   const now=performance.now();if(now-lastEcho<1270)return;lastEcho=now;
   AudioM.echoJointReply(M.reply);
   RoomFeedback.show("Same knock. Twice.");
   if(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   document.querySelectorAll("#scene-holder [data-ej-echo-time]").forEach(el=>{
     el.getAnimations().forEach(a=>a.cancel());
     el.animate([{opacity:.58},{opacity:1,offset:.26},{opacity:.58}],
       {duration:210,delay:Number(el.dataset.ejEchoTime)*1000,easing:"ease-out"});
   });
 }
 function scene(hs){
   const raw=EchoJointArt.scene(here(),data(),M.plate(seed()),M,hs,{enabled:enabled(),link:r=>linked(State.get().room,r==="home"?home:ids[r])});
   return here()==="archive"&&ApertureRoom.enabled()?raw.replace('<g id="hotspots">',ApertureRoom.homeArt()+'<g id="hotspots">'+ApertureRoom.homeSpot(hs)):raw;
 }
 function walk(){
   if(!enabled()||here()!=="adjuster"||Popups.count()||Rooms.transitioning())return;
   const s=data();
   EchoJointView.open({s,G,M,leave(v,_pick,lost){
      const room=s.secured&&["joint","archive"].includes(v.area)?v.area:"adjuster";
      s.room=room;State.setFlag(key,s);State.setRoom(ids[room]);Annex.visit(ids[room]);Rooms.render();Game.refreshHUD();
      if(lost)RoomFeedback.show("Back in room view. Your joint and position are kept.");
   }});
 }
 const actions={"ej-enter":()=>go("landing"),"ej-world":walk,"ej-hear":hear,
   ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["ej-to-"+r,()=>go(r)])),
   ...Object.fromEntries(["upper","lower","join","coupler","spacer","cover","settle","file","lookout"].map(a=>["ej-"+a,()=>act(a)])),
   ...Object.fromEntries(["pivot","rise"].flatMap(a=>[0,1,2].map(i=>["ej-"+a+"-"+i,()=>act(a,i)])))};
 return {enabled,owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene,onView};
})();
