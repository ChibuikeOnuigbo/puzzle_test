"use strict";
const FalseMeridianRoom=((F,A)=>{
 const here=()=>State.get().room,seed=()=>State.get().counts.code,owns=id=>id===F.room;
 const available=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true&&
   State.flag(GreenSill.key)?.filed===true&&!State.get().finalOpen&&!State.get().ending;
 const linked=(a,b)=>F.linked(a,b,available()),listed=()=>available()?[F.room]:[];
 const filed=()=>F.restore(State.flag(F.key),F.edition(seed())).filed;
 const objective=()=>owns(here())&&!filed()?"Match the three compass scratches":null;
 const journal=()=>filed()?'<section class="investigation-journal"><h3>The False Meridian</h3><p>The correction does not move the house. It moves the direction marked on the plan. They drew the night beds outside the survey boundary.</p></section>':"";
 const hints=[
   "Each compass bezel has one brass nick. The needle tip should point to that nick.",
   "Both bar magnets affect every needle. Slide them on the metal guides, rather than trying to turn each compass.",
   "The right handle reverses that bar’s poles. Press the witness plate once all three tips match."
 ];
 let t=null,root=null,raf=0,last=0;
 const init=()=>t||(t=F.session(seed(),State.flag(F.key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(F.session(seed()),()=>"",Settings.get("quality"),true);
 const fromNight=hs=>available()?A.entry(hs):{art:"",hot:""};
 const go=r=>{if(linked(here(),r)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(r);};
 const feedback={miss:"One of the tips is still pointing off its scratch.",latch:"False north. That’s how they drew it.",filed:"The beds never moved. They turned the plan."};
 const wrap=d=>(Math.round(d)+360)%360;
 function write(el,k,v){const s=String(v);if(el&&el.getAttribute(k)!==s)el.setAttribute(k,s);}
 function view(){
   if(!root||!t)return;
   const m=F.view(t),names=["Left","Middle","Right"];
   for(const [i,name] of ["left","right"].entries()){
     const [x,y]=A.project(F.pos(i,i===0?m.l:m.r)),axis=i===0?Math.atan2(.42,.87):Math.atan2(Math.cos(.94+m.pole),-Math.sin(.94+m.pole));
     write(root.querySelector('[data-fm-carriage="'+name+'"]'),"transform","translate("+x.toFixed(2)+" "+y.toFixed(2)+")");
     write(root.querySelector('[data-fm-pole="'+name+'"]'),"transform","rotate("+A.deg(axis).toFixed(2)+")");
   }
   const probe=[];
   root.querySelectorAll("[data-fm-needle]").forEach(el=>{
     const i=+el.dataset.fmNeedle,d=A.deg(m.angles[i]),target=A.deg(t.e.target[i]);
     write(el,"transform","rotate("+d.toFixed(2)+" "+el.dataset.fmX+" "+el.dataset.fmY+")");
     probe.push(names[i]+": needle at "+wrap(d)+" degrees, mark at "+wrap(target)+" degrees");
   });
   if(!t.motion)write(root.querySelector("[data-fm-reading]"),"aria-label",probe.join(". "));
   for(const [k,v]of [["left",t.s.left],["right",t.s.right],["pole",t.s.pole],["moving",!!t.motion],["latch",t.s.latch],["filed",t.s.filed]])
     write(root,"data-fm-"+k,v);
   for(const el of root.querySelectorAll('#hotspots [data-hs^="fm-"]:not([data-hs="fm-out"])'))write(el,"aria-disabled",!!t.motion);
 }
 function redraw(){if(!Rooms.redrawParts(F.room,["fm-board","hotspots"],scene))Rooms.render();view();}
 function frame(now){
   raf=0;if(!root?.isConnected||!owns(here())||!t?.motion)return;
   const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
   if(active){
     const id=F.tick(t,last?(now-last)/1000:0);
     if(id){State.setFlag(F.key,t.s);redraw();}
     view();
   }
   last=active?now:0;if(t.motion&&!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;root=null;t=null;}
 function mount(holder,id){if(!owns(id)){stop();return;}init();root=holder.querySelector(":scope > svg");view();if(t.motion&&!raf)raf=requestAnimationFrame(frame);}
 document.addEventListener("visibilitychange",()=>{last=0;});
 function run(id){
   if(!owns(here())||Popups.count()||Rooms.transitioning())return;
   const t=init(),result=F.act(t,id);
   if(!result)return;
   if(result==="moving"){
     RoomFeedback.clear();last=0;AudioM.woodCatch();
     if(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches){
       for(let i=0;i<4;i++)F.tick(t,.085);
       State.setFlag(F.key,t.s);redraw();
       return;
     }
     view();if(!raf)raf=requestAnimationFrame(frame);
   }else if(result==="latch"||result==="filed"){
     State.setFlag(F.key,t.s);redraw();
     if(result==="filed"){Rooms.render();State.logEvent("survey","Recovered the original meridian correction");AudioM.discover();Game.refreshHUD();}
     else AudioM.woodCatch();
   }
   if(feedback[result])RoomFeedback.show(feedback[result]);
 }
 const actions={"fm-in":()=>go(F.room),"fm-out":()=>go(F.home),
   ...Object.fromEntries(["left","right","pole","press","take"].map(id=>["fm-"+id,()=>run(id)]))};
 return {owns,linked,listed,objective,journal,hints,scene,preview,fromNight,mount,stop,actions};
})(FalseMeridian,FalseMeridianArt);
