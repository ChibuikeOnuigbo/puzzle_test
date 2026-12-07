"use strict";
const UnplayedNoteRoom=(()=>{
 const B=UnplayedNote,A=UnplayedNoteArt,key="unplayed-note";
 const here=()=>State.get().room,owns=room=>room===B.room,seed=()=>State.get().counts.code;
 const available=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true&&!State.get().finalOpen&&
   !State.get().ending&&DryingPassage.state(State.flag(DryingPassage.key)).passed;
 const linked=(a,b)=>B.linked(a,b,available());
 const listed=()=>available()?[B.room]:[];
 const done=()=>B.restore(State.flag(key),B.edition(seed())).filed;
 const objective=()=>owns(here())&&!done()?"Recover the five-beat entry, including the silence":null;
 const hints=[
   "The strip on the linen wall reads from the arrow. The three shapes are different reeds; the short lines are a silent beat.",
   "The barrel plays from its selected pin. The end lever reverses the other pins. Compare all four sounding shapes, not just the first.",
   "Set the felt catch over the silent beat, then turn the full cylinder. Re-open the original strip if you lose the order."
 ];
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Unplayed Note</h3><p>The blank is a deliberate rest. The office marked that beat vacant, but Etta had stayed quiet long enough to pass the blanket through.</p></section>':"";
 let t=null,root=null,raf=0,last=0,draw=0;
 const init=()=>t||(t=B.session(seed(),State.flag(key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(B.session(seed()),()=>"",Settings.get("quality"),true);
 const entrance=hs=>available()?A.entry(hs,B.edition(seed())):{art:"",hot:""};
 function write(el,name,value){const text=String(value);if(el?.getAttribute(name)!==text)el?.setAttribute(name,text);}
 function view(){
   if(!root||!t)return;
   const s=t.state;
   write(root,"data-un-start",s.start);write(root,"data-un-back",s.back);
   write(root,"data-un-rest",s.rest);write(root,"data-un-filed",s.filed);
   write(root,"data-un-open",s.open);write(root,"data-un-playing",!!t.played);write(root,"data-un-beat",t.index);
   write(root,"data-un-note",t.played&&t.index>=0?t.played[t.index]:"");
   if(t.played){
     const p=t.time/B.beat,peg=B.index(s,Math.max(0,t.index)),bar=root.querySelector("[data-un-strike]");
     write(bar,"transform","translate("+A.pegX(peg)+" 0)");write(bar,"opacity",t.index>=0?1:0);
     write(root.querySelector("[data-un-crank]"),"transform",Settings.get("reducedMotion")?
       "rotate("+(Math.max(0,t.index)*16)+" 889 327)":"rotate("+(p*72).toFixed(2)+" 889 327)");
   }else{
     write(root.querySelector("[data-un-strike]"),"opacity",0);
     write(root.querySelector("[data-un-crank]"),"transform","rotate(0 889 327)");
   }
   const disabled=t.played?true:false;
   for(const el of root.querySelectorAll('[data-hs^="un-start-"],[data-hs^="un-felt-"],[data-hs="un-end"],[data-hs="un-crank"]'))
     write(el,"aria-disabled",disabled);
   write(root.querySelector('[data-hs="un-stop"]'),"aria-disabled",!disabled);
 }
 function rebind(){
   const k=document.activeElement?.dataset?.hs;
   if(!Rooms.redrawParts(B.room,["un-pins","hotspots"],scene))Rooms.render();
   view();
   if(k&&(k.startsWith("un-"))){
     const wanted=t.state.open?(t.state.filed?"un-exit":"un-take"):k;
     root?.querySelector('[data-hs="'+wanted+'"]')?.focus({preventScroll:true});
   }
 }
 function result(msg){
   if(!msg)return;
   if(msg==="open"){
     State.setFlag(key,t.state);AudioM.woodCatch();RoomFeedback.show("The blank beat lifts the paper tray.");rebind();
   }else if(msg==="wrong"){
     if(document.activeElement?.dataset?.hs==="un-stop")root.querySelector('[data-hs="un-crank"]')?.focus({preventScroll:true});
     RoomFeedback.show("The reeds finish, but the catch stays down.");
   }
 }
 function frame(now){
   raf=0;if(!root?.isConnected||!owns(here())||!t)return;
   const active=!document.hidden&&!Rooms.transitioning()&&!Popups.count();
   if(active&&t.played){
     const dt=last?(now-last)/1000:0,event=B.tick(t,dt);
     if(event&&event.note!==undefined&&event.note>=0)AudioM.barrelReed(event.note);
     if(event&&event.note!==undefined){
       const p=root.querySelector("#un-last");p.innerHTML=A.note(event.note,0,0);
       write(p,"opacity",1);draw=now;
     }
     result(event?.result);view();
   }else if(draw>0&&now-draw>380){write(root.querySelector("#un-last"),"opacity",0);draw=0;}
   last=active?now:0;
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){
   if(raf)cancelAnimationFrame(raf);raf=0;last=0;draw=0;root=null;t=null;
 }
 function mount(holder,room){
   if(!owns(room)){stop();return;}
   init();root=holder.querySelector(":scope > svg");last=0;draw=0;view();
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function go(room){
   if(!Rooms.transitioning()&&!Popups.count()&&linked(here(),room))Rooms.goto(room);
 }
 function use(id,n){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   const p=init(),out=B.action(p,id,n);if(!out)return;
   if(["set","turned","felt","filed"].includes(out)){State.setFlag(key,p.state);rebind();}
   if(out==="filed"){
     State.logEvent("survey","Filed the silent beat from the real barrel");AudioM.discover();Game.refreshHUD();
     RoomFeedback.show("She stopped making noise. She didn’t leave.");
   }
   if(out==="stopped"){
     const focused=document.activeElement?.matches(":focus-visible");
     write(root.querySelector("#un-last"),"opacity",0);view();
     if(focused)root.querySelector('[data-hs="un-crank"]')?.focus({preventScroll:true});
   }
   if(out==="playing"){
     const focused=document.activeElement?.dataset?.hs==="un-crank"&&document.activeElement.matches(":focus-visible");
     RoomFeedback.clear();view();if(focused)root.querySelector('[data-hs="un-stop"]')?.focus({preventScroll:true});
   }
 }
 document.addEventListener("visibilitychange",()=>{last=0;});
 const actions={"un-enter":()=>go(B.room),"un-exit":()=>go(B.home),
   ...Object.fromEntries(["end","crank","stop","take"].map(i=>["un-"+i,()=>use(i)])),
   ...Object.fromEntries(Array.from({length:B.size},(_,i)=>[["un-start-"+i,()=>use("start",i)],["un-felt-"+i,()=>use("felt",i)]]).flat())};
 return {owns,linked,listed,available,done,scene,preview,entrance,objective,hints,journal,mount,stop,actions};
})();
