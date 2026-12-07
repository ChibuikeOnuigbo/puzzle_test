/* The original corner rubbings are in the open; every stamp operation
 * happens on the pictured cube. Completing it never alters an exit. */
"use strict";
const CornerDepositionRoom=((M,A)=>{
 const home="officegallery",studio="cornerstudio",proof="cornerproof",stock="cornerstock";
 const rooms=[studio,proof,stock];
 const owns=r=>rooms.includes(r),enabled=()=>State.flag("fullSurvey")===true&&OfficeGallery.done();
 const live=()=>State.get().room;
 const linked=(a,b)=>enabled()&&(a===studio&&[home,proof,stock].includes(b)||b===studio&&[home,proof,stock].includes(a));
 const listed=()=>enabled()||owns(live())?rooms:[];
 const get=()=>M.state(State.get().counts.code,State.flag(M.key)),done=()=>get().s.filed;
 const pending=()=>State.flag("cornerDepositionRequired")===true&&enabled()&&!done();
 const story="The original stamp left a raised corner on dry stock. The other witness card was painted by hand after the door report had already been copied.";
 const receipt=()=>done()?"<p>"+story+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Corner That Stayed Dry</h3>'+receipt()+'</section>':"";
 const objective=()=>owns(live())&&!done()?"Match the raised corner on the original card":null;
 const hints=[
   "The two rubbings have different corners. Check which one rises in the side light.",
   "Turn and roll the cube so its front and top agree with the raised rubbing.",
   "Under the drying shelf, compare the old stock’s crease to the three examples."
 ];
 const notes={pressed:"The same corner comes up in relief.",unpressed:"There’s no impression to keep.",
   "paper-mismatch":"The edge doesn’t rise on that stock.","edge-mismatch":"It doesn’t match the raised corner.",filed:"They painted the other one."};
 function go(r){if(!Rooms.transitioning()&&!Popups.count()&&linked(live(),r))Rooms.goto(r);}
 function act(n,v){
   if(live()!==studio||Rooms.transitioning()||Popups.count())return;
   const {e,s}=get(),result=M.operate(s,e,n,v);
   if(!["idle","recorded"].includes(result)){
     State.setFlag(M.key,s);Rooms.render();Game.refreshHUD();
     if(n==="press"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
       const scene=document.querySelector("#scene-holder > svg");
       const lever=scene?.querySelector("[data-corner-lever]"),platen=scene?.querySelector("[data-corner-platen]");
       lever?.animate([{transformOrigin:"651px 254px",transform:"rotate(0deg)"},{transformOrigin:"651px 254px",transform:"rotate(10deg)",offset:.47},{transformOrigin:"651px 254px",transform:"rotate(0deg)"}],{duration:390});
       platen?.animate([{transform:"translateY(0)"},{transform:"translateY(20px)",offset:.47},{transform:"translateY(0)"}],{duration:390});
     }
     if(result==="filed"){State.setCheckpoint(story);State.logEvent("survey","Recovered the original raised witness corner");AudioM.discover();}
     else AudioM.woodCatch();
   }
   if(notes[result])RoomFeedback.show(notes[result]);
 }
 const door=(id,r,x,y,w,h,preview)=>{
   if(preview)return "";
   return RoomArt.threshold(id,{x,y,width:w,height:h},{arch:false,leaf:false,open:true,stone:"#695a49",receiving:r});
 };
 const scene=(r,preview=false)=>(hs=()=>{})=>{
   const room=r===studio?"press":r===proof?"proof":"materials",d=[];
   const t=get(),b=(id,x,y,w,h,label)=>hs("corner-"+id,x,y,w,h,label,"v_corner-"+id);
   let hit="",doors="";
   d.push(r===studio?[home,139,236,143]:[studio,139,236,143]);
   if(r===studio)d.push([proof,856,237,139],[stock,1025,237,139]);
   if(!preview)for(const [to,x,y,w] of d){
     doors+=door("corner-to-"+to,to,x,y,w,543-y,false);
     hit+=b("to-"+to,x,y,w,543-y,to===home?"Return to Watch Gallery":to===proof?"Enter the rubbing room":to===stock?"Enter the drying shelf room":"Return to the cubic stamp");
   }
   if(r===stock){const next=WitnessLiningRoom.entry(hs,preview);doors+=next.art;hit+=next.hit;}
   if(r===studio&&!preview&&!t.s.filed){
     for(const [id,x,y,label]of A.controls)hit+=b(id,x-37,y-22,74,44,label);
     A.stocks.forEach((x,i)=>hit+=b("paper-"+M.papers[i],x-50,607,100,56,"Fit the "+M.papers[i]+" stock"));
     hit+=b("press",776,203,75,46,"Press the corner into the stock");
     if(t.s.relief)hit+=b("keep",776,371,69,88,"Keep the original raised witness card");
   }
   return A.scene(t,Settings.get("quality"),room,{door:doors,hit,preview,assetRoot:"art"});
 };
 function entry(hs,preview=false){
   if(preview||!enabled())return {art:"",hit:""};
   // Separate the printer's stair from the copy store's rear door.
   const art='<g id="v_corner-entry"><path d="M462 624h55l43 82H433Z" fill="#23201d" stroke="#191916" stroke-width="5"/>'+
     '<path d="M465 630h50l36 70H441Z" fill="#756d53" stroke="#9d8566" stroke-width="2"/>'+
     '<path d="M471 635h41l29 60H449Z" fill="#2a2921" stroke="#514c40" stroke-width="3"/>'+
     '<path d="M474 646h42m-48 10h53m-59 11h65m-70 11h75m-80 10h86" stroke="#716452" stroke-width="4"/>'+
     '<path d="M445 700h104" stroke="#7a694d" stroke-width="2"/></g>';
   return {art,hit:hs("corner-entry",431,621,131,94,"Descend to the printer’s room","v_corner-entry")};
 }
 const actions={"corner-entry":()=>go(studio),"corner-press":()=>act("press"),"corner-keep":()=>act("keep"),
  ...Object.fromEntries([home,...rooms].map(r=>["corner-to-"+r,()=>go(r)])),
  ...Object.fromEntries(A.controls.map(([n])=>["corner-"+n,()=>act(n)])),
  ...Object.fromEntries(M.papers.map(x=>["corner-paper-"+x,()=>act("paper",x)]))};
 return {linked,enabled,owns,listed,pending,objective,receipt,journal,hints,actions,scene,entry};
})(CornerDeposition,CornerDepositionArt);
