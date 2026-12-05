"use strict";
const CallerRoom=(()=>{
 const M=AbsentCaller(HouseDirector),A=AbsentCallerArt,key="absent-caller",home="aprecord";
 const ids={stair:"abstair",office:"aboffice",vent:"abvent",booth:"abbooth",switch:"abswitch",sump:"absump",echo:"abecho"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const here=()=>lookup[State.get().room],owns=id=>Object.hasOwn(lookup,id),edition=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&ApertureRoom.done();
 const done=()=>State.flag(key)?.recorded===true;
 const state=()=>({...M.fresh(),...State.flag(key),room:here()||"stair"});
 const listed=()=>enabled()?Object.entries(ids).filter(([r])=>r!=="sump"||state().latched)
  .filter(([r])=>r!=="echo"||!state().missing).map(([,id])=>id):[];
 const linked=(from,to)=>{
   if(!enabled())return false;
   if(from===home)return to===ids.stair;
   if(to===home)return from===ids.stair;
   if(!owns(from)||!owns(to))return false;
   const s=state(),dest=lookup[to];
   return !(dest==="sump"&&!s.latched)&&M.neighbors(s,lookup[from]).includes(dest);
 };
 const note="Mara’s caller was behind the switchboard. The office recorded the room reflected in the glass instead.";
 const receipt=()=>done()?"<p>"+note+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Absent Caller</h3>'+receipt()+"</section>":"";
 const objective=()=>here()&&!done()?"Find the real relay":"";
 const hints=[
   "Compare the monitor's retained view with the physical hinge. Find both earpiece parts in the Office and Booth.",
   "Undo the reflection if the hinge is on the copied side, then move by the knots on the dust thread. Test that relay on the repaired earpiece.",
   "Listen until the caller has gone into the copied room. Cross by the sheltered vent. Shut the return damper at the switchboard."
 ];
 const homeArt=()=>enabled()?A.homeArt():"";
 const homeSpot=hs=>enabled()?hs("ab-enter",951,345,225,147,"Go behind the uncopied shutter","v-ab-enter"):"";
 let s=null,last=0,loop=0,lastPersist=0,transit=false,activePanel=null;
 const save=()=>{if(s)State.setFlag(key,s);};
 function start(){
   if(loop)return;
   last=0;lastPersist=0;
   loop=requestAnimationFrame(step);
 }
 function render(){
   Rooms.render();Game.refreshHUD();
 }
 function drawActor(){
   const actor=document.querySelector("#scene-holder [data-ab-actor]");
   if(!actor||!s)return;
   const visible=here()===s.actor.at&&!(s.missing&&s.actor.at==="echo")&&!s.covered;
   const visibility=visible?"visible":"hidden";
   if(actor.getAttribute("visibility")!==visibility)actor.setAttribute("visibility",visibility);
   if(visible){
    const p=M.position(s),reduced=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
    const walk=reduced||!s.actor.next?0:Math.sin(s.actor.phase*4*Math.PI);
    const scale=.93+Math.min(.18,p.z*.075);
    const x=(648+p.x*37).toFixed(1),y=(531+p.z*18).toFixed(1);
    actor.setAttribute("transform","translate("+x+" "+y+") scale("+scale.toFixed(3)+")");
    actor.querySelector("[data-ab-foot=left]").setAttribute("transform","translate("+(walk*2.3).toFixed(2)+" "+(-3.1*Math.max(0,walk)).toFixed(2)+")");
    actor.querySelector("[data-ab-foot=right]").setAttribute("transform","translate("+(-walk*2.3).toFixed(2)+" "+(-3.1*Math.max(0,-walk)).toFixed(2)+")");
    actor.querySelector("[data-ab-coat]").setAttribute("transform","rotate("+(walk*.82).toFixed(2)+" 0 -36)");
   }
   const track=document.querySelector("#scene-holder .hotspot[data-hs=ab-cover]");
   if(track)track.dataset.covered=String(s.covered);
 }
 function step(now){
   loop=0;
   if(!here()||!enabled()){s=null;return;}
   if(!s)s=state();
   const dt=last?Math.min(.10,(now-last)/1000):0;
   last=now;
   const on=!document.hidden&&!Rooms.transitioning()&&!transit&&(!Popups.count()||Popups.top()===activePanel);
   const before=s.actor.at,moving=M.tick(s,dt,on);
   if(moving==="retreat"){
     transit=true;save();if(activePanel)Popups.close(activePanel);AudioM.woodCatch();Rooms.goto(ids.vent,"You slip behind the fixed screen. The caller goes on without you.");
   }else if(on&&before!==s.actor.at){AudioM.footsteps(1);if(here()==="vent"||here()==="stair")render();}
   drawActor();
   if(on&&moving==="move"&&now-lastPersist>900){lastPersist=now;save();}
   if(!loop)loop=requestAnimationFrame(step);
 }
 function go(r){
   if(Popups.count()||Rooms.transitioning()||!enabled())return;
   const to=r==="home"?home:ids[r];
   if(!to||!linked(State.get().room,to))return;
   if(!here())s=state();
   if(!s)s=state();
   if(r!=="home"&&here()&&M.travel(s,r)!=="travel")return;
   if(r==="home")save();
   else {s.room=r;s.covered=false;save();}
   transit=true;Rooms.goto(to);
 }
 function show(title,node){
   const guide=Game.puzzleGuide({title:"The Absent Caller",hints});
   activePanel=Popups.open({title,bodyEl:node,className:"work-panel",...guide,onClose(){activePanel=null;}});
   return activePanel;
 }
 function evidence(kind){
   if(Popups.count()||!s||(kind==="foil"?here()!=="office":!M.observe(s,kind)))return;
   const d=M.edition(edition()),b=document.createElement("div");b.className="caller-panel";
   if(kind==="foil"){
     b.dataset.abFoil="";
     b.innerHTML='<div data-ab-mon></div><button type="button" class="btn small" data-ab-flip>Show retained view</button>'+
      '<details><summary>Read the hinge</summary><p>Visible: '+A.markers[d.index]+'. '+(d.reflected?"The seam is on the copied side; read the crease in reflection.":"The seam is on the retained side; read the crease directly.")+'</p></details>';
     let lastFrame=false;const out=b.querySelector("[data-ab-mon]"),flip=b.querySelector("button");
     const paint=()=>{out.innerHTML=A.fixture(d.reflected,d.index,lastFrame);out.dataset.frame=lastFrame?"retained":"current";flip.textContent=lastFrame?"Show current view":"Show retained view";};
     paint();flip.addEventListener("click",()=>{lastFrame=!lastFrame;if(lastFrame){M.observe(s,"foil");save();}paint();});
   }else{
     b.dataset.abThread=String(d.ridge);
     b.innerHTML='<svg viewBox="0 0 276 124" width="276" aria-hidden="true"><rect width="276" height="124" fill="#302625"/>'+
      '<path d="M20 52q111 22 235 0" fill="none" stroke="#b39d7f" stroke-width="4"/>'+
      Array.from({length:d.ridge},(_,i)=>'<circle cx="'+(99+i*64)+'" cy="63" r="9" fill="#c09977"/>').join("")+
      '</svg><details><summary>Read the thread</summary><p>'+d.ridge+' '+(d.ridge===1?"knot. Move one relay forward.":"knots. Move that many relays forward, wrapping at the end.")+'</p></details>';
   }
   save();show(kind==="foil"?"The retained hinge":"The carrier thread",b);
 }
 function relay(){
   if(!s||here()!=="booth"||Popups.count())return;
   const b=document.createElement("div");b.className="caller-panel";b.dataset.abRelay="";
   let index=0;
   b.innerHTML='<div data-ab-wave></div><div class="work-options">'+M.bands.map((name,i)=>'<button type="button" class="btn small" data-ab-band="'+i+'" aria-pressed="false">'+name+'</button>').join("")+
      '</div><button type="button" class="btn primary" data-ab-ring>Ring the relay</button><p role="status"></p>';
   const wave=b.querySelector("[data-ab-wave]");
   function paint(){wave.innerHTML=A.waveSVG(index);b.querySelectorAll("[data-ab-band]").forEach((e,i)=>e.setAttribute("aria-pressed",String(i===index)));}
   b.addEventListener("click",event=>{
     const btn=event.target.closest("button");if(!btn)return;
     if(btn.hasAttribute("data-ab-band")){index=Number(btn.dataset.abBand);paint();return;}
     if(!btn.hasAttribute("data-ab-ring"))return;
     const out=M.listen(s,M.bands[index],edition());
     if(out==="unready"){b.querySelector("[role=status]").textContent=s.blocked?"Wait behind the fixed screen to reset the bell.":"The mirror and thread are still unchecked.";return;}
     save();Popups.close(handle);AudioM.distantKnock();
     RoomFeedback.show(out==="ring"?"The far relay answers. The caller turns.":"The near pipe rings. Get behind the fixed screen.");
   });
   paint();
   const handle=show("The earpiece",b);
 }
 function act(name,id){
   if(!s||Popups.count()||Rooms.transitioning())return;
   const methods={join:M.join,cover:M.quiet,seal:M.seal,hold:M.hold,restore:M.restore,record:M.record,take:M.take};
   if(!methods[name](s,id)){
     if(name==="seal")RoomFeedback.show("The damper sticks while the caller is on this side.");
     return;
   }
   save();render();if(name==="record")State.setCheckpoint(note);
   if(["seal","hold","restore","join","take"].includes(name))AudioM.woodCatch();
 }
 function scene(hs){
   if(!s||transit){s=state();transit=false;}
   start();
   const raw=A.scene(here(),s,hs,{enabled:enabled(),link:r=>linked(State.get().room,r==="home"?home:ids[r])});
   return here()==="sump"&&PrintmakerRoom.enabled()?raw.replace('<g id="hotspots">',PrintmakerRoom.homeArt()+'<g id="hotspots">'+PrintmakerRoom.homeSpot(hs)):raw;
 }
 const actions={"ab-enter":()=>go("stair"),"ab-foil":()=>evidence("foil"),"ab-thread":()=>evidence("thread"),"ab-relay":relay,
   ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["ab-to-"+r,()=>go(r)])),
   ...Object.fromEntries(["join","cover","seal","hold","restore","record"].map(n=>["ab-"+n,()=>act(n)])),
   ...Object.fromEntries(["reed","lug","log"].map(n=>["ab-take-"+n,()=>act("take",n)]))};
 return {enabled,owns,linked,listed,done,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene};
})();
