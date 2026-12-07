"use strict";
const SoftLandingRoom=(M=>{
 const {home,bay,store}=M,here=()=>State.get().room,seed=()=>State.get().counts.code;
 const get=()=>M.restore(State.flag(M.key));
 const open=()=>State.flag("fullSurvey")===true&&State.flag("operatorTrailRequired")===true&&OperatorTrail.checks()>=4;
 const link=(a,b)=>M.links(a,b,open(),get());
 const ready=()=>!Popups.count()&&!Rooms.transitioning();
 const go=to=>{if(ready()&&link(here(),to)){AudioM.creakDoor();Rooms.goto(to);}};
 const p=(d,f="#2b2421",s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const words=["The office counted two parcels. They never looked beneath the runner.", "Mara covered the loading plank first, so we could get down without one scrape. My sister got her shoe back. It was still tied. — Nell"];
 const hints=["The loading board needs a brace. Look for the notch worn by its weight.",
  "Lower the board until its free end is just above the stone. Too high leaves a drop.","Lay the folded runner over the smooth board before crossing."];
 function letter(){
  const body=document.createElement("div");
  for(const row of words){const line=document.createElement("p");line.textContent=row;body.append(line);}
  body.append(FieldNotebook.excerptButton("soft-landing:parcels","The uncounted parcels",words));
  Popups.open({title:"THE UNCOUNTED PARCELS",bodyEl:body});
 }
 function act(action,n){
  if(!ready())return;
  const old=get();
  if(here()===store&&action==="file"&&old.filed){letter();return;}
  const {s,result}=M.act(old,action,n,seed(),here());
  if(!result)return;
  const problem={unset:"The board has nothing under its weight.",missed:"That hook doesn’t reach the board.",
   high:"The last step is still too high.",slides:"My shoe slips on the bare wood."}[result];
  if(problem){AudioM.woodCatch();RoomFeedback.show(problem);return;}
  State.setFlag(M.key,s);
  if(result==="cross"){go(store);return;}
  const focus=document.activeElement?.dataset?.hs;
  RoomFeedback.clear();Rooms.render();Game.refreshHUD();
  if(result==="filed"){State.logEvent("survey","Followed Mara’s route down the concealed loading leaf");AudioM.discover();}
  else if(result==="took")AudioM.pickup();
  else AudioM.woodCatch();
  if(focus){
   const nodes=document.querySelector("#scene-holder > svg #hotspots");
   (nodes?.querySelector(`[data-hs="${focus}"]`)??nodes?.querySelector('[data-hs="sf-runner"]'))?.focus({preventScroll:true});
  }
  if(result==="filed")letter();
 }
 function homeArt(){return open()?`<g id="v_sf-enter">${p("M953 623l36-40h102l45 40Z","#2f2521","#8c7458",5)}${p("M964 619l30-28h94l36 28Z","#574537","#382e28",3)}
 ${p("M1011 606q13-20 29 0l-2 5h-25Z","none","#aa8a60",3)}${p("M995 612h109","none","#9c815d",1.6)}</g>`:"";}
 const homeSpots=()=>open()?[["sf-enter",944,574,199,61,"Lift the loading hatch below the service stairs","v_sf-enter"]]:[];
 function entry(id,x,to){
  return `<g data-wall-frame="${x},202,150,319">`+RoomArt.threshold(id,{x:x+10,y:213,width:130,height:308},
   {arch:false,leaf:false,stone:"#705e54",receiving:to,apertureDetail:p("M20 255h90m-83-23h78m-68-27h58","none","#aa916d",2)})+"</g>";
 }
 function work(s,spot){
  const floor=518,origin=497,base=118,dx=x=>origin+x*187,dy=y=>floor-y*base;
  const xEnd=dx(M.run),yEnd=dy(M.lip(s.angle)),hi=dy(M.hinge);
  const leaf=p(`M${origin} ${hi}L${xEnd} ${yEnd}l68-54L${origin+56} ${hi-52}Z`,"url(#sf-oak)","#2e251f",5)+
    p(`M${origin} ${hi+6}L${xEnd} ${yEnd+8}l66-53`,"none","#86674b",4)+
    [-10,-21,-34,-41].map(i=>p(`M${origin-i*.95} ${hi+i}L${xEnd-i*1.1} ${yEnd+i}`,"none","#aa895f",1)).join("");
  const roller=`<g id="v_sf-runner" data-soft-runner="${s.runnerDown?"laid":"rolled"}">`+(s.runnerDown?
   p(`M${origin+14} ${hi-9}L${xEnd+12} ${yEnd-8}l49-34L${origin+49} ${hi-43}Z`,"#986c5a","#5a3e38",3):
   p("M529 565q38-15 83 4l-5 20h-79Z","#915e50","#4e372e",4)+p("M538 572q19 10 59 1","none","#c09474",3))+"</g>";
  const leg=(x,y)=>p(`M${x} ${y}v${floor-y}l-13 8m13-9 24 4`,"none","#463630",8)+
   p(`M${x-9} ${y+1}q9 18 18-1`,"none","#a88865",4);
  const cue=M.cue(seed());
  const hardware=p("M523 210h215v108H523Z","#433a34","#352923",4)+p("M537 308h186m-137-28v28m135-28v28","none","#8d7461",2)+cue.map((q,i)=>{
   const realX=dx(M.catchX),realY=dy(q.notch);
   const slotX=563+i*135,pressed=s.catchIndex===i;
   return `<g id="v_sf-catch-${i}" role="img" aria-label="${q.hasWear?"Wear runs to the lower catch":"The face is painted and the edge is clean"}">`+
    p(`M${slotX-31} 216h63l12 48h-86Z`,"url(#sf-oak)","#3d2e28",3)+
    p(`M${slotX-11} 230q13 -9 27 3l-7 14h-13Z`,"#4b3930","#b69975",3)+
    (q.hasWear?p(`M${slotX-14} 246l8 5m4-7 11 1m-24-12 5 2`,"none","#d5b07a",1.8):
      p(`M${slotX-24} 224h47`,"none","#8a6660",3))+
    (pressed?leg(realX,realY):"")+"</g>";
  }).join("");
  const table=p("M322 388l46-31h166v140H331Z","url(#sf-oak)","#302622",5)+p("M338 498h189m-162-134v134","none","#a68463",2);
  const roll=`<g id="v_sf-take">`+(!s.cloth?p("M335 364q37-19 69-10l7 19-75 2Z","#815348","#46362c",4)+
    p("M342 357l59-2m-53 2 4 14m17-14 3 14m15-15 3 14","none","#bf896e",2):"")+"</g>";
  const step=`<g id="v_sf-step">`+p("M928 510l59-52h92l34 68-32 18H941Z","#494643","#776756",4)+p("M939 518l61-52h75m-117 67h133","none","#a48d72",2)+"</g>";
  const wheel=`<g id="v_sf-turn"><path d="M464 ${hi-53}l39 50" stroke="#ac8962" stroke-width="7"/><circle cx="503" cy="${hi-3}" r="8" fill="#4e382c" stroke="#b88c65" stroke-width="3"/><circle cx="464" cy="${hi-53}" r="23" fill="#605041" stroke="#987458" stroke-width="5"/>`+
    p(`M453 ${hi-45}l25-18m-14 11v-16`,"none","#ceb38c",4)+"</g>";
  return {art:p("M497 512h481l32 29H469Z","#4d4137","#2a2422",3)+table+hardware+leaf+(s.cloth?roller:"")+roll+step+wheel,
   hot:spot("sf-step",944,494,161,67,"Step down the loading board","v_sf-step")+(s.reached?"":spot("sf-turn",423,hi-91,81,77,"Turn the loading hinge to change the slope","v_sf-turn")+
    cue.map((q,i)=>spot("sf-catch-"+i,520+135*i,211,89,61,(q.hasWear?"Worn notch":"Painted face")+"; set this catch","v_sf-catch-"+i)).join("")+
    (s.cloth?spot("sf-runner",s.runnerDown?677:524,s.runnerDown?((hi+yEnd)/2-24):551,117,50,s.runnerDown?"Lift the runner off the loading board":"Unroll the runner across the board","v_sf-runner"):
     spot("sf-take",322,331,95,52,"Lift the folded runner from the ledge","v_sf-take")))};
 }
 function bundle(s,spot){
  const art=p("M455 412h390l37 37H425Z","url(#sf-oak)","#372b26",5)+p("M468 451v86m357-86v86","none","#5d4939",11)+
   `<g id="v_sf-file">`+
   p("M527 431l27-49 49-15 81 5 25 46-46 19Z","#69514d","#3b2a28",4)+
   p("M645 422l31-37 49-16 66 15 25 45-63 11Z","#8b715a","#4c3831",4)+
   p("M556 386l78 34 18-43m53 7 48 43 43-26","none","#ac896c",3)+
   p("M618 432l35-18 46 14-35 13Z","#a99471","#49372a",2)+"</g>";
  return {art,hot:spot("sf-file",526,363,289,82,s.filed?"Read the parcel ticket":"Lift the ticket from the quilts","v_sf-file")};
 }
 function scene(hs,r=here(),passive=false){
  const far=r===store,s=get(),spot=passive?()=>"":hs,a=far?bundle(s,spot):work(s,spot),q=Settings.get("quality");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-soft-room="${r}" data-door-wall="102,70,1178,520">
   <defs><linearGradient id="sf-oak" x2="30%" y2="100%"><stop stop-color="#957553"/><stop offset=".55" stop-color="#694d39"/><stop offset="1" stop-color="#3f3028"/></linearGradient>
   <radialGradient id="sf-wall"><stop stop-color="#5d514a"/><stop offset="1" stop-color="#342f2d"/></radialGradient></defs>
   <g id="layer-back"><rect width="1280" height="720" fill="#252328"/>
   <path d="M102 70h1076v450H102Z" fill="url(#sf-wall)"/>
   ${q==="low"?"":DoorwayView.wall({x:102,y:70,width:1076,height:450},"sf-pinewall",q)}
   <path d="M102 520h1076l102 200H0Z" fill="#43342e"/><path d="M102 520h1076M67 586h1146M39 643h1202M344 520l-95 200m391-200v200m290-200 64 200" fill="none" stroke="#2a2322" stroke-width="3"/>
   ${FixtureLight.hang(far?"sf-store":"sf-bay",661,139,{roof:36,wide:.9,enamel:"#5e584c",spill:[662,523,401]})}</g>
   <g id="layer-mid">${entry("sf-back",149,passive?null:far?bay:home)}${a.art}</g><g id="layer-front"></g>
   <g id="hotspots">${spot("sf-back",149,202,150,319,far?"Return to the loading bay":"Take the hatch back to the service passage","v_sf-back")}${a.hot}</g></svg>`;
 }
 const actions={"sf-enter":()=>go(bay),"sf-back":()=>go(here()===store?bay:home),
  "sf-step":()=>act("cross"),"sf-turn":()=>act("turn"),"sf-take":()=>act("take"),"sf-runner":()=>act("unroll"),
  "sf-catch-0":()=>act("catch",0),"sf-catch-1":()=>act("catch",1),"sf-file":()=>act("file")};
 const objective=()=>M.owns(here())&&!get().filed?here()===bay?"Make the loading board safe to walk":"Check the bundle of quilts":null;
 return {owns:M.owns,link,homeArt,homeSpots,actions,scene,objective,hints,listed:()=>open()?[bay,store]:[]};
})(SoftLanding);
