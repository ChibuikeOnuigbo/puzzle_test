/* Rehearse the sweep without punching the card. The imprint only exists
 * after a complete physical pass, even if all controls happen to align. */
"use strict";
const ShiftDummyRoom=((M,A)=>{
 const room=()=>State.get().room;
 const state=()=>M.session(State.get().counts.code,State.flag(M.key));
 const enabled=()=>State.flag("fullSurvey")===true&&!!UnfiredPlateRoom.receipt();
 const owns=r=>M.rooms.includes(r);
 const linked=(a,b)=>M.linked(a,b,enabled());
 const listed=()=>enabled()||owns(room())?M.rooms:[];
 const pending=()=>State.flag("shiftDummyRequired")===true&&enabled()&&!state().s.filed;
 const objective=()=>owns(room())&&!state().s.filed?"Recover the rehearsal worker’s punch card":null;
 const story="The rehearsal worker has no employee number. Someone used it to stamp a second arrival and make a finished shift look occupied.";
 const receipt=()=>state().s.filed?"<p>"+story+"</p>":"";
 const journal=()=>state().s.filed?'<section class="investigation-journal"><h3>The Second Shift Dummy</h3>'+receipt()+'</section>':"";
 const hints=[
   "The clock has one thumb smear above the old card slot. The floor carries a separate scrape from the worker’s heel.",
   "Both ropes move the figure. Rehearse the sweep and compare where the heel begins and where the thumb finishes. The first movement doesn't punch a card.",
   "Use the listening booth to see when each pipe lifts the chock. The pointer in the center shows when the figure passes."
 ];
 const reply={preview:"The dry run leaves the card untouched.",rings:"The chock caught the arm. Too early or too late.",
   heel:"The heel missed the old runner.",hand:"The thumb slid past the punch.","punched":"That is the second arrival.",filed:"There’s no name on this one."};
 let motion=null,frame=0,sample=null;
 const reduced=()=>Settings.get("reducedMotion")||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const save=t=>State.setFlag(M.key,t.s);
 function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;motion=null;}
 function fixture(id,dest,x,y,w,hs,preview){
   if(preview)return {art:"",hit:""};
   const h=532-y;
   let b={x,y,width:w,height:h};
   return {art:`<g data-wall-frame="${[x-10,y-10,w+20,h+10].join(",")}">${RoomArt.threshold(id,b,{arch:false,leaf:false,open:true,stone:"#655245",receiving:dest})}</g>`,
    hit:hs(id,x,y,w,h,dest===M.home?"Return to the Cold Range":"Return to the rehearsal bay","v_"+id)};
 }
 function hatch(id,dest,x,y,label,hs){
   const w=143,h=59;
   return {art:FloorHatchArt.draw({id,x,y,w,h,label,kind:"stair",tone:"iron",rail:true}),
    hit:hs(id,x-7,y-8,w+14,h+16,"Enter the "+label.toLowerCase(),"v_"+id)};
 }
 function entry(hs,preview){
   if(preview||!enabled())return {art:"",hit:""};
   const x=124,y=596,w=145,h=58,id="shift-entry";
   return {art:FloorHatchArt.draw({id,x,y,w,h,label:"REHEARSAL",kind:"stair",tone:"iron",rail:true}),
     hit:hs(id,x-9,y-10,w+18,h+20,"Take the open stairs to the rehearsal bay","v_"+id)};
 }
 const hsFor=(hs,id,...args)=>hs("shift-"+id,...args,"v_shift-"+id);
 function scene(r){
   return (hs,preview=false)=>{
     const t=motion?.t??state(),q=Settings.get("quality");
     const door=fixture("shift-to-"+(r===M.bay?M.home:M.bay),r===M.bay?M.home:M.bay,123,219,152,hs,preview);
     let layers={doors:door.art,props:"",hit:door.hit};
     if(r===M.bay){
       if(!preview){
         const devices=[
           hatch("shift-to-"+M.marks,M.marks,147,601,"PUNCH CLOCK",hs),
           hatch("shift-to-"+M.quiet,M.quiet,596,524,"LISTENING BOOTH",hs)
         ];
         layers.doors+=devices[0].art;layers.hit+=devices[0].hit;
         // The booth hatch is below the rails in a separate floor bay, not
         // on top of the rope panel. The front control strip is lower.
         layers.doors+=devices[1].art;layers.hit+=devices[1].hit;
         if(!t.s.filed){
           for(const [side,x] of [["left",310],["right",1091]]){
             for(const n of M.notches){
               layers.hit+=hsFor(hs,side+"-"+n,x-30,322+n*38,60,35,
                 (side==="left"?"Shoulder":"Heel")+" rope notch "+(n+1));
             }
           }
           for(const [i,c] of M.clutches.entries()){
             layers.hit+=hsFor(hs,"clutch-"+c,477+i*107,605,90,53,"Engage the "+c+" pipe");
           }
           if(!t.s.seated){
             layers.hit+=hsFor(hs,"preview",865,590,115,53,"Rehearse without a card");
             layers.hit+=hsFor(hs,"pull",1002,590,115,53,"Drive the dummy through the punch");
           }else layers.hit+=hsFor(hs,"keep",966,449,76,54,"Take the unnamed punch card");
         }
       }
       layers.props=A.tools(t,q);
       return A.rig(t,q,layers);
     }
     if(r===M.quiet&&!preview){
       for(const [i,c] of M.clutches.entries()){
         layers.hit+=hsFor(hs,"sample-"+c,431,259+i*82,449,51,"Sound the "+c+" pipe");
       }
     }
     if(r===M.quiet&&!preview&&typeof OrchardRunoffRoom!=="undefined"){
       const bank=OrchardRunoffRoom.entry(hs,preview);
       layers.props+=bank.art;layers.hit+=bank.hit;
     }
     return A.side(r,t,q,layers,r===M.quiet?sample:null);
   };
 }
 function open(dest){
   if(!linked(room(),dest)||Popups.count()||Rooms.transitioning())return;
   cancel();sample=null;Rooms.goto(dest);
 }
 function announce(result,t){
   if(result==="filed"){
     State.setCheckpoint(story);State.logEvent("survey","Recovered the rehearsal worker’s original card");
   }
   if(result==="punched"||result==="filed")AudioM.discover();
   else if(result==="rings")AudioM.error();
   else AudioM.woodCatch();
   Rooms.render();Game.refreshHUD();
   if(reply[result])RoomFeedback.show(reply[result]);
 }
 function repaint(t){
   const node=document.querySelector("#scene-holder>svg[data-shift-room]");
   const part=node?.querySelector("[data-shift-figure]");
   if(part&&t.motion)part.outerHTML=A.figure(t,M.display(t));
   const chock=node?.querySelector("[data-shift-chock]");
   if(chock&&t.motion){
     const open=M.at(t,t.motion.progress).clear;
     chock.dataset.shiftChock=String(open);
     chock.setAttribute("transform",`translate(${263+661*.545} ${open?0:121})`);
   }
 }
 function step(now){
   frame=0;if(!motion)return;
   if(room()!==M.bay||Rooms.transitioning()){cancel();return;}
   if(document.hidden||Popups.count()){
     motion.last=0;frame=requestAnimationFrame(step);return;
   }
   const {t,last}=motion;motion.last=now;
   const result=M.tick(t,last?(now-last)/1000:0);
   if(!t.motion){cancel();save(t);announce(result,t);return;}
   repaint(t);frame=requestAnimationFrame(step);
 }
 function act(id,arg){
   if(room()!==M.bay||Rooms.transitioning()||Popups.count()||motion)return;
   const t=state(),result=M.act(t,id,arg);if(!result)return;
   if(result==="start"){
     if(reduced()){
       let next;while(t.motion)next=M.tick(t,.14);
       save(t);announce(next,t);
     }else{
       motion={t,last:0};AudioM.woodCatch();frame=requestAnimationFrame(step);
     }
   }else{
     save(t);announce(result,t);
   }
 }
 function tapPipe(c){
   if(room()!==M.quiet||Rooms.transitioning()||Popups.count()||sample===c)return;
   sample=c;Rooms.render();AudioM.woodCatch();
 }
 const actions={"shift-entry":()=>open(M.bay),"shift-preview":()=>act("preview"),"shift-pull":()=>act("pull"),"shift-keep":()=>act("keep"),
   ...Object.fromEntries([M.home,...M.rooms].map(r=>["shift-to-"+r,()=>open(r)])),
   ...Object.fromEntries(["left","right"].flatMap(k=>M.notches.map(n=>["shift-"+k+"-"+n,()=>act(k,n)]))),
   ...Object.fromEntries(M.clutches.flatMap(c=>[["shift-clutch-"+c,()=>act("clutch",c)],["shift-sample-"+c,()=>tapPipe(c)]]))};
 const preview=r=>()=>scene(r)(()=>"",true);
 return {linked,owns,listed,pending,enabled,objective,hints,receipt,journal,actions,entry,scene,preview};
})(ShiftDummy,ShiftDummyArt);
