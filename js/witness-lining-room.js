/* The ordinary passage remains open while the player repairs the coat. */
"use strict";
const WitnessLiningRoom=((M,A)=>{
 const home="cornerstock",hoop="lininghoop",sample="liningsample",rooms=[hoop,sample],owns=id=>rooms.includes(id);
 const enabled=()=>State.flag("fullSurvey")===true&&Boolean(CornerDepositionRoom.receipt());
 const here=()=>State.get().room;
 const linked=(a,b)=>enabled()&&((a===home&&b===hoop)||(a===hoop&&b===home)||(a===hoop&&b===sample)||(a===sample&&b===hoop));
 const data=()=>{const e=M.edition(State.get().counts.code);return {e,s:M.restore(e,State.flag(M.key))};};
 const story="Mara stitched the original evacuation name into the wet coat. The lining still carries her initials on the dry side; the painted inventory never recorded the person inside it.";
 const receipt=()=>data().s.filed?"<p>"+story+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>The Witness Lining</h3>'+receipt()+'</section>':"";
 const pending=()=>State.flag("witnessLiningRequired")===true&&enabled()&&!data().s.filed;
 const objective=()=>enabled()&&owns(here())&&!data().s.filed?"Find the thread path on both faces of the coat":null;
 const hints=[
  "The worn coat keeps different stitches on its two faces. Check the side with the knotted starting eyelet.",
  "On the hoop, match the eyelets by their marks. Turn it over after each stitch; the running end passes through to the other face.",
  "Close the tension clamp only after stitching all six eyelets. Undo a stitch with the loose end or the left lever."
 ];
 const comments={short:"There’s still a loose end.",snag:"It pulls the cloth the wrong way.",found:"There’s something between the layers.",filed:"Mara. That’s her stitch.",
  "other-face":"The end of the cord is underneath.",used:"I’ve already used that eyelet."};
 function to(room){if(!Rooms.transitioning()&&!Popups.count()&&linked(here(),room))Rooms.goto(room);}
 function doIt(verb,n){
  const loc=here(),valid=verb==="turn-witness"?loc===sample:loc===hoop;
  if(!enabled()||!valid||Rooms.transitioning()||Popups.count())return;
  const {s,e}=data(),out=M.act(s,e,verb,n);
  if(["turned","undone","laced","snag","found","filed"].includes(out)){
   State.setFlag(M.key,s);Rooms.render();Game.refreshHUD();
   if(out==="turned"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    for(const cloth of document.querySelectorAll("#scene-holder>svg > [data-lining-cloth],#scene-holder>svg > [data-lining-face]"))
     cloth.animate([{transform:"scaleX(.06)",transformOrigin:"640px 360px",opacity:.55},{transform:"scaleX(1)",transformOrigin:"640px 360px",opacity:1}],{duration:215,easing:"cubic-bezier(.22,.53,.34,1)"});
   }
   if(out==="filed"){State.logEvent("survey","Recovered the original name from the coat lining");State.setCheckpoint(story);AudioM.discover();}
   else if(out==="laced"||out==="undone")AudioM.click();
   else AudioM.woodCatch();
  }
  if(comments[out])RoomFeedback.show(comments[out]);
 }
 const door=(id,to,x,w)=>RoomArt.threshold(id,{x,y:220,width:w,height:324},{open:true,leaf:false,arch:false,stone:"#5a4b3f",receiving:to});
 const entry=(hs,preview)=>enabled()&&!preview?{art:door("lining-entry",hoop,991,153),hit:hs("lining-entry",991,220,153,324,"Enter the sewing room","v_lining-entry")}:{art:"",hit:""};
 const scene=(id,preview=false)=>(hs=()=>{})=>{
  const {s,e}=data(),witness=id===sample,face=witness?s.clue:s.face;
  const b=(id,x,y,w,h,name)=>hs("lining-"+id,x,y,w,h,name,"v_lining-"+id);
  let doors="",hit="";
  if(!preview){
   const left=witness?hoop:home;doors=door("lining-to-"+left,left,134,152);
   hit=b("to-"+left,134,220,152,324,witness?"Return to the hoop":"Return to the drying shelf");
   if(!witness){doors+=door("lining-to-"+sample,sample,1002,152);hit+=b("to-"+sample,1002,220,152,324,"Enter the coat alcove");}
   hit+=b(witness?"turn-witness":"turn-hoop",567,562,116,60,witness?"Turn the old coat over":"Turn the sewing hoop over");
   if(!witness&&!s.filed){
    if(!s.pressed)M.holes.forEach((_,i)=>{const [x,y]=M.xy(i,face);hit+=b("hole-"+i,x-54,y-49,108,98,A.names[i]+" eyelet");});
    hit+=b("slacken",442,561,114,60,"Pull one stitch out")+b("tension",697,561,114,60,"Tension the cord");
    if(s.pressed)hit+=b("take",869,291,105,101,"Take the original name from the lining");
   }
  }
  if(witness){const next=DryStairWitnessRoom.entry(hs,preview);doors+=next.art;hit+=next.hit;}
  return A.scene(s,e,{witness,q:Settings.get("quality"),doors,hit});
 };
 const verbs=["turn-hoop","turn-witness","slacken","tension","take"];
 const actions={"lining-entry":()=>to(hoop),
  ...Object.fromEntries([home,...rooms].map(id=>["lining-to-"+id,()=>to(id)])),
  ...Object.fromEntries(verbs.map(k=>["lining-"+k,()=>doIt(k)])),
  ...Object.fromEntries(M.holes.map((_,i)=>["lining-hole-"+i,()=>doIt("hole",i)]))};
 return {owns,enabled,linked,listed:()=>enabled()?rooms:[],pending,objective,hints,receipt,journal,entry,scene,actions};
})(WitnessLining,WitnessLiningArt);
