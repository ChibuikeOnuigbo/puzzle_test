"use strict";
const BlindPassageRoom=((D,A)=>{
 const here=()=>State.get().room;
 const ink=()=>State.flag("fullSurvey")===true&&StitchedPlan.state(State.flag(StitchedPlan.key),StitchedPlan.edition(State.get().counts.code)).kept;
 const flag=()=>D.safe(State.flag(D.key),ink()),active=()=>!Rooms.transitioning()&&!Popups.count();
 const owns=r=>D.owns(r)||r===ReturnTicket.room;
 const linked=(a,b)=>(a===ReturnTicket.room||b===ReturnTicket.room)?ReturnTicketRoom.linked(a,b,flag().open):D.link(a,b,flag(),ink());
 const listed=()=>flag().open?[D.room]:[];
 const scene=hs=>A.render(Settings.get("quality"),flag(),hs);
 const preview=()=>A.render(Settings.get("quality"),flag(),()=>"",true);
 const stitch=preview=>ink()?A.stitched(flag(),preview):"";
 const north=preview=>ink()?A.north(flag(),preview):"";
 const anchor=(r,hs)=>ink()?A.spot(r,hs,flag()):"";
 const objective=()=>here()===D.room&&!flag().witness?"Recover the message behind the returns":null;
 const hints=["The strip shows a cut beside the fitting table. Open the lattice.",
  "The bent lever is just inside the old recorder return. Move it from this side.",
  "Once the return opens, take the note beside the opened lining. Both ways are then ordinary passage."];
 const journal=()=>flag().witness?'<section class="investigation-journal"><h3>Behind the Returns</h3><p>Mara used the old maintenance passage to avoid the recorder. The note remembers every knock the public ledger left out.</p></section>':"";
 function move(r){if(active()&&linked(here(),r))Rooms.goto(r);}
 function handle(id){
  const r=here(),s=flag();
  if(!active()||(id==="open"?r!==D.source:r!==D.room))return;
  const result=D.act(s,id,ink());if(!result)return;
  const focus=document.activeElement?.matches(":focus-visible");
  State.setFlag(D.key,s);Rooms.render();Game.refreshHUD();
  if(result==="witness"){
   State.logEvent("survey","Recovered Mara’s return note inside the maintenance passage");
   AudioM.discover();
   Puzzles.paperPopup("A WAY BACK",'<p>Do not knock again. The time recorder hears the knocks and calls them arrivals. If you have the plan, take the narrow way back. I’ll leave the lever open.</p><p><em>Mara</em></p>');
  }else{
   AudioM.woodCatch();
   if(focus){
    const n=result==="panel"?"entry":"clock";
    document.querySelector('#scene-holder>svg>#hotspots [data-hs="bp-'+n+'"]')?.focus({preventScroll:true});
   }
  }
 }
 const actions={"bp-open":()=>handle("open"),"bp-fold":()=>handle("fold"),"bp-witness":()=>handle("witness"),
  "bp-entry":()=>move(D.room),"bp-from-clock":()=>move(D.room),"bp-back":()=>move(D.source),"bp-clock":()=>move(D.receiver)};
 return Object.freeze({owns,linked,listed,scene,preview,stitch,north,anchor,objective,hints,journal,actions});
})(BlindPassage,BlindPassageArt);
