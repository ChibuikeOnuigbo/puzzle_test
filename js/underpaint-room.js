"use strict";
const UnderpaintRoom=(()=>{
 const U=Underpaint,A=UnderpaintArt,base="stockwash",studio="underpaintstudio",glass="underpaintglass",key="underpaint";
 const here=()=>State.get().room;
 const P=TurnedPlace, turned=P.place, turnedKey="turned-place";
 const L=LastReply,last=L.room,lastKey="last-reply";
 const C=ServiceCourt,court=C.room,courtKey="service-court";
 const owns=r=>r===studio||r===glass||r===turned||r===last||r===court;
 const enabled=()=>WashReceipt.available()&&WashReceipt.get("filed")===true&&!State.get().ending;
 const linked=(a,b)=>enabled()&&(a===studio&&(b===base||b===glass)||b===studio&&(a===base||a===glass)||
   (a===turned&&b===glass)||(a===glass&&b===turned&&done())||(a===last&&b===turned)||
   (a===turned&&b===last&&done()&&seating().filed)||(a===court&&b===last)||
   (a===last&&b===court&&done()&&seating().filed&&reply().filed)||
   ((a===court&&b==="porch"||a==="porch"&&b===court)&&porchCourt()));
 const listed=()=>enabled()?(done()?(seating().filed?(reply().filed?[studio,glass,turned,last,court]:[studio,glass,turned,last]):[studio,glass,turned]):[studio,glass]):[];
 const board=()=>U.edition(State.get().counts.code);
 const state=()=>U.restore(State.flag(key),board());
 const done=()=>state().filed;
 const table=()=>P.edition(State.get().counts.code);
 const seating=()=>P.restore(State.flag(turnedKey),table());
 const tubes=()=>L.edition(State.get().counts.code);
 const reply=()=>L.restore(State.flag(lastKey),tubes());
 const garden=()=>C.design(State.get().counts.code);
 const route=()=>C.restore(State.flag(courtKey),garden());
 const porchCourt=()=>enabled()&&done()&&seating().filed&&reply().filed&&route().gate&&!ReturnDelivery.active();
 const porchSpot=hs=>porchCourt()?hs("court-porch",206,650,117,67,"Return to the Service Court by the open gate","v_sc-porch-path"):"";
 const porchArt=()=>porchCourt()?'<g id="v_sc-porch-path"><path d="M203 714q33-24 95-48l23 19q-53 16-72 31Z" fill="#343734" stroke="#252a2d" stroke-width="2"/><path d="M227 706q29-20 72-32m-63 35 22-9" stroke="#868476" fill="none" opacity=".54" stroke-width="1.25"/></g>':"";
 function fromPorch(){
   if(here()!=="porch"||!porchCourt()||Rooms.transitioning()||Popups.count())return;
   const s=route();if(s.side<0){s.side=s.screen;State.setFlag(courtKey,s);}
   go(court);
 }
 const objective=()=>here()===court?(route().filed?null:"Follow Mara’s wet footprints across the yard"):here()===last?(reply().filed?null:"Find which mouthpiece carries a live reply"):here()===turned?(seating().filed?null:"Set the missing place at the supper bench"):
   owns(here())&&!done()?"Find the figure added after the glass was pressed":null;
 const paintHints=[
   "Turn the contact glass. The corner chip swaps sides. Follow the objects each person is holding, not their position in the frame.",
   "The two empty outline pairs on the original glass matter. The side lamp shows which two figures still have wet varnish.",
   "Use the damp cloth on the figure that has fresh varnish and no pressed footprints. You can wipe with a swipe or activate the figure twice."
 ];
 const tableHints=[
    "The rug has four shoe impressions, and the stools still carry their old inspection plates. Compare the shapes on both rows.",
    "Compare near with near and far with far. The two rows exchange sides when you turn a stool halfway around.",
    "Set the matching stool in its old place. When all four feet sit flat, take the slip from the spring tray."
 ];
 const lastHints=[
   "The listening handle leaves a little trace beneath the selected mouthpiece. Listen with the felt up first.",
   "Close the felt and pull the same handle again. A real mouth falls quiet. A copy keeps tracing the same reply.",
   "Find the line that falls quiet. Take the felt off and press its open reply into wax."
 ];
 const courtHints=["The wet, broken heels keep going on one path. The dry scuffs stop before the wall.","Slide the cane screen so the lantern’s shadow covers the wet path, all the way to the other side.","Cross under the shadow and check under the curb where the trail ends."];
 const journal=()=>(done()?'<section class="investigation-journal"><h3>The Underpaint</h3><p>Mara’s note was hidden under a painted visitor added after the glass was pressed. The real household was not the set of people printed on the office copy.</p></section>':"")+
   (seating().filed?'<section class="investigation-journal"><h3>The Turned Place</h3><p>The carbon still reads “Mara Hale, present at supper.” The caretaker signed beside her name. The office struck through the entire line before filing the room as vacant.</p></section>':"")+
   (reply().filed?'<section class="investigation-journal"><h3>The Last Reply</h3><p>The caretaker answered from inside No. 17 and spoke Mara’s name into the live tube. The copy still says nobody answered.</p></section>':"")+
   (route().filed?'<section class="investigation-journal"><h3>The Service Court</h3><p>Mara used the screen to leave the office lantern looking at an empty path. The curb held her torn sash, with the service-latch mark drawn on the inside.</p></section>':"");
 const feedback={rag:"The cloth is still damp.",glass:"The chipped corner changes sides.",light:"The new varnish catches the light.",
   dry:"The varnish needs the damp cloth.",unbacked:"The original glass is still turned to the wall.",
   noedge:"There is no light across the paint.",set:"That paint has already set.",wipe:"There is paper beneath the first wash.",filed:"Mara’s note is under the paint."};
 function go(room){
   if(!linked(here(),room)||Rooms.transitioning()||Popups.count())return;
   if(here()===last)AudioM.stopReply();
   Rooms.goto(room);
 }
 function apply(kind,id){
   if(!enabled()||!owns(here())||Rooms.transitioning()||Popups.count())return;
   const e=board(),s=U.restore(State.flag(key),e),r=U.act(s,e,here(),kind,id);
   if(r==="ignored")return;
   const focus=document.activeElement?.dataset?.hs;
   State.setFlag(key,s);
   if(r==="filed"){State.logEvent("survey","Recovered the household note beneath the after-painted visitor");AudioM.discover();}
   else if(["rag","glass","light","dark","wipe"].includes(r))AudioM.woodCatch();
   Rooms.render();Game.refreshHUD();
   if(focus)document.querySelector('#hotspots [data-hs="'+focus+'"]')?.focus({preventScroll:true});
   if(feedback[r])RoomFeedback.show(feedback[r]);
 }
 function seat(kind,id){
   if(!enabled()||!done()||here()!==turned||Rooms.transitioning()||Popups.count())return;
   const e=table(),s=P.restore(State.flag(turnedKey),e),result=P.act(s,e,here(),kind,id);
   if(result==="ignored")return;
   if(result==="rock"){AudioM.woodCatch();RoomFeedback.show("A foot catches. It won’t sit flat.");return;}
   const focused=document.activeElement?.dataset?.hs;
   State.setFlag(turnedKey,s);
   if(result==="record"){
     State.logEvent("survey","Filed the caretaker’s carbon witness to Mara’s place at supper");
     AudioM.discover();
   }else{AudioM.woodCatch();}
   Rooms.render();Game.refreshHUD();
   if(focused==="tp-fit"&&result==="seat")document.querySelector('#hotspots [data-hs="tp-record"]')?.focus({preventScroll:true});
   if(focused==="tp-take"+id&&result==="take")document.querySelector('#hotspots [data-hs="tp-turn"]')?.focus({preventScroll:true});
   if(result==="seat")RoomFeedback.show("Four feet settle. A tray slips out of the bench.");
   if(result==="record")RoomFeedback.show("Mara Hale. Present at supper. They crossed her out.");
 }
 function listen(kind,line){
   if(!enabled()||!done()||!seating().filed||here()!==last||Rooms.transitioning()||Popups.count())return;
   const e=tubes(),s=L.restore(State.flag(lastKey),e),result=L.act(s,e,here(),kind,line);
   if(result==="ignore")return;
   if(result!=="hear")AudioM.stopReply();
   if(result==="hear")AudioM.replyTap(L.trace(e,s.line,s.capped));
   else if(result==="filed"){
     State.logEvent("survey","Filed a live speaking-tube reply naming Mara inside the house");
     AudioM.discover();
   }else AudioM.woodCatch();
   State.setFlag(lastKey,s);
   Rooms.render();Game.refreshHUD();
   const words={pressed:"The wax caught the reply.",filed:"He said Mara’s name. The copy left that out.",
     capped:"The cuff is still on.",untested:"I need to try this mouth with the felt up and down.",
     paper:"That was still talking through the felt."};
   if(words[result])RoomFeedback.show(words[result]);
 }
 function cross(kind,id){
   if(!enabled()||!reply().filed||here()!==court||Rooms.transitioning()||Popups.count()||(kind==="gate"&&ReturnDelivery.active()))return;
   const e=garden(),s=C.restore(State.flag(courtKey),e),result=C.act(s,e,here(),kind,id);
   if(result==="ignored")return;
   if(result==="seen"){
     AudioM.distantKnock();Rooms.render();Game.refreshHUD();
     ServiceCourtArt.flare(document.querySelector("#scene-holder > svg"),e,id,Settings.get("reducedMotion"));
     RoomFeedback.show("The glass turns toward me. I step back into the shelter.");return;
   }
   State.setFlag(courtKey,s);
   if(result==="gate"){
     AudioM.creakDoor();Rooms.render();go("porch");return;
   }
   if(result==="filed"){State.logEvent("survey","Recovered Mara’s sash where the lantern lost the wet trail");AudioM.discover();}
   else AudioM.woodCatch();
   Rooms.render();Game.refreshHUD();
   const feedback={dry:"Dry stones. Nobody came this way.",trail:"The heel marks stop at the curb.",filed:"She marked the service latch inside the sash."};
   if(feedback[result])RoomFeedback.show(feedback[result]);
 }
 function mount(holder,r){
   if(r===court){const s=route();for(let i=0;i<C.names.length;i++)holder.querySelector('#hotspots [data-hs="sc-screen'+i+'"]')?.setAttribute("aria-pressed",String(s.screen===i));return;}
   if(r===last){
     const s=reply();
     for(let i=0;i<L.names.length;i++)holder.querySelector('#hotspots [data-hs="lr-line'+i+'"]')?.setAttribute("aria-pressed",String(s.line===i));
     holder.querySelector('#hotspots [data-hs="lr-pad"]')?.setAttribute("aria-pressed",String(s.capped));
     return;
   }
   if(r===turned){TurnedPlaceArt.describe(holder,table(),seating());return;}
   if(r!==studio)return;
   for(const target of holder.querySelectorAll('#hotspots [data-hs^="under-wash"]')){
     let drag=null,ignoreClick=false;
     target.style.touchAction="none";
     const reset=()=>{drag?.trail.remove();drag=null;};
     const root=target.ownerSVGElement,group=holder.querySelector("#layer-front");
     const xy=ev=>{const b=root.getBoundingClientRect();return [(ev.clientX-b.left)*1280/b.width,(ev.clientY-b.top)*720/b.height];};
     target.addEventListener("pointerdown",ev=>{
       if(!ev.isPrimary||ev.button!==0||!state().rag||Popups.count())return;
       ignoreClick=false;
       const trail=document.createElementNS("http://www.w3.org/2000/svg","path");
       const [x,y]=xy(ev);
       trail.setAttribute("d","M"+x+" "+y);trail.setAttribute("fill","none");
       trail.setAttribute("stroke","#c8b393");trail.setAttribute("stroke-opacity",".55");
       trail.setAttribute("stroke-linecap","round");trail.setAttribute("stroke-width","14");
       trail.setAttribute("pointer-events","none");trail.setAttribute("aria-hidden","true");group.append(trail);
       drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,trail,d:"M"+x+" "+y,n:0};
       target.setPointerCapture(ev.pointerId);
     });
     target.addEventListener("pointermove",ev=>{
       if(drag?.id!==ev.pointerId)return;
       const [x,y]=xy(ev),r=target.getBoundingClientRect();
       if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)return;
       if(drag.n++>=64)return;
       drag.d+="L"+Math.round(x)+" "+Math.round(y);drag.trail.setAttribute("d",drag.d);
     });
     target.addEventListener("pointerup",ev=>{
       if(drag?.id!==ev.pointerId)return;
       const r=target.getBoundingClientRect();
       const rubbed=Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>=Math.max(10,r.width*.18)&&
         ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom;
       reset();
       if(rubbed){
         ignoreClick=true;ev.preventDefault();
         apply("wash",Number(target.dataset.hs.at(-1)));
       }
     });
     for(const e of ["pointercancel","lostpointercapture"])target.addEventListener(e,reset);
     target.addEventListener("click",ev=>{
       if(ignoreClick&&ev.detail>0){ignoreClick=false;ev.stopImmediatePropagation();ev.preventDefault();}
     },true);
   }
 }
 const actions={"stock-underpaint":()=>go(studio),"under-back":()=>go(here()===studio?base:studio),
   "under-table":()=>go(turned),"tp-back":()=>go(glass),"tp-tubes":()=>go(last),
   "lr-yard":()=>go(court),"sc-return":()=>go(last),"sc-walk":()=>ServiceCourtNative.open(),"sc-gate":()=>cross("gate"),"sc-retreat":()=>cross("back"),"sc-recover":()=>cross("recover"),
   ...Object.fromEntries(C.names.flatMap((_,i)=>[["sc-screen"+i,()=>cross("screen",i)],["sc-cross"+i,()=>cross("cross",i)]])),
   "lr-back":()=>go(turned),"lr-pad":()=>listen("pad"),"lr-hear":()=>listen("hear"),"lr-press":()=>listen("press"),"lr-take":()=>listen("take"),
   ...Object.fromEntries(L.names.map((_,i)=>["lr-line"+i,()=>listen("line",i)])),
   "tp-fit":()=>seat("fit"),"tp-turn":()=>seat("turn"),"tp-record":()=>seat("record"),
   ...Object.fromEntries(P.items.map((_,i)=>["tp-take"+i,()=>seat("take",i)])),
   "under-side":()=>go(glass),"under-lamp":()=>apply("lamp"),"under-glass":()=>apply("glass"),"under-rag":()=>apply("rag"),
   ...Object.fromEntries(U.names.map((_,i)=>["under-wash"+i,()=>apply("wash",i)]))};
 return {owns,listed,enabled,linked,objective,done,journal,get hints(){return here()===court?courtHints:here()===last?lastHints:here()===turned?tableHints:paintHints;},actions,mount,courtProof:()=>route().filed,
   walkAllowed:()=>enabled()&&reply().filed&&here()===court,
   walkState:()=>({...route(),edition:garden()}),walkPosition:()=>State.flag(courtKey)?.native,
   walkSave(s,v){if(here()===court)State.setFlag(courtKey,{...C.restore(s,garden()),native:v});},
   porchCourt,porchSpot,porchArt,fromPorch,
   entryArt:()=>enabled()?'<g id="v_stock-underpaint">'+A.portal("wash",1056,164,164,327,studio)+'</g>':"",
   scene:hs=>here()===court?ServiceCourtArt.courtyard(route(),garden(),hs,Settings.get("quality"),false,!ReturnDelivery.active()):here()===last?LastReplyArt.scene(reply(),tubes(),hs,Settings.get("quality")):here()===turned?TurnedPlaceArt.scene(seating(),table(),hs,Settings.get("quality")):
     A.scene(here(),state(),board(),hs,Settings.get("quality")!=="low",done()),
   preview:r=>r===court?ServiceCourtArt.courtyard(C.fresh(),garden(),()=>"",Settings.get("quality"),true):r===last?LastReplyArt.scene(L.fresh(),tubes(),()=>"",Settings.get("quality"),true):r===turned?TurnedPlaceArt.scene(P.fresh(),table(),()=>"",Settings.get("quality"),true):A.preview(r,state(),board())};
})();
