"use strict";
const QuietCircuitRoom=((Q,A)=>{
 const required="quietCircuitRequired",here=()=>State.get().room;
 const owns=r=>r===Q.throat||r===Q.bend||r===Q.press;
 const restore=r=>Q.session(State.get().counts.code,State.flag(Q.key),r);
 const needed=()=>State.flag("fullSurvey")===true&&State.flag(required)===true;
 const enabled=()=>needed()&&State.flag("report-witness")===true&&State.flag("basementPower")===true&&!State.flag("finalOpen");
 const pending=()=>enabled()&&!restore().s.recorded&&State.flag("report-filed")!==true;
 const gate=()=>needed()&&State.flag("report-witness")===true&&!restore().s.recorded&&!State.flag("report-filed");
 const listed=()=>enabled()?[Q.throat,Q.bend,...(restore().s.balanced?[Q.press]:[])]:[];
 const objective=()=>owns(here())&&!restore().s.recorded?(restore().s.tag?"Return the brass tag to the brake bench":"Recover the original witness tag"):null;
 const receipt=()=>{const t=restore();return t.s.recorded?`<p>The brake bench bears ${t.e.name}’s original brass tag. The keeper was carrying the office’s blank copy, not the witness.</p>`:"";};
 const journal=()=>{const r=receipt();return r?`<section class="investigation-journal"><h3>The Keeper’s Quiet Circuit</h3>${r}</section>`:"";};
 const hints=[
  "The folded plan shows where the three seats sit. Check the damaged end of the axle from behind its shield.",
  "Put the counterweight on the seat that fits the axle. The bell gives you room to cross; the curtain is safe even in the dark.",
  "Carry the brass tag from the press table back to the filing plate by the brake. A blocked route can always be approached again."
 ];
 let t,root,raf=0,last=0;
 const playerRoom=()=>t&&Q.positions[t.at];
 const init=r=>{
   if(!t)t=restore(r);
   else if(playerRoom()!==r){
     const from=playerRoom();
     t.at=r===Q.throat?"near":r===Q.bend?(from===Q.press?"relay":"bend"):"table";
     t.aim=false;t.grace=.9;t.contact=0;
   }
   return t;
 };
 const view=(room,hs)=>A.scene(init(room),hs,Settings.get("quality"),room);
 const throat=hs=>view(Q.throat,hs),bend=hs=>view(Q.bend,hs),press=hs=>view(Q.press,hs);
 const preview=room=>()=>A.scene(restore(room),()=>"",Settings.get("quality"),room,true);
 const linked=(a,b)=>Q.linked(a,b,enabled(),restore());
 const homeArt=()=>enabled()?A.hatch():"";
 const homeSpot=h=>enabled()?h("qc-entry",544,594,129,85,"Take the service hatch beneath the recorder","v-qc-entry"):"";
 const feedback=(text)=>RoomFeedback.show(text);
 const persist=()=>State.setFlag(Q.key,t.s);
 function stop(){
   if(raf)cancelAnimationFrame(raf);
   raf=0;last=0;t=null;root=null;
 }
 function showState(){
   if(!root?.isConnected||!t)return;
   Object.assign(root.dataset,{qcAt:t.at,qcActor:t.watch,qcPlan:String(t.s.saw),qcWheel:String(t.s.heard),
     qcFit:String(t.s.balanced),qcTag:String(t.s.tag),qcFiled:String(t.s.recorded),qcAim:String(t.aim),qcLure:String(t.lure>0)});
   const p=root.querySelector("#v-qc-plan"),w=root.querySelector("#v-qc-wheel"),h=root.querySelector("#hotspots");
   if(p&&h&&t.s.saw)h.querySelector('[data-hs="qc-plan"]')?.setAttribute("aria-label",`Rail drawing, left to right: ${t.e.slots.join(", ")}.`);
   if(w&&h&&t.s.heard)h.querySelector('[data-hs="qc-wheel"]')?.setAttribute("aria-label",`The actual axle’s end is ${t.e.mark}.`);
 }
 function go(to){
   if(!linked(here(),to)||Popups.count()||Rooms.transitioning())return;
   Rooms.goto(to);
 }
 function advance(at){
   raf=0;
   if(!owns(here())||!t||!root?.isConnected||t.s.recorded)return;
   const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
   if(active){
     const prior=t.watch,r=Q.tick(t,last?(at-last)/1000:0);
     if(r==="retreat"){
       if(here()!==Q.bend){
         const saved=t;
         Rooms.goto(Q.bend,null,null,()=>{t=saved;Rooms.render();feedback("Behind the cloth. I still have what I took.");});
       }else{
         Rooms.render();feedback("Behind the cloth. I still have what I took.");
       }
       AudioM.woodCatch();
     }else if(r==="step"&&(Q.positions[t.watch]===here()||Q.positions[prior]===here())){
       Rooms.render();AudioM.woodCatch();
     }
     showState();
   }
   last=active?at:0;if(!raf)raf=requestAnimationFrame(advance);
 }
 document.addEventListener("visibilitychange",()=>{last=0;});
 function mount(holder,room){
   if(!owns(room)){stop();return;}
   init(room);root=holder.querySelector(":scope > svg");showState();
   if(!raf&&!t.s.recorded)raf=requestAnimationFrame(advance);
 }
 const lines={plan:"Three seats. One of them is still worn in.",wheel:"There’s a chip where it meets the rail.",missing:"I need the plan and the actual axle.",
  jam:"The weight catches. Wrong seat.",balance:"The rail is level.",distract:"The empty bay rings.",
  tag:"They kept the real name here.",file:"I can put the real name back now.",aim:""};
 function run(id,arg){
   if(!owns(here())||Popups.count()||Rooms.transitioning())return;
   init(here());const r=Q.act(t,id,arg);
   if(!r)return;
   RoomFeedback.clear();
   if(["missing","jam"].includes(r)){AudioM.woodCatch();feedback(lines[r]);return;}
   if(!["aim","distract"].includes(r))persist();
   if(r==="file"){
     State.logEvent("survey",`Filed the original witness tag: ${t.e.name}`);
     AudioM.discover();Game.refreshHUD();
   }else if(r==="tag")AudioM.discover();else AudioM.woodCatch();
   const focused=document.activeElement?.closest("#hotspots [data-hs]");
   Rooms.render();
   if(focused&&r==="balance")root?.querySelector('#hotspots [data-hs="qc-press"]')?.focus({preventScroll:true});
   if(lines[r])feedback(lines[r]);
 }
 function local(id){
   if(!owns(here())||Popups.count()||Rooms.transitioning())return;
   init(here());if(Q.walk(t,id)){last=0;Rooms.render();if(id==="cover")feedback("The cloth is thick enough.");}
 }
 function openNative(){
   const origin=here();
   if(!owns(origin)||Popups.count()||Rooms.transitioning())return;
   const kinds={[Q.throat]:"throat",[Q.bend]:"bend",[Q.press]:"press"};
   const ids={throat:Q.throat,bend:Q.bend,press:Q.press};
   const saved=t?.at==="cover"&&origin===Q.bend?QuietCircuitWalk.refuge:State.flag("quiet-circuit-native-pose");
   return QuietCircuitNative.open(restore(origin),saved,kinds[origin],
     (s,id)=>{
       State.setFlag(Q.key,s);
       if(id==="file"){
         State.logEvent("survey",`Filed the original witness tag: ${restore().e.name}`);
         AudioM.discover();
       }else if(id==="tag")AudioM.discover();else AudioM.woodCatch();
     },(pose,side,toBasement,lost)=>{
       stop();
       if(lost){Rooms.render();Game.refreshHUD();feedback("3D closed. The evidence is safe.");return;}
       const target=toBasement?Q.home:ids[side];
       State.setFlag("quiet-circuit-native-pose",toBasement?null:pose);
       const onward=()=>{
         if(target!==Q.home&&owns(here())){
           const v=init(here());
           if(pose?.at&&Q.positions[pose.at]===here())v.at=pose.at;
           v.grace=1.2;Rooms.render();
         }
         Game.refreshHUD();
       };
       if(target===origin){onward();return;}
       // The first-person walkthrough already travelled these physical
       // boundaries. Use the same home-side transition and save hooks.
       if(!linked(origin,target)){
         const transit=target===Q.home?Q.throat:Q.bend;
         State.setRoom(transit);
       }
       Rooms.goto(target,null,null,onward);
     });
 }
 const actions={"qc-world":openNative,"qc-entry":()=>go(Q.throat),"qc-out":()=>go(Q.home),"qc-bend":()=>go(Q.bend),
   "qc-back":()=>go(Q.throat),"qc-back-relay":()=>go(Q.bend),"qc-press":()=>go(Q.press),
   "qc-blind":()=>local("blind"),"qc-near":()=>local("near"),"qc-cover":()=>local("cover"),"qc-return-cover":()=>local("bend"),
   "qc-relay":()=>local("relay"),"qc-leave-relay":()=>local("bend"),
   ...Object.fromEntries(["plan","wheel","balance","distract","aim","tag","file"].map(id=>["qc-"+id,()=>run(id)])),
   ...Object.fromEntries([0,1,2].map(i=>["qc-pin"+i,()=>run("pin",i)]))};
 return {owns,linked,listed,objective,journal,receipt,hints,pending,gate,view,preview,throat,bend,press,mount,stop,homeArt,homeSpot,actions};
})(QuietCircuit,QuietCircuitArt);
