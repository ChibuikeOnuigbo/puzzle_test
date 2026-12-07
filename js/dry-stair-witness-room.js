/* The staircase stays usable whichever witness you speak to. */
"use strict";
const DryStairWitnessRoom=((M,A)=>{
 const home="liningsample",hub="drystairjunction",rail="drystairrail",shutter="drystairshutter";
 const rooms=[hub,rail,shutter],owns=r=>rooms.includes(r);
 const enabled=()=>State.flag("fullSurvey")===true&&!!WitnessLiningRoom.receipt();
 const live=()=>State.get().room;
 const linked=(a,b)=>enabled()&&(a===hub&&[home,rail,shutter].includes(b)||b===hub&&[home,rail,shutter].includes(a));
 const data=()=>{const e=M.edition(State.get().counts.code);return {e,s:M.restore(e,State.flag(M.key))};};
 const pending=()=>State.flag("dryStairWitnessRequired")===true&&enabled()&&!data().s.first;
 const evidence={
  rail:"The old rail stops before the repainted riser. The porter held the lower tread open so the last evacuee could cross.",
  shutter:"Through the shutter, the original mark proves Mara was above the flood line. She saw the last evacuee reach the lower stair."
 };
 const receipt=()=>{
  const {s}=data();return s.first?"<p>"+evidence[s.first]+"</p>"+(s.rail&&s.shutter?"<p>The other witness confirmed the same crossing from the opposite side.</p>":""):"";
 };
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>Two Witnesses, One Dry Stair</h3>'+receipt()+'</section>':"";
 const objective=()=>{
  if(!enabled()||!owns(live())||data().s.first)return null;
  return live()===rail?"Seat the gauge across the original rub marks":live()===shutter?"Read the plate from both sides of the shutter":"Follow either witness to the old stair";
 };
 const hints=[
  "Either witness can file the crossing. The ordinary door remains open.",
  "At the bench, align both gauge pins with the old rub marks. The bent pin changes sides when you turn it over.",
  "At the shutter, look from each step. Only one rubbing matches the near and far marks."
 ];
 const notes={catches:"One pin still catches on the rail.",flush:"Both pins sit in the old wear.",painted:"That rubbing uses the repainted edge.",
  "one-view":"I haven’t seen the other side.",clear:"Both marks match the original.",filed:"He held it open until the stair was empty."};
 const go=id=>{if(!Rooms.transitioning()&&!Popups.count()&&linked(live(),id))Rooms.goto(id);};
 function use(op,n){
  const loc=live(),allowed=(loc===rail&&["stop","flip","seat","read-rail"].includes(op))||(loc===shutter&&["side","observe","card","lift","read-shutter"].includes(op));
  if(!allowed||!enabled()||Rooms.transitioning()||Popups.count())return;
  const {e,s}=data(),out=M.act(e,s,op,n);
  if(["slid","turned","shifted","seen","overlaid","flush","catches","painted","clear","filed"].includes(out)){
   State.setFlag(M.key,s);Rooms.render();Game.refreshHUD();
   if(out==="filed"){
     State.setCheckpoint(evidence[loc===rail?"rail":"shutter"]);State.logEvent("survey",loc===rail?"Dated the original dry-stair rail":"Confirmed Mara’s sightline at the dry stair");
     AudioM.discover();
   }else if(out==="seen"||out==="card")AudioM.click();else AudioM.woodCatch();
  }
  if(notes[out])RoomFeedback.show(out==="filed"&&loc===shutter?"I can see where she waited.":notes[out]);
  else if(out==="seen")RoomFeedback.show(n===1?"The far mark sits below the new paint.":"The near edge still has its mark.");
 }
 function openNative(){
  if(live()!==hub||!enabled()||Rooms.transitioning()||Popups.count())return;
  const {e,s}=data(),beforeRail=s.rail,beforeShutter=s.shutter;
  const opened=DryStairNative.open(e,s,{save(next){
    State.setFlag(M.key,next);
  },leave(next,lost){
    if(!beforeRail&&s.rail)State.logEvent("survey","Dated the original dry-stair rail");
    if(!beforeShutter&&s.shutter)State.logEvent("survey","Confirmed Mara’s sightline at the dry stair");
    if(s.first)State.setCheckpoint(evidence[s.first]);
    if(lost)RoomFeedback.show("The room view still holds the stair.");
    if(next!==hub)requestAnimationFrame(()=>go(next));else{Rooms.render();Game.refreshHUD();}
  }});
  if(!opened)RoomFeedback.show("The room view still holds the stair.");
 }
 const talk=()=>{
  if(!enabled()||Rooms.transitioning()||Popups.count())return;
  RoomFeedback.show(live()===rail?"“It dragged on those pins long before they painted the tread.”":"“I saw her from the far step, and again from the near one.”");
 };
 const door=(id,to,x,w)=>RoomArt.threshold(id,{x,y:219,width:w,height:328},{open:true,leaf:false,arch:false,stone:"#61534a",receiving:to});
 const entry=(hs,preview)=>enabled()&&!preview?{art:door("drystair-entry",hub,988,157),hit:hs("drystair-entry",988,219,157,328,"Follow the dry stair","v_drystair-entry")}:{art:"",hit:""};
 const scene=(id,preview=false)=>(hs=()=>{})=>{
  const {s,e}=data(),kind=id===rail?"rail":id===shutter?"shutter":"junction",b=(id,x,y,w,h,name)=>hs("drystair-"+id,x,y,w,h,name,"v_drystair-"+id);
  let doors="",hit="";
  const portal=(to,x,label,w=156)=>{doors+=door("drystair-to-"+to,to,x,w);hit+=b("to-"+to,x,219,w,328,label);};
  if(!preview){
   portal(id===hub?home:hub,124,id===hub?"Return to the coat alcove":"Return to the dry stair");
   if(id===hub){
    portal(rail,848,"Visit the porter’s bench",151);portal(shutter,1021,"Visit the half-open shutter",151);
    hit+=b("native",580,611,101,52,"Walk beside the dry stair");
   }
   if(id===rail){
    hit+=b("speak",954,307,67,97,"Listen to the porter");
    if(!s.rail){
     for(const [i,x] of M.stops.entries())hit+=b("stop-"+i,x-33,444,66,51,"Slide to the "+["first","second","middle","fourth","fifth"][i]+" notch");
     hit+=b("flip",413,553,102,61,"Turn the bent gauge pin")+b("seat",645,553,104,61,"Lower both gauge pins");
     if(s.seat)hit+=b("read-rail",812,446,86,77,"Take the porter’s rail impression");
    }
   }
   if(id===shutter){
    hit+=b("speak",s.side===1?942:313,305,68,93,"Listen to the shutter witness");
    hit+=b("side-0",376,448,89,55,"Stand at the near step")+b("side-1",792,448,95,55,"Stand at the far step");
    hit+=b("observe",s.side===1?623:516,s.side===1?267:257,113,106,"Inspect the original "+(s.side===1?"far":"near")+" mark");
    if(!s.shutter){
     A.trayPads.forEach((x,i)=>{hit+=b("card-"+i,x-53,548,106,64,"Overlay the "+["first","second","third","fourth"][i]+" rubbing");});
     hit+=b("lift",883,370,57,59,"Lift the selected rubbing");
     if(s.fit)hit+=b("read-shutter",868,168,89,77,"Take the window witness rubbing");
    }
   }
  }
  return A.scene(kind,e,s,{quality:Settings.get("quality"),doors,hit,assetRoot:"art"});
 };
 const verb=["flip","seat","read-rail","lift","read-shutter"];
 const actions={"drystair-entry":()=>go(hub),"drystair-native":openNative,"drystair-speak":talk,"drystair-observe":()=>use("observe",data().s.side),
  ...Object.fromEntries([home,...rooms].map(id=>["drystair-to-"+id,()=>go(id)])),
  ...Object.fromEntries(verb.map(n=>["drystair-"+n,()=>use(n)])),
  ...Object.fromEntries(M.stops.map((_,i)=>["drystair-stop-"+i,()=>use("stop",i)])),
  ...Object.fromEntries(A.trayPads.map((_,i)=>["drystair-card-"+i,()=>use("card",i)])),
  "drystair-side-0":()=>use("side",0),"drystair-side-1":()=>use("side",1)};
 return {owns,linked,listed:()=>enabled()?rooms:[],pending,objective,hints,receipt,journal,entry,scene,actions};
})(DryStairWitnesses,DryStairWitnessArt);
