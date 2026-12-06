/* The side view leaves the ordinary bathroom exit intact. The proof is a
 * physical register of old copper, water and cloth, never a code gate. */
"use strict";
const ColdGlassRoom=((M,A)=>{
 const home="bathroom",bay="coldglassbay",prep="coldglassprep";
 const rooms=[bay,prep],owns=r=>rooms.includes(r);
 const live=()=>State.get().room,enabled=()=>State.flag("fullSurvey")===true;
 const linked=(a,b)=>enabled()&&[[home,bay],[bay,prep]].some(p=>p.includes(a)&&p.includes(b)&&a!==b);
 const data=()=>{const e=M.edition(State.get().counts.code);return {e,s:M.restore(e,State.flag(M.key))};};
 const pending=()=>enabled()&&State.flag("coldGlassRequired")===true&&!data().s.filed;
 const lead="There are prints on both faces of the service glass. Someone answered Mara from the adjoining recess; the official report had it painted shut.";
 const receipt=()=>enabled()&&data().s.filed?"<p>"+lead+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>The Cold Glass</h3>'+receipt()+'</section>':"";
 const objective=()=>enabled()&&owns(live())&&!data().s.filed?"Make a proof from both sides of the glass":null;
 const hints=[
  "The old shim left dents in the brass holder in the tool room. Match its feet to the dents.",
  "The return chute has a bright washed channel. Use the same side at the bay, not the scale-encrusted channel.",
  "Take the cloth. Wipe the protected dry band and turn the pane to lift the impression from its other face."
 ];
 const notes={catches:"A foot sits on the brass, not in a dent.",seated:"The old feet sit flush.",fogged:"The warm water finds its channel.",
  "no-cloth":"My sleeve would leave a mark. There’s a cloth here.","other-side":"The back is under glass. I can turn the whole pane.",
  flow:"The wrong channel leaves nothing to lift.",smudged:"Only a clean edge here.",marked:"That print is on the glass, not in it.",filed:"There was someone on the other side."};
 function go(to){
  if(!linked(live(),to)||Rooms.transitioning()||Popups.count())return;
  if(to===bay){
   const {e,s}=data();if(!s.seen){M.act(e,s,"side",0);State.setFlag(M.key,s);}
  }
  Rooms.goto(to);
 }
 function use(kind,n){
  const id=live();
  if(!enabled()||Rooms.transitioning()||Popups.count())return;
  if((kind==="piece"?id!==prep:id!==bay))return;
  const {e,s}=data();let out;
  if(kind==="turn"){
    M.act(e,s,"side",1-s.view);out="side";
  }else out=M.act(e,s,kind,n);
  if(out==="unchanged"||(out==="filed"&&kind!=="keep"))return;
  if(["piece","slid","flipped","seated","fogged","cloth","side","marked","removed","filed"].includes(out)){
   State.setFlag(M.key,s);
   if(out==="filed"){State.setCheckpoint(lead);State.logEvent("survey","Preserved Mara’s two-sided print");AudioM.discover();}
   else if(out==="cloth")AudioM.pickup();else AudioM.woodCatch();
   Rooms.render();Game.refreshHUD();
   if(out==="side"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
     // The pivot belongs to the basin. Only the pane moves; supports,
     // cloth and spindle never slide sideways with the view.
     const face=document.querySelector("#scene-holder>svg [data-cold-faced]");
     face?.animate([{transform:"scaleX(.22)",opacity:.82},{transform:"scaleX(1)",opacity:1}],{duration:250,easing:"cubic-bezier(.24,.54,.37,1)"});
   }
  }else if(out==="catches")AudioM.woodCatch();
  if(notes[out])RoomFeedback.show(notes[out]);
 }
 function walkNative(){
  if(live()!==bay||!enabled()||Rooms.transitioning()||Popups.count())return;
  const {e,s}=data(),before=s.filed;
  const ok=ColdGlassNative.open(e,s,{save(next){State.setFlag(M.key,next);},leave(id,lost){
   if(s.filed&&!before){State.setCheckpoint(lead);State.logEvent("survey","Preserved Mara’s two-sided print");}
   if(lost)RoomFeedback.show("I can still use the glass from the recess.");
   if(id!==bay)requestAnimationFrame(()=>go(id));else{Rooms.render();Game.refreshHUD();}
  }});
  if(!ok)RoomFeedback.show("I can still use the glass from the recess.");
 }
 const entry=hs=>enabled()?hs("coldglass-entry",1219,311,46,138,"Turn to the wash recess"):"";
 const scene=(id,preview=false)=>(hs=()=>{})=>{
  const {s,e}=data(),isBay=id===bay,kind=isBay?"bay":"prep";
  let hit="",door="";
  const spot=(k,x,y,w,h,label)=>{if(!preview)hit+=hs("coldglass-"+k,x,y,w,h,label,"v_coldglass-"+k);};
  if(isBay){
   spot("back",27,329,51,117,"Turn back to the bath");
   spot("native",103,628,108,55,"Walk around the glass");
   door=RoomArt.threshold("coldglass-to-prep",{x:1003,y:157,width:155,height:341},{open:true,leaf:false,arch:false,stone:"#675345",receiving:prep});
   spot("to-prep",1003,157,155,341,"Enter the tool room");
   if(!s.filed){
    spot("turn",894,291,85,109,"Turn the pane on its hinge");
    if(!s.cloth)spot("cloth",913,483,74,73,"Take the folded cloth");
    if(!s.seated){
     for(const [i,x,y] of A.stops)spot("offset-"+i,x-42,y-24,84,48,"Slide the copper to the "+["first","second","third","fourth"][i]+" stop");
     spot("flip",384,591,129,64,"Turn the loose copper spacer over");
     spot("seat",720,591,126,65,"Seat the copper feet in the holder");
    }else{
     spot("feed-0",206,480,92,79,"Open the left feed");
     spot("feed-1",312,492,88,77,"Open the right feed");
     spot("remove",718,593,126,62,"Lift the copper spacer");
     if(s.wet!==null)for(let i=0;i<8;i++){const [x,y]=A.point(s.view===1,(i+.5)/8,.64);spot("wipe-"+i,x-28,y-57,54,108,"Wipe the "+["first","second","third","fourth","fifth","sixth","seventh","last"][i]+" band");}
     if(s.clear===3)spot("keep",485,594,179,69,"Lift the two impressions");
    }
   }
  }else{
   door=RoomArt.threshold("coldglass-to-bay",{x:114,y:157,width:155,height:341},{open:true,leaf:false,arch:false,stone:"#685f51",receiving:bay});
   spot("to-bay",114,157,155,341,"Return to the glass");
   if(!s.seated&&!s.filed)for(const [i,x,y] of A.shelf)spot("piece-"+i,x-50,y-31,100,76,"Take the copper spacer from this hook");
  }
  return A.scene(kind,e,s,{door,hit,quality:Settings.get("quality"),preview});
 };
 const actions={"coldglass-entry":()=>go(bay),"coldglass-back":()=>go(home),"coldglass-to-prep":()=>go(prep),"coldglass-to-bay":()=>go(bay),"coldglass-native":walkNative,
   ...Object.fromEntries(["turn","cloth","flip","seat","remove","keep"].map(n=>["coldglass-"+n,()=>use(n)])),
   ...Object.fromEntries([["piece",4],["offset",4],["feed",2],["wipe",8]].flatMap(([name,n])=>Array.from({length:n},(_,i)=>["coldglass-"+name+"-"+i,()=>use(name,i)])))};
 return Object.freeze({owns,linked,listed:()=>enabled()?rooms:[],pending,objective,hints,receipt,journal,entry,scene,actions});
})(ColdGlass,ColdGlassArt);
