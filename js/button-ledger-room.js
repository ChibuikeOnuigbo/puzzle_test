"use strict";
const ButtonLedgerRoom=(()=>{
 const M=ButtonLedger,key="button-ledger",hooks="buttonhooks",desk="buttondesk",home="rainarchive";
 const owns=r=>r===hooks||r===desk;
 const seed=()=>State.get().counts.code;
 const state=()=>M.normalize(State.flag(key),seed());
 const enabled=()=>State.flag("fullSurvey")===true&&RainRoom.done()&&!State.get().ending;
 const listed=()=>enabled()?[hooks,desk]:[];
 const done=()=>state().filed;
 const linked=(a,b)=>enabled()&&(a===hooks&&(b===home||b===desk)||b===hooks&&(a===home||a===desk));
 const entryArt=()=>enabled()?'<g id="v_button-entry">'+ButtonLedgerArt.door(333,321,142,209,"hook")+'</g>':"";
 const entrySpot=hs=>enabled()?hs("button-entry",326,315,150,216,"Walk into the old coat-check","v_button-entry"):"";
 const receipt="The porter paid three clothing allowances, not three fares. Nell’s coat was marked returned before anyone had brought her back.";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Button Ledger</h3><p>'+receipt+'</p></section>':"";
 const objective=()=>owns(State.get().room)&&!done()?"Read the old coat check":null;
 const hints=[
   "The shapes on the hanging tags match the cutouts in the rain sleeve.",
   "Count the buttons still sewn to each coat. Loose buttons don't belong on the register.",
   "Fit the sleeve in the desk. Set each row to the count for the shape above it, then pull the lever."
 ];
 function go(r){if(linked(State.get().room,r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);}
 function use(id,n){
   const r=State.get().room;
   if(!enabled()||!owns(r)||Rooms.transitioning()||Popups.count())return;
   const s=state(),out=M.act(s,seed(),r,id,n);
   if(["ignored","filed"].includes(out))return;
   if(["lifted","placed","turned","printed"].includes(out)){
     const focus=document.activeElement?.dataset?.hs;
     State.setFlag(key,s);Rooms.render();Game.refreshHUD();
     if(focus)document.querySelector('#hotspots [data-hs="'+focus+'"]')?.focus({preventScroll:true});
     if(out==="printed"){State.logEvent("survey","Kept the porter’s clothing allowance from the Button Ledger");AudioM.discover();}
     else AudioM.woodCatch();
   }
   const cue={unset:"The empty row won’t catch.",mismatch:"The sleeve lifts. One of the rows doesn’t match.",printed:"The original allowance slides out."};
   if(cue[out])RoomFeedback.show(cue[out]);
 }
 const actions={"button-entry":()=>go(hooks),"button-home":()=>go(home),"button-desk":()=>go(desk),"button-hooks":()=>go(hooks),
    "button-lift":()=>use("lift"),"button-seat":()=>use("seat"),"button-pull":()=>use("pull"),
    ...Object.fromEntries([0,1,2].map(i=>["button-set-"+i,()=>use("set",i)]))};
 return {owns,listed,enabled,done,linked,entryArt,entrySpot,objective,hints,journal,actions,
   preview:()=>ButtonLedgerArt.scene(hooks,state(),M.edition(seed()),()=>"",Settings.get("quality"),true),
   scene:hs=>ButtonLedgerArt.scene(State.get().room,state(),M.edition(seed()),hs,Settings.get("quality"))};
})();
