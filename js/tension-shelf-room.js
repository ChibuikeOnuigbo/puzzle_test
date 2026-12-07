"use strict";
const TensionShelfRoom=((T,A)=>{
 const here=()=>State.get().room,seed=()=>State.get().counts.code,owns=id=>id===T.room;
 const available=()=>BacklitAlibiRoom.available()&&BacklitAlibi.session(seed(),State.flag(BacklitAlibi.key)).s.filed;
 const linked=(a,b)=>T.linked(a,b,available());
 const listed=()=>available()?[T.room]:[];
 const journal=()=>T.restore(State.flag(T.key),T.edition(seed())).filed?
   '<section class="investigation-journal"><h3>The Tension Shelf</h3><p>The read-through gives Nell a name at the rail. They called the scuff a fault in the film. The rail had been wired to react to anyone crossing it.</p></section>':"";
 const objective=()=>owns(here())&&!T.restore(State.flag(T.key),T.edition(seed())).filed?"Keep the ceiling keeper off the crossing":null;
 const hints=[
   "The thing follows tension in the rig. Check the three strands against the wall; only one runs all the way into its ceiling guide.",
   "Hang the weighted hook on that strand and release it from under the cloth. Watch where the keeper goes.",
   "Step onto the exposed rail only when the keeper holds the distant thread. Take the read-through from the witness shelf."
 ];
 let t=null,root=null,clock=0,last=0,previous=0,face=1;
 const init=()=>t||(t=T.session(seed(),State.flag(T.key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(T.session(seed()),()=>"",Settings.get("quality"),true);
 const fromStudio=hs=>available()?{art:A.turn(),hot:A.enter(hs)}:{art:"",hot:""};
 const go=r=>{if(linked(here(),r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);};
 function paint(){
   if(!root||!t)return;
   const motion=!!t.motion,[x,y]=t.actor,[px,py]=T.player(t);
   const delta=x-previous;if(Math.abs(delta)>.035)face=delta<0?-1:1;previous=x;
   const moving=motion&&!Settings.get("reducedMotion"),phase=moving?t.steps*.101:0,bob=moving ? .4*Math.sin(phase)*3 : 0;
   root.querySelector("[data-ts-creature]")?.setAttribute("transform","translate("+x.toFixed(2)+" "+y.toFixed(2)+") scale("+face+" 1)");
   root.querySelector("[data-ts-hanger]")?.setAttribute("d","M"+x.toFixed(1)+" 205L"+(x-1).toFixed(1)+" "+(y-21).toFixed(1));
   root.querySelector("[data-ts-pose]")?.setAttribute("transform","translate(0 "+bob.toFixed(2)+")");
   for(const p of root.querySelectorAll("[data-ts-leg],[data-ts-leg-glint]")){
     const i=Number(p.dataset.tsLeg??p.dataset.tsLegGlint);
     p.setAttribute("d",A.legPath(i,phase));
   }
   for(const joint of root.querySelectorAll("[data-ts-knee]")){
     const k=A.leg(Number(joint.dataset.tsKnee),phase).joint;
     joint.setAttribute("transform","translate("+k.map(n=>n.toFixed(2)).join(" ")+")");
   }
   const drip=root.querySelector("[data-ts-drop]");
   if(drip)drip.setAttribute("transform","translate(0 "+(moving?(t.steps%43)**2*.012:0).toFixed(2)+")");
   const shadow=root.querySelector("[data-ts-ground-shadow]");
   if(shadow){
     const close=Math.max(0,Math.min(1,(y-233)/160));
     shadow.setAttribute("cx",x.toFixed(2));
     shadow.setAttribute("cy",(578+close*31).toFixed(2));
     shadow.setAttribute("rx",(57-close*22).toFixed(2));
     shadow.setAttribute("ry",(17-close*6).toFixed(2));
     shadow.setAttribute("opacity",(.43+close*.43).toFixed(2));
   }
   const cord=root.querySelector("[data-ts-loaded-cord]"),guide=root.querySelector("[data-ts-guide]");
   if(cord&&guide){
     const a=+cord.dataset.tsAnchor,loaded=t.state.attached!==null;
     const elapsed=t.motion?.kind==="lure"?t.motion.time:0;
     const sway=moving&&elapsed>0?Math.sin(elapsed*20)*Math.exp(-elapsed*2.7)*12:0;
     const stretch=loaded?8:0;
     cord.setAttribute("d","M"+a+" 197q"+(sway*.3).toFixed(2)+" 69 "+sway.toFixed(2)+" "+(153+stretch));
     guide.setAttribute("transform","translate("+sway.toFixed(2)+" "+stretch+")");
   }
   const light=root.querySelector("[data-ts-player]");
   light?.setAttribute("cx",px.toFixed(2));light?.setAttribute("cy",py.toFixed(2));
   for(const [k,v] of [["place",t.place],["moving",motion],["lured",t.state.latched],["filed",t.state.filed]])
     root.setAttribute("data-ts-"+k,String(v));
   for(const el of root.querySelectorAll('#hotspots [data-hs^="ts-"]:not([data-hs="ts-out"])'))
     el.setAttribute("aria-disabled",String(motion));
 }
 const cues={rod:"This will put real weight on a thread.",loose:"Frayed. It won’t hold the hook.",
   attached:"That one carries all the way to the beam.",held:"It followed the pull. Its legs are caught at the far guide.",
   caught:"It felt the rail move. Back under the cloth.",trace:"A strip of bandage snagged under the desk. Someone made it this far before the wire pulled tight.",filed:"Nell crossed. The reel turned her into a scuff."};
 function redraw(){
   if(!Rooms.redrawParts(T.room,["ts-physical","ts-cover","hotspots"],scene))Rooms.render();
   paint();
 }
 function frame(now){
   clock=0;if(!root?.isConnected||!owns(here())||!t?.motion)return;
   const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
   if(active){
     const id=T.tick(t,last?(now-last)/1000:0);
     if(id){
       if(id==="held")State.setFlag(T.key,t.state);
       redraw();if(cues[id])RoomFeedback.show(cues[id]);
       if(id==="caught"||id==="held")AudioM.woodCatch();
     }
     else paint();
   }
   last=active?now:0;if(t.motion&&!clock)clock=requestAnimationFrame(frame);
 }
 function stop(){if(clock)cancelAnimationFrame(clock);clock=0;last=0;previous=0;face=1;root=null;t=null;}
 function mount(holder,id){if(!owns(id)){stop();return;}init();root=holder.querySelector(":scope > svg");paint();if(t.motion&&!clock)clock=requestAnimationFrame(frame);}
 document.addEventListener("visibilitychange",()=>{last=0;});
 function run(id){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   if(id==="trace"){
     if((init().place===2||init().state.filed)&&!init().motion)Dialogue.say(cues.trace);
     return;
   }
   const g=init(),result=T.action(g,id);
   if(!result)return;
   if(["rod","loose","attached","filed"].includes(result))State.setFlag(T.key,g.state);
   if(result==="filed"){AudioM.discover();State.logEvent("survey","Filed Nell’s read-through from the Tension Shelf");Game.refreshHUD();}
   if(["rod","loose","attached","filed","cover"].includes(result)){redraw();if(cues[result])RoomFeedback.show(cues[result]);}
   else{
     RoomFeedback.clear();
     if(g.motion?.kind==="catch")RoomFeedback.show("The crossbar twitched overhead.");
     AudioM.woodCatch();last=0;paint();if(!clock)clock=requestAnimationFrame(frame);
   }
 }
 function openNative(){
   if(!owns(here())||Rooms.transitioning()||Popups.count()||init().motion)return;
   const g=init();
   return TensionNative.open(g,State.flag("tension-walk-pose"),(state,event)=>{
     State.setFlag(T.key,state);
     if(event==="filed"){State.logEvent("survey","Filed Nell’s read-through from the Tension Shelf");AudioM.discover();}
     else if(event!=="loose")AudioM.woodCatch();
   },(pose,crossed,lost)=>{
     if(g.motion)t=T.session(seed(),g.state);
     if(crossed){State.setFlag("tension-walk-pose",null);go(T.home);return;}
     if(!lost)State.setFlag("tension-walk-pose",pose);
     Rooms.render();Game.refreshHUD();
     if(lost)RoomFeedback.show("3D closed. The hook and the witness keep their settings.");
   },cues);
 }
 const actions={"ts-in":()=>go(T.room),"ts-out":()=>go(T.home),"ts-world":openNative,
   ...Object.fromEntries(["rod","line-0","line-1","line-2","release","cross","reach","take","back","trace"].map(id=>["ts-"+id,()=>run(id)]))};
 return {owns,linked,listed,journal,objective,hints,scene,preview,fromStudio,mount,stop,actions};
})(TensionShelf,TensionShelfArt);
