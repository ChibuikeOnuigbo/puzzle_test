"use strict";
const DressersDoubleRoom=(()=>{
 const D=DressersDouble,A=DressersDoubleArt,I=DresserDialInput,key="dressers-double";
 let busy=0,drag=null,suppressClickUntil=0;
 const bound=new WeakSet(),guards=new WeakSet();
 const centers={high:{x:575,y:382},low:{x:812,y:382}};
 const scene=hs=>A.scene(here(),state(),edition(),hs,Settings.get("quality"));
 const here=()=>State.get().room;
 const edition=()=>D.edition(State.get().counts.code);
 const state=()=>D.restore(State.flag(key),edition());
 const available=()=>UnheardFloorRoom.enabled()&&UnheardFloorRoom.done()&&!State.get().ending;
 const linked=(a,b)=>D.linked(a,b,available());
 const listed=()=>available()||D.owns(here())?D.rooms:[];
 const permitted=()=>!Rooms.transitioning()&&!Popups.count();
 const objective=()=>D.owns(here())&&!state().filed?"Recover the original dress list":null;
 const hints=[
   "Check the two open side rooms. The gouged mark shows where the upper shoe lifts. In the sorting niche the carbon dips to a different mark.",
   "The tall trace on the upper cam goes to the shoe’s mark. Set the short trace on the lower cam to the other mark. Face the lower plate’s little rivet the same way as the keeper in the sorting niche.",
   "Turn the crank. Pull a spoiled sheet out of the return tray to try again. If the sheet lies flat, take it."
 ];
 const journal=()=>state().filed?'<section class="investigation-journal"><h3>The Dresser’s Double</h3><p>The original list puts Nell’s coat and name on two hooks. She was entered a second time as her own replacement. The porter circled the real arrival and kept the sheet out of the office’s reach.</p></section>':"";
 const notes={
   look:"I’ve only seen part of the feed path.",
   "crease-loft":"The shoe pressed down too early.",
   "crease-floor":"The carbon caught on the lower lip.",
   "catch-backs-out":"The rivet was on the wrong side of the catch.",
   intact:"The sheet came through whole.",
   cleared:"The tray slides free.",
   filed:"Her own replacement. They put the same name on both hooks."
 };
 function focus(name){
   if(name)document.querySelector('#hotspots [data-hs="'+name+'"]')?.focus({preventScroll:true});
 }
 function go(to){
   if(!permitted())return;
   const from=here(),s=state();
   if(!D.visit(s,from,to,available()))return;
   if(D.owns(to))State.setFlag(key,s);
   busy=0;drag=null;Rooms.goto(to);
 }
 function action(id,delta=1,preview=null){
   if(!permitted()||performance.now()<busy||drag)return;
   const from=here(),s=state(),e=edition(),old=document.activeElement?.dataset.hs,quality=Settings.get("quality");
   const before=s[id],res=D.act(s,e,from,id,delta);
   if(res==="ignore")return;
   if(res==="look"){RoomFeedback.show(notes.look);return;}
   State.setFlag(key,s);
   if(Rooms.redrawParts(D.hub,["v_dd-rig","hotspots"],scene))mount(document.getElementById("scene-holder"),D.hub);
   else Rooms.render();
   Game.refreshHUD();
   const fallback=id==="clear"?"dd-feed":id==="take"?"dd-out":id==="feed"?(res==="intact"?"dd-take":"dd-clear"):null;
   focus(old&&fallback?fallback:old);
   if(id==="feed"||id==="high"||id==="low"||id==="reverse"){
     const host=document.querySelector("#scene-holder #v_dd-rig");
     if(A.animate(host,s,e,quality,res,()=>here()===D.hub,Number.isFinite(before)?{from:preview??before,to:before+delta}:null))busy=performance.now()+(id==="feed"?1085:215);
     AudioM.woodCatch();
   }else if(res==="filed"){
     State.logEvent("survey","Kept Nell’s original list from the dresser");
     AudioM.discover();
   }else if(res==="cleared")AudioM.woodCatch();
   if(notes[res])RoomFeedback.show(notes[res]);
 }
 function mount(holder,room){
   if(room!==D.hub)return;
   const svg=holder.querySelector(":scope > svg");
   if(!svg)return;
   const host=()=>svg.querySelector("#v_dd-rig");
   // Touch Chromium can retarget the post-drag compatibility click at
   // the NEW hotspot node after committing. Guard the stable room host,
   // not the node removed by the turn. A fresh down or a keyboard click
   // is an independent action and remains available.
   if(!guards.has(holder)){
     guards.add(holder);
     holder.addEventListener("pointerdown",()=>{suppressClickUntil=0;},true);
     holder.addEventListener("click",ev=>{
       if(here()===D.hub&&ev.detail>0&&performance.now()<suppressClickUntil){
         suppressClickUntil=0;ev.preventDefault();ev.stopImmediatePropagation();
       }
     },true);
   }
   function point(ev){
     const m=svg.getScreenCTM();
     if(!m)return null;
     try{return new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m.inverse());}catch{return null;}
   }
   for(const [id,center] of Object.entries(centers)){
     const node=svg.querySelector(`#hotspots [data-hs="dd-${id}"]`);
     if(!node||bound.has(node))continue;
     bound.add(node);
     node.setAttribute("aria-keyshortcuts","ArrowLeft ArrowRight");
     node.addEventListener("pointerdown",ev=>{
       if(!ev.isPrimary||ev.button!==0||!permitted()||performance.now()<busy||drag)return;
       const p=point(ev);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
       const s=state();if(s.tray!=="empty"||s.filed)return;
       ev.stopPropagation();
       node.focus({preventScroll:true});
       try{node.setPointerCapture(ev.pointerId);}catch{return;}
       drag={node,pointer:ev.pointerId,s,e:edition(),q:Settings.get("quality"),id,
         motion:I.begin(p,center,id==="low"&&s.reverse)};
     });
     node.addEventListener("pointermove",ev=>{
       const d=drag;
       if(d?.node!==node||d.pointer!==ev.pointerId)return;
       if(!permitted()){cancel(ev);return;}
       const p=point(ev);if(!p)return;
       const delta=I.follow(d.motion,p);
       if(d.motion.moved){
         ev.preventDefault();
         A.previewDial(host(),d.s,d.e,d.q,id,d.s[id]+delta);
       }
     });
     const cancel=ev=>{
       if(drag?.node!==node||drag.pointer!==ev.pointerId)return;
       const d=drag;drag=null;
       if(d.motion.moved)A.previewDial(host(),d.s,d.e,d.q,id,d.s[id]);
     };
     node.addEventListener("pointercancel",cancel);
     node.addEventListener("lostpointercapture",cancel);
     node.addEventListener("pointerup",ev=>{
       if(drag?.node!==node||drag.pointer!==ev.pointerId)return;
       const d=drag;drag=null;
       if(!d.motion.moved)return;
       const amount=I.settle(d.motion);
       suppressClickUntil=performance.now()+420;
       ev.preventDefault();ev.stopPropagation();
       if(amount&&permitted())action(id,amount,d.s[id]+d.motion.delta);
       else A.previewDial(host(),d.s,d.e,d.q,id,d.s[id]);
     });
     node.addEventListener("keydown",ev=>{
       if(ev.key!=="ArrowLeft"&&ev.key!=="ArrowRight")return;
       ev.preventDefault();ev.stopPropagation();
       if(!ev.repeat)action(id,ev.key==="ArrowLeft"?-1:1);
     });
   }
 }
 const trace=()=>{
   if(!permitted())return;
   if(here()===D.upperRoom)RoomFeedback.show("The gouged station is where the shoe has to lift.");
   if(here()===D.lowerRoom)RoomFeedback.show("The old carbon dips under that little rivet.");
 };
 const actions={"dd-entry":()=>go(D.hub),"dd-out":()=>go(D.home),"dd-back":()=>go(D.hub),
   "dd-shoe":()=>go(D.upperRoom),"dd-sort":()=>go(D.lowerRoom),"dd-trace":trace,
   ...Object.fromEntries(["high","low","reverse","feed","clear","take"].map(id=>["dd-"+id,()=>action(id)]))};
 return {available,linked,listed,owns:D.owns,objective,hints,journal,actions,mount,
   openFromNative(){if(here()===D.home&&available())go(D.hub);},
   done:()=>state().filed,scene,
   preview:room=>A.scene(room,D.fresh(),edition(),()=>"",Settings.get("quality"),true)};
})();
