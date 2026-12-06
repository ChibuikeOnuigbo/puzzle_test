"use strict";
const UnderpaintRoom=(()=>{
 const U=Underpaint,A=UnderpaintArt,base="stockwash",studio="underpaintstudio",glass="underpaintglass",key="underpaint";
 const here=()=>State.get().room;
 const owns=r=>r===studio||r===glass;
 const enabled=()=>WashReceipt.available()&&WashReceipt.get("filed")===true&&!State.get().ending;
 const linked=(a,b)=>enabled()&&(a===studio&&(b===base||b===glass)||b===studio&&(a===base||a===glass));
 const listed=()=>enabled()?[studio,glass]:[];
 const board=()=>U.edition(State.get().counts.code);
 const state=()=>U.restore(State.flag(key),board());
 const done=()=>state().filed;
 const objective=()=>owns(here())&&!done()?"Find the figure added after the glass was pressed":null;
 const hints=[
   "Turn the contact glass. The corner chip swaps sides. Follow the objects each person is holding, not their position in the frame.",
   "The two empty outline pairs on the original glass matter. The side lamp shows which two figures still have wet varnish.",
   "Use the damp cloth on the figure that has fresh varnish and no pressed footprints. You can wipe with a swipe or activate the figure twice."
 ];
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Underpaint</h3><p>Mara’s note was hidden under a painted visitor added after the glass was pressed. The real household was not the set of people printed on the office copy.</p></section>':"";
 const feedback={rag:"The cloth is still damp.",glass:"The chipped corner changes sides.",light:"The new varnish catches the light.",
   dry:"The varnish needs the damp cloth.",unbacked:"The original glass is still turned to the wall.",
   noedge:"There is no light across the paint.",set:"That paint has already set.",wipe:"There is paper beneath the first wash.",filed:"Mara’s note is under the paint."};
 function go(room){if(linked(here(),room)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(room);}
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
 function mount(holder,r){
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
   "under-side":()=>go(glass),"under-lamp":()=>apply("lamp"),"under-glass":()=>apply("glass"),"under-rag":()=>apply("rag"),
   ...Object.fromEntries(U.names.map((_,i)=>["under-wash"+i,()=>apply("wash",i)]))};
 return {owns,listed,enabled,linked,objective,done,journal,hints,actions,mount,
   entryArt:()=>enabled()?'<g id="v_stock-underpaint">'+A.portal("wash",1056,164,164,327,studio)+'</g>':"",
   scene:hs=>A.scene(here(),state(),board(),hs),preview:r=>A.preview(r,state(),board())};
})();
