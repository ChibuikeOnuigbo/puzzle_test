/* Optional post-pin scene. All evidence is visible on the scene objects,
 * not on a separate code panel, and a capture never erases that evidence. */
"use strict";
const DressingLoftRoom=((L,A)=>{
 const room=L.room,home=L.home,key=L.key,title="Nell’s Dressing Loft";
 const current=()=>State.get().room,seed=()=>State.get().counts.code;
 const open=()=>State.flag("fullSurvey")===true&&GlassSidingRoom.done()&&!State.get().ending;
 const linked=(a,b)=>a===room&&b===home||a===home&&b===room&&open();
 const listed=()=>open()||current()===room?[room]:[];
 const saved=()=>L.restore(seed(),State.flag(key)),receipt=()=>saved().kept;
 const objective=()=>current()===room&&!receipt()?"Find Nell’s schedule in the dressing loft":null;
 const hints=[
   "The sign on the left has one cut symbol. Look for the same shape on the screen’s floor guide.",
   "Move the screen by its two brass catches. It must stop on the matching guide to slacken the line.",
   "The shelf is around the wardrobe. A lit look stops the keeper; when you have the schedule, the original opening is still clear."
 ];
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>Nell’s Dressing Loft</h3><p>Nell held the screen across the cut to keep the keeper in the wrong aisle. The costume schedule puts her on the stage during the second bell, not in the empty room the porter filed.</p></section>':"";
 const feedback={tag:"The cut matches one of the brass guides.",blocked:"Something is in the screen’s swing.",slack:"The return line still has the paper pinned.",
     kept:"The second bell. Nell was on the stage the whole time.",caught:"It found me by the wardrobe. The opening is still clear."};
 const quality=()=>Settings.get("quality"),reduce=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
 let run=null,v=null,root=null,raf=0,last=0,lastPaint=0,painted="",native=false,waiting=false;
 function reset(){run=L.fresh(seed(),State.flag(key));v=L.initial();}
 function get(){if(!run)reset();return run;}
 function persist(out){
   if(!["tag","fold","kept"].includes(out))return;
   const {slot,kept,seen}=run.s;
   State.setFlag(key,{slot,kept,seen});
   if(out==="kept"){
      State.setCheckpoint("Recovered Nell's dressing-loft schedule.");State.logEvent("survey","Recovered Nell’s schedule behind the screen");AudioM.discover();
   }else if(out==="fold")AudioM.woodCatch();
 }
 const paths={
   walk:"M10 8h28m-9-7 10 7L29 18",
   eye:"M3 9q14-15 28 0Q17 24 3 9Zm14-4a4 4 0 1 0 .01 0Z",
   torch:"M9 1h18l-4 8H13Zm9 9v8m-5 3h10",
   world:"M2 5 17 0l15 5v13l-15 5L2 18Zm0 0 15 6 15-6M17 12v11"
 };
 const angles={start:180,left:185,flank:222,right:0,pocket:-55,sill:-14,exit:180};
 const buttonArt=(x,y,flat,shape,on=false,turn=0)=>`<g transform="translate(${x} ${y})"><path d="M-29-13h54l7 26h-59Z" fill="${on?"#765350":"#4d3837"}" stroke="#9c7a5e" stroke-width="1.2"/><path d="${paths[shape]}" transform="rotate(${turn}) translate(-18 -9)" stroke="#e0c19a" fill="none" stroke-width="2.3"/>${flat?'<circle cx="24" cy="-9" r="2.4" fill="#b5936c"/>':""}</g>`;
 const stationNames={start:"Back beneath the rail",left:"Walk to the fitting tag",flank:"Follow the west aisle",
    right:"Follow the east aisle",pocket:"Go around to the schedule",sill:"Walk to the brass catches"};
 function parts(t,u,hs,passive){
   let art="",hits="";
   if(passive)return {art,hits};
   const button=(id,x,y,label,shape="walk",on=false,w=62,h=46)=>{
     art+=`<g id="v_dl-${id}">${buttonArt(x,y,true,shape,on,angles[id]||0)}</g>`;
     hits+=hs("dl-"+id,x-w/2,y-h/2,w,h,label,"v_dl-"+id);
   };
   if(t.walk){
     button("start",76,664,stationNames.start);button("watch",218,664,t.watch?"Look toward the path":"Watch the keeper while moving","eye",t.watch);
     button("torch",336,664,u.lamp?"Switch off the torch":"Switch on the torch","torch",u.lamp);
   }else{
     // Navigation uses a quiet icon strip; tags, catches and paper stay on the room props.
     const options=t.loc==="start"?["left","right"]:t.loc==="left"?["start","flank","right"]:
       t.loc==="flank"?["left","pocket"]:t.loc==="pocket"?["flank","sill"]:
       t.loc==="right"?["start","sill"]:["right","pocket","flank"];
     options.forEach((k,i)=>button(k,74+i*90,664,stationNames[k]));
     if(t.loc==="start")button("exit",398,664,"Return to the Glass Siding");
     button("watch",626,664,t.watch?"Look toward the path":"Watch the keeper while moving","eye",t.watch);
     button("torch",738,664,u.lamp?"Switch off the torch":"Switch on the torch","torch",u.lamp);
     button("world",1160,664,"Walk the loft in first person","world");
     const spot=(id,p,w,h,label)=>{
       const [x,y]=A.at2(p,p.y);
       hits+=hs("dl-"+id,x-w/2,y-h/2,w,h,label);
     };
     if(t.loc==="left")spot("tag",L.witness,61,67,"Examine the fitting tag");
     if(t.loc==="sill"){
       if(t.s.slot>0)spot("fold-prev",L.backward,42,52,L.backward.label);
       if(t.s.slot<2)spot("fold-next",L.forward,42,52,L.forward.label);
     }
     if(t.s.kept&&SceneryDockRoom.open()){
       const [x,y]=A.at2(L.stage,L.stage.y);
       hits+=hs("dl-stage",x-52,y-97,112,203,"Go through to the Scenery Dock");
     }
     if(t.loc==="pocket"&&!t.s.kept)spot("rail",{...L.rail,y:1.30,z:2.75},75,43,L.rail.label);
   }
   return {art,hits};
 }
 function sceneFrom(t,u,hs,passive=false){
   const q=quality(),p=parts(t,u,hs,passive);
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-dressing-loft data-dl-view="illustrated">${A.defs}
    <g id="layer-back"><path d="M0 0h1280v720H0Z" fill="url(#dl-spot)"/><g id="dl-picture" pointer-events="none">${A.view(t,u,q,passive)}</g></g>
    <g id="layer-mid"></g><g id="layer-front"><g id="dl-controls">${p.art}</g></g><g id="hotspots">${p.hits}</g></svg>`;
 }
 const scene=hs=>sceneFrom(get(),v,hs);
 const preview=()=>sceneFrom(L.fresh(seed()),L.initial(),()=>"",true);
 function status(){
   if(!root)return;
   Object.assign(root.dataset,{dlLocation:run.loc,dlWalking:String(!!run.walk),dlSetting:String(run.s.slot),
     dlFinished:String(run.s.kept),dlWatch:String(run.watch),dlCover:String(run.covered)});
   if(window.__QA__)window.__dressingLoftFixed={v:{x:v.x,z:v.z,yaw:v.yaw},actor:{...run.actor.position},
     move:run.walk?.dest||null,goal:run.walk?.way?.[0]||null,stuck:run.walk?.stuck||0};
 }
 function rebind(){
   if(!Rooms.redrawParts(room,["dl-picture","dl-controls","hotspots"],scene))Rooms.render();
   status();
 }
 function frame(now){
   raf=0;
   if(!root?.isConnected||waiting||!run||current()!==room)return;
   const dt=last?Math.min((now-last)/1000,.083):0;last=now;
   if(!native&&!Popups.count()&&!Rooms.transitioning()&&!document.hidden){
      const walking=!!run.walk,pending=run.walk?.stage===true,loc=run.loc,threat=run.threat,out=L.fixedStep(run,v,dt);
      if(!threat&&run.threat)AudioM.woodCatch();
      if(out==="caught"){reset();rebind();RoomFeedback.show(feedback.caught);}
      else if(out==="blocked-route"){rebind();RoomFeedback.show("The keeper’s in that aisle.");}
      else if(pending&&!run.walk){SceneryDockRoom.arrive();return;}
      else if(walking!==!!run.walk||loc!==run.loc){rebind();}
      else if(now-lastPaint>65){
        const signature=[v.x.toFixed(2),v.z.toFixed(2),v.yaw.toFixed(2),v.lamp,run.actor.position.x.toFixed(2),
          run.actor.position.z.toFixed(2),run.actor.frozen,L.angle(run).toFixed(3),run.s.kept].join("/");
        if(signature!==painted){painted=signature;lastPaint=now;
          const p=root.querySelector("#dl-picture");if(p)p.innerHTML=A.view(run,v,quality());status();}
      }
   }
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function mount(holder,id){
   if(id!==room){suspend();return;}
   get();root=holder.querySelector(":scope > svg");waiting=false;last=0;painted="";status();
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function suspend(){if(run&&window.__QA__)delete window.__dressingLoftFixed;if(raf)cancelAnimationFrame(raf);raf=0;root=null;last=0;run=null;v=null;native=false;waiting=false;}
 function travel(to){
   if(Rooms.transitioning()||waiting||Popups.count()||!linked(current(),to))return;
   waiting=true;
   Rooms.goto(to);
   if(current()===room&&!Rooms.transitioning())waiting=false;
 }
 function towardStage(){
   if(!SceneryDockRoom.open())return;
   const way=L.path(run,{x:v.x,y:L.eye,z:v.z},L.stageApproach);
   if(way.length){run.walk={dest:"flank",way,stuck:0,stage:true};rebind();}
 }
 function syncPlace(k){
   const names=Object.keys(L.landmarks);
   run.loc=names.reduce((a,b)=>L.dist(L.landmarks[a],k)<L.dist(L.landmarks[b],k)?a:b);
 }
 function openNative(){
   if(native||!run||run.walk||run.turn)return;
   const allowed=(t,c)=>L.pick(t,c);
   const space={fresh:L.initial,move:L.move,pick:allowed};
   const leave=(k,object,lost)=>{
     native=false;
     if(window.__QA__)delete window.__dressingLoft;
     if(current()!==room)return;
     if(object?.id==="leave"&&!lost){travel(home);return;}
     if(object?.id==="stage"&&!lost&&SceneryDockRoom.open()){SceneryDockRoom.arrive();return;}
     if(run.caught){reset();RoomFeedback.show(feedback.caught);}
     else{
       // No native doorway or cover state is lost when switching views.
       v={...v,x:k.x,z:k.z,yaw:k.yaw,pitch:k.pitch,lamp:k.lamp,aspect:16/9};syncPlace(v);
       if(lost)RoomFeedback.show("The illustrated loft is still playable.");
     }
     rebind();Game.refreshHUD();
   };
   const ok=BellView.open({position:()=>v,state:()=>run,actor:()=>run.s.kept?null:run.actor,
     advance(k,dt){
       const before=run.threat,out=L.tick(run,k,dt);
       if(out==="caught")return {caught:true};
       if(!before&&run.threat){AudioM.woodCatch();return {cue:"A floorboard answers behind the wardrobe."};}
       return {};
     },leave},{space,mesh:A.mesh(quality()),portrait:true,touchStrafe:true,sprint:true,adaptive:true,title,
      shelter:L.inCover,fallback:"The illustrated loft is still playable.",
      use(o,k){
       if(o.id==="leave"||o.id==="stage")return false;
       const out=L.act(run,k,o.id,undefined,reduce());persist(out);
       return feedback[out]||true;
      },
      trace:window.__QA__?(k)=>{window.__dressingLoft={x:k.x,z:k.z,yaw:k.yaw,pitch:k.pitch,eyeY:k.eyeY,
        slot:run.s.slot,seen:run.s.seen,phase:L.angle(run),sweeping:!!run.turn,kept:run.s.kept,threat:run.threat,
        frozen:run.actor.frozen,actor:{...run.actor.position},control:allowed(run,k)?.id||null};}:null});
   if(ok)native=true;
 }
 function interaction(id){
   if(current()!==room||waiting||Rooms.transitioning()||Popups.count())return;
   const t=get(),focused=root?.contains(document.activeElement)===true;
   if(id==="exit"){travel(home);return;}
   if(id==="stage"){towardStage();return;}
   if(id==="world"){openNative();return;}
   if(id==="watch"){t.watch=!t.watch;rebind();return;}
   if(id==="torch"){v.lamp=!v.lamp;rebind();return;}
   if(Object.hasOwn(L.landmarks,id)){if(L.fixedMove(t,v,id))rebind();else RoomFeedback.show("That way is blocked.");return;}
   const out=L.act(t,v,id,undefined,reduce());
   persist(out);
   if(out){if(feedback[out])RoomFeedback.show(feedback[out]);rebind();Game.refreshHUD();}
   if(focused&&out)root.querySelector('#hotspots [data-hs="dl-'+id+'"]')?.focus({preventScroll:true});
 }
 const actions=Object.fromEntries(["exit","stage","world","watch","torch","tag","rail","fold-next","fold-prev",...Object.keys(L.landmarks)].map(id=>["dl-"+id,()=>interaction(id)]));
 return Object.freeze({own:L.own,linked,listed,objective,hints,journal,actions,scene,preview,mount,
   available:open,arrive:()=>travel(room),receipt});
})(DressingLoft,DressingLoftArt);
