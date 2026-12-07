"use strict";
const PinPocketRoom=((M,A)=>{
 const key="pin-pocket-v1",r=()=>State.get().room,e=()=>M.edition(State.get().counts.code),read=()=>M.init(e(),State.flag(key));
 const owns=room=>M.rooms.includes(room),enabled=()=>State.flag("fullSurvey")===true&&!!LevelTableRoom.receipt();
 const linked=(a,b)=>enabled()&&M.link(a,b),listed=()=>enabled()?M.rooms:[];
 const fact="The holes in the folded pocket land on the original press pins. Mara hid the witness's return inside a packet the office had shelved as blank.";
 const receipt=()=>read().done?"<p>"+fact+"</p>":"";
 const journal=()=>read().done?'<section class="investigation-journal"><h3>The Punched Pocket</h3>'+receipt()+'</section>':"";
 const objective=()=>owns(r())&&!read().done?"Fold the punched sheet to the register":null;
 const hints=[
   "Take the wide punched sheet. Look at the original pins in the other room; use the little registration corner to orient the two views.",
   "Fold the paper along one crease, then the other. A hole remains open only where every sheet has a hole underneath it.",
   "Turn the closed packet in the press until its open holes occupy the exact same places as the visible pins. Unfolding never loses your sheet."
 ];
 const feedback={take:"There are holes in the parts they called blank.",fold:"The holes overlap.",close:"Only holes through every leaf stay open.",
   "needs-paper":"The press needs its perforated sheet.",unfolded:"Close both leaves before trying the pins.",miss:"The pins catch on the paper. Nothing tore.",
   "no-reference":"I need to see the original pin register.",press:"The pins passed through every leaf.",record:"That packet was never blank."};
 function go(next){if(linked(r(),next)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(next);}
 function travel(from,to){if(from===to||!enabled()||!owns(to))return;const s=read();if(M.visit(s,to))State.setFlag(key,s);}
 function run(id,n){
   if(!enabled()||!owns(r())||Rooms.transitioning()||Popups.count())return;
   const s=read(),event=M.act(s,e(),r(),id,n);if(!event)return;
   const ok=["take","fold","close","rotate","open","press","record"].includes(event);
   if(ok){
     State.setFlag(key,s);
     if(event==="record"){
       State.setCheckpoint(fact);State.logEvent("survey","Recover the witness's folded packet");
     }
     if(event==="press"||event==="record")AudioM.discover();else AudioM.woodCatch();
     Rooms.render();Game.refreshHUD();
     if(!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
       const paper=document.querySelector("#scene-holder [data-pp-leaf]");
       const transform=event==="fold"?(n===0?"scaleX(.96)":"scaleY(.95)"):event==="close"?"scaleY(.94)":event==="rotate"?"rotate(-3deg)":null;
       if(paper&&transform)paper.animate([{transform,transformOrigin:"616px 344px"},{transform:"none",transformOrigin:"616px 344px"}],
         {duration:205,easing:"cubic-bezier(.22,.61,.43,1)"});
     }
   }else if(event==="miss")AudioM.woodCatch();
   if(feedback[event])RoomFeedback.show(feedback[event]);
 }
 const entry=hs=>enabled()?A.entry(hs):{art:"",hit:""};
 const scene=room=>hs=>A.scene(room,read(),e(),hs,Settings.get("quality"));
 const preview=room=>()=>A.scene(room,read(),e(),()=>"",Settings.get("quality"),true);
 const actions={ "pp-entry":()=>go(M.vest),"pp-take":()=>run("take"),
   ...Object.fromEntries([M.home,...M.rooms].map(room=>["pp-to-"+room,()=>go(room)])),
   ...Object.fromEntries([0,1].map(n=>["pp-fold-"+n,()=>run("fold",n)])),
   ...Object.fromEntries(["close","rotate","open","press","record"].map(id=>["pp-"+id,()=>run(id)])),
 };
 return {owns,linked,listed,receipt,journal,objective,hints,travel,entry,scene,preview,actions};
})(PinPocket,PinPocketArt);
