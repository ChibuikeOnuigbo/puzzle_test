"use strict";
const DutyGearRoom=((D,A)=>{
 const here=()=>State.get().room,seed=()=>State.get().counts.code,owns=id=>id===D.room;
 const available=()=>UnplayedNoteRoom.available()&&UnplayedNoteRoom.done();
 const linked=(a,b)=>D.linked(a,b,available());
 const listed=()=>available()?[D.room]:[];
 const complete=()=>D.restored(State.flag(D.key),D.edition(seed())).filed;
 const objective=()=>owns(here())&&!complete()?"Match the worn mark on the gauge":null;
 const hints=[
   "The proof notch is marked in brass. A full turn of the handle must put the far pointer there.",
   "Fit separate wheels on both shafts. A large input turns the smaller output farther.",
   "The middle wheel reverses travel without changing distance. Try it if the pointer goes the right distance the wrong way."
 ];
 const journal=()=>complete()?'<section class="investigation-journal"><h3>The Duty Gear</h3><p>The gear did not lose time. It was set to count across the missing shift instead of recording who worked it.</p></section>':"";
 let t=null,root=null,raf=0,last=0;
 const init=()=>t||(t=D.session(seed(),State.flag(D.key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(D.session(seed()),()=>"",Settings.get("quality"),true);
 const fromNote=hs=>available()?A.nav(hs):{art:"",hot:""};
 const go=r=>{if(linked(here(),r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);};
 const text={missing:"Both axles need a wheel.",miss:"It ran cleanly. It didn’t carry the mark.",latch:"That’s the count they hid.",filed:"The clock ran. They chose not to count her."};
 function update(){
   if(!root||!t)return;
   const pose=D.pose(t),rig=root.querySelector("#dg-rig");
   for(const [id,deg,x] of [["crank",pose.input,345],["input",pose.input,A.axle[0]],["idler",pose.idler,+rig.dataset.dgIdlerX],["output",pose.output,+rig.dataset.dgOutX]]){
     root.querySelector('[data-dg-spin="'+id+'"]')?.setAttribute("transform","rotate("+(deg*180/Math.PI).toFixed(2)+" "+x+" "+A.axle[1]+")");
   }
   root.querySelector("[data-dg-pointer]")?.setAttribute("transform","translate("+(A.origin+A.pitch*pose.index).toFixed(2)+" 0)");
   for(const [k,v] of [["driver",t.s.driver],["output",t.s.output],["idler",t.s.idler],["hand",t.s.hand],["moving",!!t.motion],["latch",t.s.latch],["filed",t.s.filed],["value",t.s.last]])
     root.setAttribute("data-dg-"+k,String(v));
   const gauge=root.querySelector("[data-dg-gauge]");
   const label="The brass target is "+t.e.target+" notches; the pointer reads "+t.s.last+".";
   if(gauge?.getAttribute("aria-label")!==label)gauge?.setAttribute("aria-label",label);
   for(const el of root.querySelectorAll('#hotspots [data-hs^="dg-"]:not([data-hs="dg-out"])'))el.setAttribute("aria-disabled",String(!!t.motion));
 }
 function redraw(){
   if(!Rooms.redrawParts(D.room,["dg-rig","hotspots"],scene))Rooms.render();
   update();
 }
 function frame(now){
   raf=0;if(!root?.isConnected||!owns(here())||!t?.motion)return;
   const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
   if(active){
     const id=D.tick(t,last?(now-last)/1000:0);
     if(id){
       State.setFlag(D.key,t.s);
       if(id==="latch"){AudioM.woodCatch();redraw();}
       if(text[id])RoomFeedback.show(text[id]);
     }
     update();
   }
   last=active?now:0;if(t.motion&&!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;root=null;t=null;}
 function mount(holder,room){if(!owns(room)){stop();return;}init();root=holder.querySelector(":scope > svg");update();if(t.motion&&!raf)raf=requestAnimationFrame(frame);}
 document.addEventListener("visibilitychange",()=>{last=0;});
 function run(id){
   if(!owns(here())||Rooms.transitioning()||Popups.count())return;
   const t=init(),out=D.act(t,id);
   if(!out)return;
   if(out==="moving"){
     RoomFeedback.clear();last=0;AudioM.woodCatch();update();if(!raf)raf=requestAnimationFrame(frame);
   }else if(out==="changed"||out==="filed"){
     State.setFlag(D.key,t.s);redraw();RoomFeedback.clear();
     if(out==="filed"){State.logEvent("survey","Filed the working count from the Duty Gear");AudioM.discover();Game.refreshHUD();}
     else AudioM.woodCatch();
   }
   if(text[out])RoomFeedback.show(text[out]);
 }
 const actions={"dg-in":()=>go(D.room),"dg-out":()=>go(D.home),
   ...Object.fromEntries(["crank","idler","output","driver","take",...D.teeth.map(n=>"gear-"+n)].map(v=>["dg-"+v,()=>run(v)]))};
 return {owns,linked,listed,objective,hints,journal,scene,preview,fromNote,mount,stop,actions};
})(DutyGear,DutyGearArt);
