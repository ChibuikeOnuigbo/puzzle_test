"use strict";
const GlassSidingRoom=(()=>{
 const G=GlassSiding,A=GlassSidingArt,key="glass-siding";
 const here=()=>State.get().room,e=()=>G.edition(State.get().counts.code);
 const available=()=>State.flag("fullSurvey")===true&&DressersDoubleRoom.done()&&!State.get().ending;
 const linked=(a,b)=>G.linked(a,b,available());
 const listed=()=>available()||here()===G.room?[G.room]:[];
 const done=()=>G.restore(State.flag(key),e()).filed;
 const objective=()=>here()===G.room&&!done()?"Keep the keeper in the beam and reach the witness pin":null;
 const hints=[
   "The rag wipes dust off the mirror. Turn its brass pivot until you can see the keeper without looking through the partition.",
   "Leave the torch on and follow the exposed rail. Turning toward the shelf takes your beam off the glass.",
   "Take the pin at the end of the rail. The retreat and ordinary exit on the left always work."
 ];
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Glass Siding</h3><p>Nell bent the witness pin so it would catch in the shelf even after the office shook the frame. The porter heard the keeper beyond the partition and filed the sound as an empty passage. The wax still bears Nell’s own impression.</p></section>':"";
 let t=null,root=null,raf=0,previous=0,lastPaint=0,painted=null,fading=false,native=false;
 const init=()=>t||(t=G.session(e(),State.flag(key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(G.session(e()),()=>"",Settings.get("quality"),true);
 function publish(){
   if(!root)return;
   root.dataset.gsAt=G.edge(t)?"shelf":t.reach>.006?"rail":"cover";
   root.dataset.gsTilt=String(t.state.tilt);
   root.dataset.gsTorch=String(t.torch);
   root.dataset.gsFrozen=String(t.frozen);
   root.dataset.gsFiled=String(t.state.filed);
   root.dataset.gsAlert=String(t.alert);
   root.dataset.gsClean=String(t.state.clean);
 }
 const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
 // Keep the last rendered snapshot, not the previous simulation step.
 // A sub-frame move must still paint when the drawing budget opens up.
 function visible(t){
   const {actor:a,state:s}=t,p=a.position;
   return [t.reach,t.torch,t.aim,s.tilt,s.clean,s.filed,!!s.trace,t.frozen,t.alert,
     p.x,p.y,p.z,a.facing,a.stride,t.alert&&!Settings.get("reducedMotion")&&!reduceMotion.matches?
       Math.floor(t.ticks*20):0].join("/");
 }
 function picture(){
   const host=root?.querySelector("#gs-view");
   if(host&&host.isConnected)host.innerHTML=A.view(t,Settings.get("quality"));
   painted=visible(t);publish();
 }
 function rebind(){
   if(!Rooms.redrawParts(G.room,["gs-view","gs-controls","hotspots"],scene))Rooms.render();
   painted=visible(t);publish();
 }
 function tick(now){
   raf=0;
   if(here()!==G.room||!root?.isConnected||!t||fading)return;
   const dt=previous?Math.min((now-previous)/1000,.12):0;previous=now;
   if(!native&&!Popups.count()&&!Rooms.transitioning()&&!document.hidden){
     const edge=G.edge(t),old=t.reach,alert=t.alert;
     const out=G.step(t,dt);
     if(!alert&&t.alert)AudioM.woodCatch();
     if(out==="caught"){
       AudioM.woodCatch();RoomFeedback.show("It found the rail. I’m back under cover.");
       rebind();
     }else if(edge!==G.edge(t)||(t.reach===0&&old!==0))rebind();
     else if(now-lastPaint>49&&visible(t)!==painted){
       lastPaint=now;picture();
     }
   }
   if(!raf)raf=requestAnimationFrame(tick);
 }
 function mount(holder,room){
   if(room!==G.room){suspend();return;}
   init();root=holder.querySelector(":scope > svg");fading=false;previous=0;painted=visible(t);publish();
   if(!raf)raf=requestAnimationFrame(tick);
 }
 function suspend(){
   if(raf)cancelAnimationFrame(raf);
   raf=0;t=null;root=null;previous=0;lastPaint=0;painted=null;fading=false;native=false;
 }
 function depart(){
   if(!linked(here(),G.home)||Rooms.transitioning()||Popups.count())return;
   fading=true;
   Rooms.goto(G.home);
 }
 function arrive(){
   if(!linked(here(),G.room)||Rooms.transitioning()||Popups.count())return;
   t=G.session(e(),State.flag(key));Rooms.goto(G.room);
 }
 const notes={clean:"There’s a clear strip under the dust.",reach:"I need to reach the shelf with the beam still on the keeper.",
   filed:"Nell’s own impression. They heard it and called the passage empty."};
 function act(id){
   if(here()!==G.room||Rooms.transitioning()||Popups.count()||fading)return;
   const state=init(),focused=root?.contains(document.activeElement)?document.activeElement?.dataset?.hs:null,out=G.action(state,id);
   if(!out)return;
   if(out==="filed"){AudioM.discover();State.logEvent("survey","The Glass Siding gave up Nell’s wax witness");}
   if(["clean","turn","filed","trace"].includes(out))State.setFlag(key,state.state);
   if(out==="turn"||out==="clean"||out==="forward")AudioM.woodCatch();
   rebind();Game.refreshHUD();
   if(focused){
     const next=out==="filed"?"gs-exit":out==="trace"?"gs-torch":focused;
     (root?.querySelector('#hotspots [data-hs="'+next+'"]')||
        document.getElementById("stage"))?.focus({preventScroll:true});
   }
   if(out==="trace")RoomFeedback.show(GlassSidingTraces.note(state.state.filed));
   else if(notes[out])RoomFeedback.show(notes[out]);
   else RoomFeedback.clear();
 }
 function openNative(){
   if(here()!==G.room||Rooms.transitioning()||Popups.count()||fading||native)return;
   const state=G.session(e(),State.flag(key));
   const started=GlassSidingNative.open(state,(v,out)=>{
     State.setFlag(key,v);
     if(out==="filed")State.logEvent("survey","The Glass Siding gave up Nell’s wax witness");
   },(exit,caught,lost)=>{
     native=false;t=G.session(e(),State.flag(key));
     if(exit){depart();return;}
     rebind();Game.refreshHUD();
     if(caught||lost)RoomFeedback.show(caught?"It found the rail. I’m back under cover.":"The illustrated glass is still open.");
   });
   if(started)native=true;
 }
 const actions={"gs-entry":arrive,"gs-exit":depart,"gs-world":openNative,"dl-entry":()=>DressingLoftRoom.arrive(),
   ...Object.fromEntries(["left","right","clean","torch","aim","forward","cover","take","trace"].map(id=>["gs-"+id,()=>act(id)]))};
 return {available,linked,listed,done,owns:G.owns,objective,hints,journal,actions,scene,preview,mount,suspend};
})();
