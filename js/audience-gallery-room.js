/* An optional record close to the curtain. A real fixed/native room with
 * actual articulated seats, ordinary exits, and one separately reset rag. */
"use strict";
const AudienceGalleryRoom=((D,A)=>{
 const title="Audience Gallery",room=D.room,key=D.key;
 const own=v=>v===room,here=()=>State.get().room,seed=()=>State.get().counts.code;
 const ready=()=>State.flag("fullSurvey")===true&&State.flag("fly-loft")?.kept===true&&!State.get().ending;
 const linked=(a,b)=>a===room&&(b==="flyloft"||b==="scenerydock")||a==="flyloft"&&b===room&&ready();
 const listed=()=>ready()||own(here())?[room]:[];
 const objective=()=>own(here())&&!State.flag(key)?.read?"Find who kept a seat after the last bell":null;
 const hints=[
   "Only three seats are down. Walk behind them to compare what is holding each one.",
   "A wood chip and an old spring could only hold those seats by accident. Untie the new cord behind the third.",
   "Go around the row and lift that seat from the front. The folded ticket is stitched under the lip."
 ];
 const journal=()=>State.flag(key)?.read?'<section class="investigation-journal"><h3>Audience Gallery</h3><p>Rusk counted the chairs after clearing the theatre. Nell stitched a ticket with her own name under one chair and tied it down. The chair was never empty.</p></section>':"";
 const narrow=()=>matchMedia("(max-width:600px)").matches;
 const reduce=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion:reduce)").matches;
 let t=null,v=null,dom=null,native=false,raf=0,last=0,paint=0,leaving=false;
 const active=()=>own(here())&&dom?.isConnected&&!leaving;
 function init(from){t=D.fresh(seed(),{...State.flag(key),rag:State.flag(HouseCleanup.galleryRag.ajar)});v=D.initial(from);last=0;paint=0;return t;}
 const current=()=>t||init(document.getElementById("stage")?.dataset.room);
 function status(){
  if(!dom)return;
  Object.assign(dom.dataset,{galleryRear:String(v.rear),galleryBusy:String(!!(t.job||t.seat||t.ragMotion)),
    galleryCord:String(t.plan.moved),galleryKept:String(t.plan.read)});
  if(window.__QA__)window.__audienceFixed={x:v.x,z:v.z,rear:v.rear,subject:t.plan.subject,moved:t.plan.moved,
    kept:t.plan.read,angle:GalleryPlan.angle(t.plan,t.plan.subject),rag:t.rag,job:t.job?.id||null};
 }
 const glyph={view:"M5 12h29m-6-5 6 5-6 5M14 7l-6 5 6 5",world:"M5 7 20 2 35 7v14l-15 5-15-5Zm0 0 15 5 15-5m-15 5v14",
   stop:"M14 4v19m10-19v19"};
 function overlays(t,u,hs,preview){
  if(preview)return ["",""];
  let art="",hit="";
  function button(id,x,y,desc){
   art+='<g transform="translate('+x+' '+y+')" pointer-events="none"><rect width="58" height="40" rx="4" fill="#211d19" stroke="#6b5843"/><path transform="translate(9 7)" d="'+glyph[id]+'" fill="none" stroke="#d2ba91" stroke-width="2.1"/></g>';
   hit+=hs("ag-"+id,x,y,58,40,desc);
  }
  if(t.job||t.seat||t.ragMotion){if(t.job)button("stop",1170,650,"Stop walking");return [art,hit];}
  button("view",89,650,u.rear?"Turn around to see the seat fronts":"Turn around to see the rear fittings");
  button("world",1170,650,"Walk through the Audience Gallery in first person");
  for(const item of D.props(t)){
   const back=item.id.startsWith("back"),front=item.id.startsWith("seat")||item.id==="ticket";
   if(back&&!u.rear||front&&u.rear||item.id==="pit"&&!PrompterPitRoom.ready())continue;
   if(item.id==="tally"&&!u.rear)continue;
   const p=item.next?{...item.p,y:item.id==="pit"||(u.rear=== (item.id==="dock"))?1.13:.16}:item.p;
   const [x,y]=A.at(p,u.rear),w=item.next?112:item.id==="rag"?118:narrow()?68:54,
         h=item.next?126:item.id==="rag"?65:narrow()?68:53;
   if(item.next&&p.y<.2){
    art+='<g transform="translate('+Math.round(x-22)+' '+Math.round(y-11)+')" pointer-events="none"><path d="M3 1h40l-5 19H0Z" fill="#3f372c" stroke="#7d6749"/><path d="M9 11h22m-5-4 5 4-5 4" fill="none" stroke="#c8ae7e" stroke-width="2.1"/></g>';
   }
   hit+=hs("ag-"+item.id,Math.max(0,Math.min(1280-w,x-w/2)),y-h/2,w,h,item.label);
  }
  return [art,hit];
 }
 function draw(t,u,hs,preview=false){
  const [art,hit]=overlays(t,u,hs,preview);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-audience-gallery>'+
    '<defs><radialGradient id="ag-shadow"><stop stop-color="#241b16" stop-opacity="0"/><stop offset="1" stop-color="#080d14" stop-opacity=".71"/></radialGradient></defs>'+
    '<g id="layer-back"><rect width="1280" height="720" fill="#18191a"/><g id="ag-picture" pointer-events="none">'+A.fixed(t,u,Settings.get("quality"))+'</g>'+
    '<rect pointer-events="none" width="1280" height="720" fill="url(#ag-shadow)"/></g>'+
    '<g id="layer-mid"></g><g id="layer-front"><g id="ag-commands">'+art+'</g></g><g id="hotspots">'+hit+'</g></svg>';
 }
 const scene=hs=>draw(current(),v,hs),preview=()=>draw(D.fresh(seed(),null),D.initial(),()=>"",true);
 function refresh(focus){
  if(!active())return;
  if(!Rooms.redrawParts(room,["ag-picture","ag-commands","hotspots"],scene))Rooms.render();
  status();
  if(focus){const el=dom.querySelector('[data-hs="ag-'+focus+'"]')||dom.querySelector('[data-hs="ag-view"]');el?.focus({preventScroll:true});}
 }
 function travel(target){
  if(!active()||Rooms.transitioning()||Popups.count()||!(target==="prompterpit"?PrompterPitRoom.linked(room,target):linked(room,target)))return;
  leaving=true;Rooms.goto(target);if(own(here())&&!Rooms.transitioning())leaving=false;
 }
 function respond(o,fixed,id){
  if(o.exit){travel(o.exit);return;}
  let line=o.line;
  if(o.save){
   if(id==="rag"){
    const f=HouseCleanup.galleryRag;
    State.setFlag(f.ajar,t.rag);AudioM.woodCatch();
    if(t.rag&&State.flag(f.closed)&&!State.flag(f.noticed)){
      State.setFlag(f.noticed,true);line=D.story.reset;
    }
   }else State.setFlag(key,D.save(t));
  }
  if(o.animated||id?.startsWith("back")&&o.save)AudioM.woodCatch();
  if(o.kept){
   State.setCheckpoint("Recovered Nell’s ticket from the empty theatre.");
   State.logEvent("survey","Found Nell’s signed Audience Gallery ticket");
   AudioM.discover();Game.refreshHUD();
  }
  if(line&&fixed)RoomFeedback.show(line);
  return line;
 }
 function apply(id,fixed,refocus){
  const out=D.use(t,v,id,reduce());
  respond(out,fixed,id);
  if(!leaving&&fixed)refresh(refocus?id:null);
 }
 function frame(now){
  raf=0;if(!active())return;const dt=last?Math.min(.063,(now-last)/1000):0;last=now;
  if(!native&&!Popups.count()&&!document.hidden&&!Rooms.transitioning()){
   const o=D.step(t,v,dt);
   if(o?.action)apply(o.action,true,o.focus);
   else if(o?.animated&&!t.ragMotion&&!t.seat){refresh("rag");}
   else if(o?.change){if(o.line)RoomFeedback.show(o.line);refresh();}
   else if(o&&now>=paint){
    paint=now+87;
    const g=dom.querySelector("#ag-picture");if(g)g.innerHTML=A.fixed(t,v,Settings.get("quality"));status();
   }
  }
  if(!raf&&active())raf=requestAnimationFrame(frame);
 }
 function mount(holder,r,prior){
  if(!own(r)){
   if(raf)cancelAnimationFrame(raf);raf=0;t=null;v=null;dom=null;native=false;leaving=false;
   if(window.__QA__){delete window.__audienceFixed;delete window.__audienceNative;}
   return;
  }
  if(prior!==room)init(prior);else current();
  dom=holder.querySelector(":scope > svg");leaving=false;status();
  if(!raf)raf=requestAnimationFrame(frame);
 }
 function world(){
  if(!active()||native||t.job||t.seat||t.ragMotion)return;
  native=BellView.open({state:()=>t,position:()=>v,actor:()=>null,
    advance(p,dt){const o=D.step(t,p,dt);return {cue:o?.change?o.line:null};},
    leave(p,o,lost){
     native=false;if(window.__QA__)delete window.__audienceNative;
     if(!active())return;v={...p,rear:v.rear};
     if(o?.next)return travel(o.next);
     if(lost)RoomFeedback.show("The illustrated gallery is still playable.");
     refresh("world");
    }
  },{title,space:{fresh:D.initial,move:D.move,pick:D.pick},mesh:A.mesh(Settings.get("quality")),
   fallback:"The illustrated gallery is still playable.",portrait:true,adaptive:true,touchStrafe:true,
   use(o,p){if(o.next)return false;return respond(D.use(t,p,o.id,reduce()),false,o.id)||true;},
   trace:window.__QA__?(p)=>{window.__audienceNative={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,
      control:D.pick(t,p)?.id||null,angle:GalleryPlan.angle(t.plan,t.plan.subject),moved:t.plan.moved,kept:t.plan.read};}:null});
 }
 function use(id){
  if(!active()||native||Popups.count()||Rooms.transitioning())return;
  if(id==="stop"){t.job=null;refresh("view");return;}
  if(t.job||t.seat||t.ragMotion)return;
  if(id==="view"){v.rear=!v.rear;v.yaw=v.rear?0:Math.PI;refresh("view");return;}
  if(id==="world"){world();return;}
  const focus=dom.contains(document.activeElement)&&document.activeElement.dataset.hs==="ag-"+id;
  if(!D.queue(t,v,id,focus))RoomFeedback.show("I need to go around the row.");
  else refresh();
 }
 const names=["view","world","stop","fly","dock","pit","rag","tally","ticket",...Array.from({length:24},(_,i)=>["seat"+i,"back"+i]).flat()];
 return Object.freeze({own,ready,linked,listed,objective,hints,journal,scene,preview,mount,
   actions:Object.fromEntries(names.map(k=>["ag-"+k,()=>use(k)]))});
})(AudienceGallery,AudienceGalleryArt);
