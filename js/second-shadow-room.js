/* The open press hatch leads to evidence, never an ordinary locked door. */
"use strict";
const SecondShadowRoom=((M,A)=>{
 const key="second-shadow",room=()=>State.get().room,owns=r=>M.rooms.includes(r),ed=()=>M.edition(State.get().counts.code);
 const read=()=>M.init(ed(),State.flag(key)),store=s=>State.setFlag(key,s);
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag("secondShadowRequired")===true&&
   (State.flag("report-filed")!==true||owns(room())||read().done)&&!!NameSidingRoom.receipt();
 const pending=()=>enabled()&&!read().done;
 const linked=(a,b)=>enabled()&&M.linked(a,b);
 const listed=()=>enabled()?M.rooms:[];
 const homeArt=()=>enabled()?A.hatch():"";
 const homeSpot=hs=>enabled()?hs("ss-entry",312,546,163,85,"Take the open steps below the carrier press","v_ss-entry"):"";
 const objective=()=>owns(room())&&pending()?"Keep both shadows on one plate":null;
 const proof="The same plate cast both original shadows. The training mask did not just hide the address on the copy: it hid where a worker had been standing beside it.";
 const receipt=()=>read().done?"<p>"+proof+"</p>":"";
 const journal=()=>read().done?'<section class="investigation-journal"><h3>The Second Shadow</h3>'+receipt()+"</section>":"";
 const hints=[
   "From the open landing, compare the square shadow and the raked glass. Their notch shows which edge you are reading from.",
   "Bring the loose glass lens to the sliding plate. The lamp either looks down columns or along rising diagonal bands.",
   "Set all four blades so both views agree. Swing the lamp and expose again without moving a blade. If the lamp overheats, drop the cooling shade."
 ];
 const go=to=>{if(linked(room(),to)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(to);};
 function onTravel(from,to){
   if(from===to||!owns(to)||!enabled())return;
   const s=read();if(M.visit(s,to))store(s);
 }
 const motion=()=>Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
 const words={
   lens:"Heavy for a piece of glass.",set:"The beam has a clean edge now.",axis:"The lamp takes the other sightline.",
   "no-lens":"The projection needs its glass.","unseen":"There are two impressions. I need to see both.",
   "not-held":"Both exposures need to be held.","whole":"Both shadows. One plate.",
   exposed:"That shadow held.",held:"This side is already held.",wrong:"The line slipped.",
   jammed:"The glass went dark. A cooling shade hangs below.",hot:"Lower the cooling shade first.",cooled:"The shadow let go."
 };
 function run(id,row,absolute=null,dragging=false){
   if(!owns(room())||!enabled()||Popups.count()||Rooms.transitioning())return;
   const s=read(),was=s.positions[row],pos=id==="slide"?(absolute??(was+1)%M.stops(row).length):0;
   const r=M.act(s,ed(),room(),id,row,pos);
   if(!r)return;
   store(s);
   if(r==="filed"){
     State.setCheckpoint(proof);State.logEvent("survey","Filed both projections on one plate");AudioM.discover();
   }else if(["lens","set","slide","axis","cooled"].includes(r))AudioM.woodCatch();
   else if(r==="wrong"||r==="jammed")AudioM.error();
   else if(r==="whole"||r==="exposed")AudioM.discover();
   Rooms.render();Game.refreshHUD();
   if(r==="slide"&&motion()&&!dragging){
     document.querySelector(`#scene-holder [data-shadow-rod="${row}"]`)?.animate?.(
       [{transform:`translateX(${was*81}px)`},{transform:`translateX(${pos*81}px)`}],
       {duration:210,easing:"cubic-bezier(.24,.68,.22,1)"});
   }
   if(words[r])RoomFeedback.show(words[r]);
   if(r==="filed")RoomFeedback.show("The second shadow belongs to a person.");
 }
 // One set of latches serves pointer drag, tap and arrow keys. A saved
 // position changes only on release; scrolling/cancel keeps the old stop.
 function mount(holder,where){
   if(where!==M.bench||!enabled()||read().done)return;
   const svg=holder.querySelector("svg");
   if(!svg)return;
   const lookup=(event)=>new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
   for(const el of svg.querySelectorAll('[data-hs^="ss-row-"]')){
     const row=Number(el.dataset.hs.slice(-1)),rod=svg.querySelector(`[data-shadow-rod="${row}"]`);
     if(!rod)continue;
     const max=M.stops(row).length-1;
     const clamp=n=>Math.min(max,Math.max(0,n));
     let grab=null,skip=false;
     el.style.touchAction="pan-y";
     el.addEventListener("keydown",e=>{
       if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
       e.preventDefault();e.stopPropagation();
       if(!e.repeat)run("slide",row,clamp(read().positions[row]+(e.key==="ArrowRight"?1:-1)));
     });
     el.addEventListener("click",e=>{
       if(skip){skip=false;e.preventDefault();e.stopImmediatePropagation();}
     },true);
     el.addEventListener("pointerdown",e=>{
       if(e.button!==0||!e.isPrimary)return;
       skip=false;grab={id:e.pointerId,x:lookup(e),start:read().positions[row],moved:false};
       el.setPointerCapture?.(e.pointerId);
     });
     el.addEventListener("pointermove",e=>{
       if(!grab||e.pointerId!==grab.id)return;
       const offset=lookup(e)-grab.x;
       if(Math.abs(offset)>14)grab.moved=true;
       if(grab.moved)rod.style.transform=`translateX(${clamp(grab.start+offset/81)*81}px)`;
     });
     function reset(e,commit){
       if(!grab||e.pointerId!==grab.id)return;
       const g=grab;grab=null;
       if(!g.moved)return;
       const n=commit?clamp(Math.round(g.start+(lookup(e)-g.x)/81)):g.start;
       rod.style.transform=`translateX(${n*81}px)`;
       skip=commit;
       if(commit&&g.start!==n)run("slide",row,n,true);
     }
     el.addEventListener("pointerup",e=>reset(e,true));
     el.addEventListener("pointercancel",e=>reset(e,false));
   }
 }
 function walk(){
   if(!owns(room())||!enabled()||Popups.count()||Rooms.transitioning())return;
   const initial=room(),s=read();
   if(M.visit(s,initial))store(s);
   return SecondShadowWalk.open(s,ed(),initial,State.flag("second-shadow-pose"),(s,event)=>{
     store(s);
     if(event==="filed"){
       State.setCheckpoint(proof);
       State.logEvent("survey","Filed both projections on one plate");
     }
   },(v,at,passage,lost)=>{
     if(passage===M.home){State.setRoom(M.front);Rooms.goto(M.home);return;}
     if(owns(at)&&at!==room()){State.setRoom(at);Annex.visit(at);}
     if(!lost)State.setFlag("second-shadow-pose",v);
     Rooms.render();Game.refreshHUD();
     if(lost)RoomFeedback.show("Back in room view. The plate is safe.");
   });
 }
 const actions={"ss-entry":()=>go(M.front),"ss-walk":walk,
  ...Object.fromEntries([M.home,...M.rooms].map(to=>["ss-go-"+to,()=>go(to)])),
  ...Object.fromEntries(["take","fit","axis","expose","dark","lift"].map(id=>["ss-"+id,()=>run(id)])),
  ...Object.fromEntries(M.lengths.map((_,row)=>["ss-row-"+row,()=>run("slide",row)]))};
 const scene=r=>hs=>A.scene(r,read(),ed(),hs,Settings.get("quality"));
 const preview=r=>()=>A.scene(r,read(),ed(),()=>"",Settings.get("quality"),true);
 return {enabled,owns,linked,listed,pending,objective,receipt,journal,hints,actions,scene,preview,homeArt,homeSpot,onTravel,mount};
})(SecondShadow,SecondShadowArt);
