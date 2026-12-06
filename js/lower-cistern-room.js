"use strict";
const LowerCisternRoom=(()=>{
 const G=LowerCistern,A=LowerCisternArt,key="lower-cistern";
 const here=()=>State.get().room,owns=id=>id===G.room,seed=()=>State.get().counts.code;
 const available=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true&&!State.get().finalOpen&&
   !State.get().ending&&DryingPassage.state(State.flag(DryingPassage.key)).passed;
 const linked=(a,b)=>G.linked(a,b,available());
 const listed=()=>available()?[G.room]:[];
 const done=()=>G.restored(State.flag(key),G.edition(seed())).filed;
 const objective=()=>owns(here())&&!done()?"Match both physical waterline stops":null;
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Lower Cistern</h3><p>The water held steady on the broad sight glass when the little vessel was empty. Etta’s roster was stored above the leak. It lists the people the office later counted as water damage.</p></section>':"";
 const hints=[
   "The wide tube has a brass level mark. The little tube’s mark is at the bottom: it must be dry.",
   "The top taps fill a vessel, the bottom taps drain it. The centre valves pour between them, stopping when one empties or the other fills.",
   "Let one vessel limit how much fits in the other. The finished tray releases when both levels match at the same time."
 ];
 let s=null,root=null,raf=0,last=0;
 const init=()=>s||(s=G.session(seed(),State.flag(key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(G.session(seed()),()=>"",Settings.get("quality"),true);
 const entrance=hs=>available()?A.entry(hs):{art:"",hot:""};
 function write(el,k,v){const text=String(v);if(el&&el.getAttribute(k)!==text)el.setAttribute(k,text);}
 function view(){
   if(!root||!s)return;
   const levels=G.drawn(s),e=s.e,state=s.state,f=s.flow;
   write(root,"data-lc-a",state.a);write(root,"data-lc-b",state.b);
   write(root,"data-lc-flow",f?.id||"");write(root,"data-lc-ready",G.ready(state,e));write(root,"data-lc-filed",state.filed);
   for(const [i,which] of [[0,"a"],[1,"b"]]){
     const ratio=levels[i]/e[which],y=A.bottom-A.height*ratio;
     const water=root.querySelector('[data-lc-water="'+which+'"]'),line=root.querySelector('[data-lc-rim="'+which+'"]');
     const x=+water.getAttribute("x"),w=+water.getAttribute("width");
     write(water,"y",y.toFixed(2));write(water,"height",(A.bottom-y).toFixed(2));
     const wave=f&&!Settings.get("reducedMotion")?Math.sin(f.time*32)*1.4:0;
     write(line,"d","M"+(x+2)+" "+y.toFixed(2)+"q"+((w-4)/2)+" "+wave.toFixed(2)+" "+(w-4)+" 0");
     write(line,"stroke-opacity",ratio>.001 ? .70 : 0);
     write(root.querySelector('[data-lc-stream="'+which+'"]'),"opacity",f?.id === "fill-"+which ? .7 : 0);
     const label=which==="a"?"Narrow sight glass: "+state.a+" of "+e.a+". The mark is empty.":
       "Wide sight glass: "+state.b+" of "+e.b+". Brass mark at "+e.target+".";
     write(root.querySelector('[data-lc-tank="'+which+'"]'),"aria-label",label);
   }
   for(const id of G.ops){
     const valve=root.querySelector('[data-lc-valve="'+id+'"]'),active=f?.id===id;
     const angle=active?Math.sin(f.time/f.length*Math.PI)*56:0;
     write(valve,"transform","rotate("+angle.toFixed(1)+")");
     write(root.querySelector('[data-hs="lc-'+id+'"]'),"aria-disabled",!!f||state.filed||!G.next(state,e,id));
   }
   write(root.querySelector('[data-hs="lc-take"]'),"aria-disabled",!!f||!G.ready(state,e)||state.filed);
 }
 function renderChanged(){
   if(!Rooms.redrawParts(G.room,["lc-bench","hotspots"],scene))Rooms.render();
   view();
 }
 function frame(now){
   raf=0;if(!root?.isConnected||!owns(here())||!s)return;
   const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
   if(active&&s.flow){
     const result=G.tick(s,last?(now-last)/1000:0);
     if(result){
       State.setFlag(key,s.state);
       if(result==="ready"){AudioM.woodCatch();RoomFeedback.show("Both floats caught. The cover has lifted.");}
     }
     view();
   }
   last=active&&s.flow?now:0;if(s.flow&&!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;root=null;s=null;}
 function mount(holder,room){
   if(!owns(room)){stop();return;}
   init();root=holder.querySelector(":scope > svg");last=0;view();if(s.flow&&!raf)raf=requestAnimationFrame(frame);
 }
 function go(room){if(!Rooms.transitioning()&&!Popups.count()&&linked(here(),room))Rooms.goto(room);}
 function use(id){
   if(!owns(here())||Popups.count()||Rooms.transitioning())return;
   const t=init(),out=G.act(t,id);
   if(out==="flow"){AudioM.dripPlink();RoomFeedback.clear();view();if(!raf)raf=requestAnimationFrame(frame);}
   if(out==="filed"){
     State.setFlag(key,t.state);State.logEvent("survey","Filed the dry roster above the cistern");AudioM.discover();
     renderChanged();root?.querySelector('[data-hs="lc-exit"]')?.focus({preventScroll:true});
     RoomFeedback.show("The water didn’t take those names. Someone crossed them out.");Game.refreshHUD();
   }
 }
 document.addEventListener("visibilitychange",()=>{last=0;});
 const actions={"lc-enter":()=>go(G.room),"lc-exit":()=>go(G.home),
   ...Object.fromEntries([...G.ops,"take"].map(id=>["lc-"+id,()=>use(id)]))};
 return {owns,linked,listed,available,done,scene,preview,entrance,objective,hints,journal,mount,stop,actions};
})();
