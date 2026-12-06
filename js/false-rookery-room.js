"use strict";
const FalseRookeryRoom=((F,A)=>{
 const owns=r=>[F.indoor,F.outdoor,F.nest].includes(r),here=()=>State.get().room;
 const read=()=>F.state(State.get().counts.code,State.flag(F.key));
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag("falseRookeryRequired")===true&&
   State.flag("report-impression")===true&&!State.flag("finalOpen")&&!State.get().ending;
 const pending=()=>enabled()&&!State.flag("report-carbon")&&!read().s.receipt;
 const listed=()=>enabled()?[F.indoor,F.outdoor,...(read().s.opened?[F.nest]:[])]:[];
 const link=(a,b)=>F.link(a,b,enabled(),read());
 const objective=()=>owns(here())&&!read().s.receipt?"Recover the seam ruling from the rookery":null;
 const receipt=()=>read().s.receipt?"<p>The fitted seam rubbing shows where the glass was reversed. The witness strip was recorded from the garden, not from a reflection.</p>":"";
 const journal=()=>{const text=receipt();return text?`<section class="investigation-journal"><h3>The False Rookery</h3>${text}</section>`:"";};
 const hints=[
   "Replay the strip on the call bench. A long curve, a short mark or a silence appears at each beat.",
   "The vane’s clipped edge shows which way the glass needs to face. Turn the pane until the two edges agree.",
   "Compare the adjusted strip with the three perches. The correct bird moves; the false shadow stays in the glass."
 ];
 const homeArt=()=>enabled()?A.hatch():"";
 const homeSpot=hs=>enabled()?hs("rk-entry",826,557,152,94,"Take the open conservatory hatch","v-rk-entry"):"";
 const scene=room=>hs=>A.scene(read(),hs,Settings.get("quality"),room);
 const preview=room=>()=>A.scene(read(),()=>"",Settings.get("quality"),room,true);
 let root,timers=[],flight=null;
 function stop(){
   for(const id of timers)clearTimeout(id);
   timers=[];if(flight){flight.cancel();flight=null;}root=null;
 }
 function pulse(selector,notes){
   for(const id of timers)clearTimeout(id);
   timers=[];
   const s=root,origin=here(),g=Array.from(s?.querySelectorAll(selector+" [data-rk-pulse]")||[]);
   if(!g.length)return;
   const {marks,duration}=F.timing(notes);
   for(const [i,m]of marks.entries()){
     timers.push(setTimeout(()=>{
       if(here()!==origin||root!==s||document.hidden||Rooms.transitioning())return;
       for(const v of g)v.classList.remove("rk-drawn");
       g[i]?.classList.add("rk-drawn");
       if(m.note!=="rest")AudioM.reportPulse(m.note==="hum"?3:1);
     },1000*m.time));
   }
   timers.push(setTimeout(()=>g.forEach(v=>v.classList.remove("rk-drawn")),1000*duration));
 }
 function mount(holder,room){
   if(!owns(room)){stop();return;}
   root=holder.querySelector(":scope > svg");
   const t=read();
   Object.assign(root.dataset,{rkCall:String(t.s.call),rkVane:String(t.s.orientation),rkViewed:String(t.s.viewed),rkOpen:String(t.s.opened),rkFiled:String(t.s.receipt)});
   const h=id=>root.querySelector(`#hotspots [data-hs="rk-${id}"]`);
   if(t.s.call&&h("strip"))h("strip").setAttribute("aria-label","Replay the original strip: "+t.e.pattern.join(", "));
   if(t.s.orientation&&h("vane"))h("vane").setAttribute("aria-label","The clipped edge faces "+(t.e.flip?"the garden":"the room"));
   if(h("turn"))h("turn").setAttribute("aria-label","Turn the glass. The clipped edge faces "+(t.s.notch?"the garden":"the room"));
   if(t.s.viewed&&h("align"))h("align").setAttribute("aria-label","Replay the adjusted strip: "+t.e.trails[t.e.branch].join(", "));
   for(let i=0;i<3;i++){
     const n=h("branch"+i);
     if(t.s.viewed&&n)n.setAttribute("aria-label",`Follow the ${["left","middle","right"][i]} perch: ${t.e.trails[i].join(", ")}`);
   }
 }
 const lines={need:"The strip and the vane come first.",misaligned:"The chipped edges face opposite ways.",unaligned:"I need to adjust the strip before comparing the perches.",shadow:"Its shadow stayed put.",
   vane:"The hinge caught the same light the vane did.",aligned:"The chipped edges line up.",file:"So that’s where the original seam went."};
 function go(to){
   if(link(here(),to)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(to);
 }
 function run(id,arg){
   if(!owns(here())||flight||Popups.count()||Rooms.transitioning())return;
   const t=read(),r=F.act(t,id,arg,here());
   if(!r&&id==="align"&&t.s.viewed){pulse("#v-rk-result",t.e.trails[t.e.branch]);return;}
   if(!r)return;
   RoomFeedback.clear();
   if(["need","misaligned","unaligned","shadow"].includes(r)){
     AudioM.woodCatch();RoomFeedback.show(lines[r]);return;
   }
   State.setFlag(F.key,t.s);
   if(r==="route"){
     AudioM.creakDoor();
     const perch=root?.querySelectorAll("[data-rk-bird]")[t.e.branch],room=here();
     const finish=()=>{
       flight=null;
       if(here()!==room)return;
       Rooms.render();
       if(!document.hidden)go(F.nest);
     };
     if(!perch||Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches){
       finish();
     }else{
       perch.dataset.rkFlying="";
       const dir=t.e.branch===2?-1:1;
       flight=perch.animate([
         {translate:"0 0",opacity:1},
         {translate:`${dir*21}px -30px`,opacity:1,offset:.37},
         {translate:`${dir*114}px -165px`,opacity:0}
       ],{duration:720,easing:"cubic-bezier(.42,.04,.52,1)",fill:"forwards"});
       flight.finished.then(finish,()=>{});
     }
     return;
   }
   if(r==="file"){State.logEvent("survey","Filed the original rookery seam ruling");AudioM.discover();Game.refreshHUD();}
   Rooms.render();
   if(r==="strip")pulse("#v-rk-strip",t.e.pattern);
   if(r==="aligned")pulse("#v-rk-result",t.e.trails[t.e.branch]);
   if(lines[r])RoomFeedback.show(lines[r]);
 }
 function walk(){
   const origin=here();
   if(!owns(origin)||flight||Popups.count()||Rooms.transitioning())return;
   const ids={glass:F.indoor,garden:F.outdoor,roost:F.nest},kinds={[F.indoor]:"glass",[F.outdoor]:"garden",[F.nest]:"roost"};
   return FalseRookeryNative.open(read(),State.flag("rookery-native-pose"),kinds[origin],
     (s,event)=>{
       State.setFlag(F.key,s);
       if(event==="file"){
         State.logEvent("survey","Filed the original rookery seam ruling");AudioM.discover();
       }else if(event==="turn"||event==="aligned")AudioM.woodCatch();
     },(pose,last,stairs,lost)=>{
       stop();
       if(lost){Rooms.render();Game.refreshHUD();RoomFeedback.show("3D closed. The clues are safe.");return;}
       State.setFlag("rookery-native-pose",stairs?null:pose);
       const target=stairs?F.home:ids[last];
       if(target===origin){Rooms.render();Game.refreshHUD();return;}
       if(!link(origin,target)){
         const via=target===F.home?F.indoor:F.outdoor;
         State.setRoom(via);
       }
       Rooms.goto(target);
     });
 }
 const actions={"rk-world":walk,"rk-entry":()=>go(F.indoor),"rk-out":()=>go(F.outdoor),"rk-nest":()=>go(F.nest),
   "rk-back":()=>go(here()===F.nest?F.outdoor:here()===F.outdoor?F.indoor:F.home),
   ...Object.fromEntries(["strip","vane","turn","align","file"].map(id=>["rk-"+id,()=>run(id)])),
   ...Object.fromEntries([0,1,2].map(i=>["rk-branch"+i,()=>run("branch",i)]))};
 return {owns,pending,listed,link,objective,receipt,journal,hints,homeArt,homeSpot,scene,preview,mount,actions};
})(FalseRookery,FalseRookeryArt);
