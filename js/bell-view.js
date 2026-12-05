/* Optional free movement through the same Bell Exchange graph. */
"use strict";
const BellView=(()=>{
 const S=BellExchangeSpatial;
 const names={"spool":"Workbench","lookout":"Spindle","wash-folio":"Wet Archive shelf","dry-folio":"Dry Archive shelf","return":"Protected stair"};
 const glyph={up:"M5 13l7-7 7 7",down:"M5 10l7 7 7-7",left:"M14 4l-7 8 7 8",right:"M10 4l7 8-7 8",lamp:"M7 3h10l3 8H4zm5 8v9m-4 0h8",hand:"M5 13l4 2V5l2-2 2 2v6l2-2 5 3-3 8H9z"};
 const icon=id=>'<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[id]+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
 function open(api){
   const scene=document.createElement("div");
   scene.className="bell-walk";
   scene.innerHTML='<div class="bell-walk-stage"><canvas width="640" height="360" tabindex="0" aria-label="Walk with W and S. Turn with the left and right arrow keys or drag. Press E to examine and F for the lamp."></canvas><span aria-hidden="true" class="bell-walk-reticle"></span><span data-bell-view-cue aria-live="polite"></span></div>'+
     '<div class="bell-walk-tools"><div class="bell-walk-move" role="group" aria-label="Walk or turn">'+
     [["left","Turn left"],["up","Walk forward"],["down","Walk backward"],["right","Turn right"]].map(([d,n])=>'<button class="btn small" type="button" data-bell-move="'+d+'" aria-label="'+n+'">'+icon(d)+'</button>').join("")+
     '</div><button class="btn small" type="button" data-bell-toggle aria-pressed="true" aria-label="Flashlight">'+icon("lamp")+'</button>'+
     '<button class="btn small" type="button" data-bell-use aria-label="Examine">'+icon("hand")+'</button></div>';
   const canvas=scene.querySelector("canvas"),gpu=BellWebGL.open(canvas,S);
   if(!gpu){RoomFeedback.show("3D is unavailable. The illustrated tower is fully playable.");return false;}
   const position=api.position();
   const view={...S.fresh(),...position,lamp:true};
   const keep=new Set(), held=new Map(), cue=scene.querySelector("[data-bell-view-cue]");
   const useBtn=scene.querySelector("[data-bell-use]"),lampBtn=scene.querySelector("[data-bell-toggle]");
   const controller=new AbortController(), sig={signal:controller.signal};
   let handle,drag=null,raf=0,last=0,lost=false,interact=null,requested=null,noticed="",snapshot=api.actor();
   function updateText(s){
     if(noticed===s)return;
     noticed=s;cue.textContent=s;
   }
   const select=(wanted=interact)=>{if(wanted){requested=wanted;Popups.close(handle);}};
   const light=()=>{view.lamp=!view.lamp;lampBtn.setAttribute("aria-pressed",String(view.lamp));};
   const ops=new Map([["KeyW","up"],["ArrowUp","up"],["KeyS","down"],["ArrowDown","down"],["ArrowLeft","left"],["ArrowRight","right"],["KeyA","strafeL"],["KeyD","strafeR"]]);
   handle=Popups.open({title:"Bell Tower",className:"bell-walk-popup",noHead:true,bodyEl:scene,buttons:[{label:"Room view"}],onClose(){
     controller.abort();if(raf)cancelAnimationFrame(raf);gpu.close();
     api.leave(view,requested,lost);
   }});
   for(const button of scene.querySelectorAll("[data-bell-move]")){
     button.addEventListener("pointerdown",ev=>{
       ev.preventDefault();button.setPointerCapture(ev.pointerId);
       held.set(ev.pointerId,button.dataset.bellMove);
     },sig);
     for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,ev=>held.delete(ev.pointerId),sig);
     button.addEventListener("keydown",ev=>{
       if(ev.key!==" "&&ev.key!=="Enter")return;
       ev.preventDefault();keep.add(button.dataset.bellMove);
     },sig);
     button.addEventListener("keyup",ev=>{
       if(ev.key===" "||ev.key==="Enter")keep.delete(button.dataset.bellMove);
     },sig);
   }
   useBtn.addEventListener("click",()=>select(),sig);
   lampBtn.addEventListener("click",light,sig);
   scene.addEventListener("keydown",ev=>{
     const op=ops.get(ev.code);
     if(op){ev.preventDefault();keep.add(op);}
     if(ev.code==="KeyF"&&!ev.repeat){ev.preventDefault();light();}
     if(ev.code==="KeyE"&&!ev.repeat){ev.preventDefault();select();}
   },sig);
   scene.addEventListener("keyup",ev=>keep.delete(ops.get(ev.code)),sig);
   window.addEventListener("blur",()=>{keep.clear();held.clear();drag=null;},sig);
   canvas.addEventListener("pointerdown",ev=>{
     canvas.focus({preventScroll:true});canvas.setPointerCapture(ev.pointerId);
     drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:0};
   },sig);
   canvas.addEventListener("pointermove",ev=>{
     if(!drag||ev.pointerId!==drag.id)return;
     const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
     drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=ev.clientX;drag.y=ev.clientY;
     if(drag.moved>4)S.move(api.state(),view,{turn:dx*.008,pitch:-dy*.006},.01);
   },sig);
   canvas.addEventListener("pointerup",ev=>{
     const click=drag&&drag.id===ev.pointerId&&drag.moved<=4;drag=null;
     if(!click)return;
     const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=.5-(ev.clientY-r.top)/r.height;
     const cursor={...view,yaw:view.yaw+Math.atan(x*2*r.width/r.height/1.48),pitch:view.pitch+Math.atan(y*2/1.48)};
     select(S.pick(api.state(),cursor));
   },sig);
   canvas.addEventListener("pointercancel",()=>{drag=null;},sig);
   canvas.addEventListener("webglcontextlost",ev=>{ev.preventDefault();lost=true;interact=null;Popups.close(handle);},sig);
   function step(now){
     raf=0;
     if(!scene.isConnected)return;
     const dt=last?Math.min(.085,(now-last)/1000):0;
     last=now;
     if(!document.hidden&&Popups.top()===handle){
       const on=id=>keep.has(id)||[...held.values()].includes(id)?1:0;
       S.move(api.state(),view,{forward:on("up")-on("down"),strafe:on("strafeR")-on("strafeL"),turn:(on("right")-on("left"))*1.85*dt},dt);
       const result=api.advance(view,dt);
       if(result.caught){interact=null;Popups.close(handle);return;}
       snapshot=api.actor();
       interact=S.pick(api.state(),view);
       if(!gpu.draw(api.state(),view,snapshot)){lost=true;interact=null;Popups.close(handle);return;}
       if(scene.dataset.bellSpatialRoom!==view.room)scene.dataset.bellSpatialRoom=view.room;
       const aim=view.yaw.toFixed(2);if(scene.dataset.bellAim!==aim)scene.dataset.bellAim=aim;
       const available=!!interact;
       if(useBtn.getAttribute("aria-disabled")!==String(!available))useBtn.setAttribute("aria-disabled",String(!available));
       updateText(interact?names[interact.name]:"");
     }
     raf=requestAnimationFrame(step);
   }
   raf=requestAnimationFrame(step);canvas.focus({preventScroll:true});
   return true;
 }
 return {open};
})();
