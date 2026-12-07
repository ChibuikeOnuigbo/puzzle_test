/* Hand-driven playback never gates the ordinary retreat. */
"use strict";
const ReceivingWitnessTapeRoom=((T,A)=>{
 const home="receivingalcove",corridor="tapevestibule",desk="tapesurvey",slotKey="receiving-tape-selected-feeds";
 const live=()=>State.get().room,owns=x=>x===corridor||x===desk;
 const enabled=()=>State.flag("fullSurvey")===true&&Boolean(ReceivingTurntableRoom.receipt());
 const linked=(a,b)=>a!==b&&(a===corridor&&b===home||a===desk&&b===corridor||enabled()&&(
   (a===home&&b===corridor)||(a===corridor&&b===desk)));
 const data=()=>{const e=T.edition(State.get().counts.code),s=T.restore(e,State.flag(T.key)),p=State.flag(slotKey);
    const slots=Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<T.feeds.length)&&p[0]!==p[1]?p:[0,1];
    return {e,s,slots};};
 const footKey="receiving-witness-floor-reel";
 const reelMoved=()=>State.flag(footKey)===true;
 const scuffLine="Someone scrubbed around the reel. The streak keeps going underneath.";
 const quietLine="The loose end catches on the break.";
 function nudge(){
   if(reelMoved())return quietLine;
   State.setFlag(footKey,true);AudioM.woodCatch();return scuffLine;
 }
 const good=()=>enabled()&&!Rooms.transitioning()&&!Popups.count();
 const blur="Mara’s change order puts the duplicate door ahead of the power relay. The room moved first; the recorder’s clerk put the confirmation on a later frame.";
 const objective=()=>enabled()&&owns(live())&&!data().s.recovered?"Find which tape puts the door ahead of the relay":null;
 const receipt=()=>enabled()&&data().s.recovered?"<p>"+blur+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>Mara’s Witness Tape</h3>'+receipt()+"</section>":"";
 const hints=["Seat the jaw imprint in the staff mount. It matches the mark on the real door.",
  "Turn each reel until the shared needle touches its contact. Clip that frame as the shared chime.",
  "Choose matching moments on both reels, while the relay is still held, and mark the one with the changed door on the left."];
 const messages={"not-the-common-chime":"The needle hasn’t touched the contact.","same-moment-first":"These two frames aren’t from the same moment.",
  "use-a-second-view":"I need two views of the same moment.",
  "sync-first":"Set this reel to the needle contact first.","pick-the-door-frame":"Wind on from the contact before clipping the door frame.","sync-both-reels":"The reels need a common start and two marked frames.",
  "both-relays-released":"Both films are past the point where the relay would let go.","recheck-the-door":"The door matches on these frames.",
  "compare-the-real-jaw":"The staff plate hasn’t confirmed the mark.","found":"The door shifted while the relay was still held.",
  "kept":"The ink date came later, but the stair was gone first."};
 function go(to){if(!Rooms.transitioning()&&!Popups.count()&&linked(live(),to))Rooms.goto(to);}
 // Both views use exactly the same reel controls and persistence.
 function apply(d,key,slot,arg){
   const {e,s,slots}=d,i=slots[slot];
   if(key==="switch"){
     if(s.filed||![0,1].includes(slot))return "unavailable";
     let dest=(i+1)%T.feeds.length;
     if(dest===slots[1-slot])dest=(dest+1)%T.feeds.length;
     slots[slot]=dest;State.setFlag(slotKey,[...slots]);AudioM.woodCatch();return "switched";
   }
   const v=key==="file"?slots[1]:key==="seek"?(s.local[i]+arg+T.frames)%T.frames:null;
   const r=T.act(e,s,key,key==="file"?slots[0]:i,v);
   if(["seen","synced","marked","frame","found","kept"].includes(r)){
     State.setFlag(T.key,s);
     if(r==="kept"){State.setCheckpoint(blur);State.logEvent("survey","Recovered the changed receiving reel order");AudioM.discover();}
     else if(r!=="frame")AudioM.woodCatch();
   }
   return r;
 }
 function act(key,slot,arg){
   if(!good()||!owns(live()))return;
   if((live()===corridor)!==["plate","take"].includes(key))return;
   const r=apply(data(),key,slot,arg);
   if(["seen","synced","marked","frame","found","kept","switched"].includes(r)){Rooms.render();Game.refreshHUD();}
   if(messages[r])RoomFeedback.show(messages[r]);
 }
 function walk(){
   const from=live();if(!good()||!owns(from))return;
   const record={...data(),reelMoved:reelMoved(),nudge};
   ReceivingWitnessTapeNative.open(record,from,(...args)=>apply(record,...args),(to,out,lost)=>{
     requestAnimationFrame(()=>{
       if(live()!==from)return;
       const feedback=()=>{if(lost)RoomFeedback.show("Both tapes still work in the illustrated view.");};
       if(to!==from&&linked(from,to)){
         Rooms.goto(to,null,null,()=>{if(out&&to===corridor&&!lost)go(home);else feedback();});return;
       }
       if(out&&to===corridor&&!lost){go(home);return;}
       Rooms.render();Game.refreshHUD();feedback();
     });
   },messages);
 }
 // A held screen drag is a local optical preview. Commit once on
 // release, or roll it back (no evidence changes) if the gesture is lost.
 function mount(holder,room){
   delete holder.dataset.tapeTouch;
   if(room!==desk||!enabled())return;
   const d=data(),q=Settings.get("quality"),root=holder.querySelector(":scope>svg");
   if(!root||d.s.filed)return;
   holder.dataset.tapeTouch="active";
   for(const [i,id] of [[0,"left"],[1,"right"]]){
     const surface=root.querySelector(`:scope>#layer-back [data-tape-scrub="${id}"]`);
     const viewport=surface?.parentElement.querySelector("[data-tape-preview]");if(!surface||!viewport)continue;
     const feed=d.slots[i],start=d.s.local[feed];let drag=null;
     function paint(steps){
       viewport.innerHTML=A.recorded(d.e,feed,(start+steps+T.frames)%T.frames,q);
     }
     function legal(){
       const state=data();
       return root.isConnected&&live()===desk&&good()&&!state.s.filed&&state.slots[i]===feed&&state.s.local[feed]===start;
     }
     function measured(event){
       return T.scrubSteps((event.clientX-drag.x)*350/drag.width);
     }
     surface.addEventListener("pointerdown",ev=>{
       if(drag||!ev.isPrimary||ev.button!==0||!legal())return;
       const width=surface.getBoundingClientRect().width;if(width<10)return;
       drag={pointer:ev.pointerId,x:ev.clientX,width,steps:0};
       surface.setPointerCapture?.(ev.pointerId);ev.preventDefault();
     });
     surface.addEventListener("pointermove",ev=>{
       if(!drag||drag.pointer!==ev.pointerId||!legal())return;
       const n=measured(ev);
       if(n!==drag.steps){drag.steps=n;paint(n);}
     });
     function end(ev,keep){
       if(!drag||drag.pointer!==ev.pointerId)return;
       const n=keep?measured(ev):0;drag=null;
       if(n&&legal())act("seek",i,n);
       else if(root.isConnected)paint(0);
     }
     surface.addEventListener("pointerup",event=>end(event,true));
     surface.addEventListener("pointercancel",event=>end(event,false));
     surface.addEventListener("lostpointercapture",event=>end(event,false));
   }
 }
 const frame=(hs,preview,id,box,room,text)=>{
   const art=RoomArt.threshold(id,box,{arch:false,open:true,leaf:false,stone:"#74634f",receiving:room,wallFrame:true});
   const hit=preview?"":hs(id,box.x,box.y,box.width,box.height,text,"v_"+id);
   return {art,hit};
 };
 function entry(hs,preview){return enabled()?frame(hs,preview,"tape-entry",{x:941,y:176,width:163,height:351},corridor,"Enter the witness office"):{art:"",hit:""};}
 function scene(id,preview=false){return (hs=()=>{})=>{
   const {e,s,slots}=data();
   const a=frame(hs,preview,id===corridor?"tape-home":"tape-back",id===corridor?{x:125,y:182,width:165,height:350}:{x:125,y:170,width:157,height:346},id===corridor?home:corridor,id===corridor?"Return to Receiving":"Return to the staff mount");
   let art=a.art,hot=a.hit;
   const add=(k,x,y,w,h,name)=>{if(!preview)hot+=hs("tape-"+k,x-w/2,y-h/2,w,h,name);};
   if(id===corridor){
     const b=frame(hs,preview,"tape-console",{x:975,y:181,width:161,height:351},desk,"Enter the recorder booth");
     art+=b.art;hot+=b.hit;
     add("walk",946,637,100,63,"Walk through the witness office");
     add("plate",692,397,148,57,"Slide the jaw imprint into the mount");
     if(s.filed&&!s.recovered)add("take",714,452,140,61,"Take the signed change order");
     add("debris",347,609,151,51,reelMoved()?"Inspect the broken tape":"Nudge the discarded reel");
     return A.corridor(s,Settings.get("quality"),{door:art,hot,moved:reelMoved()});
   }
   add("walk",1089,632,99,63,"Walk through the recorder booth");
   for(let k=0;k<2;k++){
     const h=A.knobs;
     add("rewind-"+k,h.seek[k*2],525,50,51,"Wind the reel back one frame");
     add("advance-"+k,h.seek[k*2+1],525,50,51,"Wind the reel forward one frame");
     add("sync-"+k,h.sync[k],510,42,42,"Align at the shared chime");
     add("mark-"+k,h.mark[k],510,44,42,"Clip this door frame");
     add("switch-"+k,h.switch[k],509,45,41,"Switch camera");
   }
   if(!s.filed)add("file",...A.knobs.report,137,45,"Compare the clipped frames");
   return A.stage(e,s,slots,Settings.get("quality"),{door:art,hot});
 };}
 const actions={"tape-entry":()=>go(corridor),"tape-home":()=>go(home),"tape-console":()=>go(desk),"tape-back":()=>go(corridor),
   "tape-walk":walk,"tape-debris":()=>{
      if(!good()||live()!==corridor)return;
      const moved=reelMoved(),focused=document.activeElement?.dataset.hs==="tape-debris",line=nudge();
      if(!moved){
        Rooms.render();Game.refreshHUD();
        if(focused)document.querySelector('#scene-holder [data-hs="tape-debris"]')?.focus({preventScroll:true});
        if(Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
          document.querySelector("#scene-holder [data-rwt-reel-motion]")?.animate?.([
            {transform:"translate(0,0) rotate(0deg)"},{transform:"translate(-24px,2px) rotate(-7deg)"}
          ],{duration:250,easing:"cubic-bezier(.18,.65,.29,1)"});
        }
      }
      RoomFeedback.show(line);
   },"tape-plate":()=>act("plate"),"tape-take":()=>act("take"),"tape-file":()=>act("file"),
   ...Object.fromEntries([0,1].flatMap(i=>[["tape-rewind-"+i,()=>act("seek",i,-1)],["tape-advance-"+i,()=>act("seek",i,1)],
     ["tape-sync-"+i,()=>act("sync",i)],["tape-mark-"+i,()=>act("mark",i)],["tape-switch-"+i,()=>act("switch",i)]]))};
 return Object.freeze({owns,linked,listed:()=>enabled()?[corridor,desk]:[],entry,scene,mount,actions,journal,receipt,objective,hints});
})(ReceivingWitnessTape,ReceivingWitnessTapeArt);
