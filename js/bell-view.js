/* Optional free movement through the same Bell Exchange graph. */
"use strict";
const BellView=(()=>{
 const S=BellExchangeSpatial;
 const names={"spool":"Workbench","lookout":"Spindle","wash-folio":"Wet Archive shelf","dry-folio":"Dry Archive shelf","return":"Protected stair","rain-culvert":"Enter the rain culvert"};
 const glyph={up:"M5 13l7-7 7 7",down:"M5 10l7 7 7-7",left:"M14 4l-7 8 7 8",right:"M10 4l7 8-7 8",lamp:"M7 3h10l3 8H4zm5 8v9m-4 0h8",duck:"M7 5h10M12 6v11m-6-5 6 6 6-6",hand:"M5 13l4 2V5l2-2 2 2v6l2-2 5 3-3 8H9z",run:"M14 4h.01M10 22l4-6-3-3 2-5m3 14-2-6m-7-3 3-4 3-1 4 3h4M3 18h5"};
 Object.assign(glyph,{expand:"M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5",
   contract:"M4 9h5V4m11 5h-5V4m5 11h-5v5M4 15h5v5"});
 const icon=id=>'<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[id]+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
 function open(api,mode={}){
   const space=mode.space||S;
   const scene=document.createElement("div");
   scene.className="bell-walk";
   const control=mode.control??(mode.fixtureControlsOnly?null:{label:mode.lanternLabel?"Lantern":"Flashlight",icon:"lamp",key:"KeyF",pressed:true,toggle(v){v.lamp=!v.lamp;return v.lamp;}});
   const extra=mode.extraControl??null;
   if(extra)scene.dataset.walkExtra="true";
   const sideMotion={left:"strafeL",right:"strafeR"};
   const touchSidesteps=mode.touchStrafe===true;
   const prefersTouch=matchMedia("(pointer: coarse)").matches||navigator.maxTouchPoints>0;
   let coarse=touchSidesteps&&prefersTouch;
   const moveLabel=dir=>({left:coarse?"Sidestep left":"Turn left",up:"Walk forward",down:"Walk backward",right:coarse?"Sidestep right":"Turn right"})[dir];
   const virtualMove=(dir,pointer)=>touchSidesteps&&sideMotion[dir]&&(coarse||pointer==="touch"||pointer==="pen")?sideMotion[dir]:dir;
   const keys=(mode.control?(mode.control.keysHelp||" Press C to crouch."):control?" Press F for the lamp.":"")+(extra?.keysHelp||"")+(mode.sprint?" Hold Shift while moving forward to run.":"")+
       " Drag the round stick to move and the view to look.";
   if(!control)scene.dataset.fixedLights="true";
   if(mode.sprint)scene.dataset.walkSprint="true";
   scene.innerHTML='<div class="bell-walk-stage"><canvas width="640" height="360" tabindex="0" aria-label="Walk with W and S. Turn with the left and right arrow keys or drag. Press E to examine.'+keys+'"></canvas><span aria-hidden="true" class="bell-walk-reticle"></span><span data-bell-view-cue aria-live="polite"></span></div>'+
     '<div class="bell-walk-tools"><div class="bell-walk-move" role="group" aria-label="Movement stick and directional buttons"><div class="bell-stick-ring" aria-hidden="true"></div>'+
     ["left","up","down","right"].map(d=>'<button class="btn small" type="button" data-bell-move="'+d+'" aria-label="'+moveLabel(d)+'">'+icon(d)+'</button>').join("")+
      '<button type="button" class="bell-stick-knob" data-bell-stick aria-label="Drag the movement stick"></button></div><div class="bell-walk-actions">'+(control?'<button class="btn small" type="button" data-bell-toggle aria-pressed="'+String(control.pressed)+'" aria-label="'+control.label+'">'+icon(control.icon)+'</button>':'')+
     '<button class="btn small" type="button" data-bell-use aria-label="Examine">'+icon("hand")+'</button>'+
     (extra?'<button class="btn small" type="button" data-bell-extra aria-pressed="'+String(extra.pressed)+'" aria-label="'+extra.label+'">'+icon(extra.icon)+'</button>':'')+
     (mode.sprint?'<button class="btn small" type="button" data-bell-sprint aria-pressed="false" aria-label="Run when moving forward">'+icon("run")+'</button>':"")+'</div></div>';
   const canvas=scene.querySelector("canvas"),picture=scene.querySelector(".bell-walk-stage");
   const movement=scene.querySelector(".bell-walk-move"),moveButtons=movement.querySelectorAll("[data-bell-move]");
   function adoptPointer(ev){
     if(!touchSidesteps||!ev.pointerType)return;
     const next=prefersTouch||ev.pointerType==="touch"||ev.pointerType==="pen";
     if(next===coarse)return;
     coarse=next;
     for(const button of moveButtons)button.setAttribute("aria-label",moveLabel(button.dataset.bellMove));
   }
   let expanded=false,observer=null;
   const shortLandscape=matchMedia("(orientation:landscape) and (max-height:520px)");
   const middleLandscape=matchMedia("(orientation:landscape) and (min-height:521px) and (max-height:799px)");
   const fitControls=()=>mode.fitControls===true||mode.portrait===true&&middleLandscape.matches;
   const budget=mode.adaptive===true?FrameBudget.create():null;
   const layout=()=>{
     scene.closest(".popup-panel")?.classList.toggle("bell-fit-controls",fitControls());
     const vertical=mode.portrait&&matchMedia("(orientation:portrait) and (max-width:700px)").matches;
     let next=vertical?{w:384,h:480}:{w:640,h:360};
     if(expanded||shortLandscape.matches||fitControls()){
       const rect=picture.getBoundingClientRect(),q=Settings.get("quality");
       if(rect.width>1&&rect.height>1){
         const cap=q==="low"?596:q==="medium"?752:936,
           k=Math.min(1,cap/Math.max(rect.width,rect.height));
         next={w:Math.max(1,Math.round(rect.width*k)),h:Math.max(1,Math.round(rect.height*k))};
       }
     }
     const ratio=budget?.current()??1;
     const w=Math.max(1,Math.round(next.w*ratio)),h=Math.max(1,Math.round(next.h*ratio));
     if(w!==canvas.width)canvas.width=w;
     if(h!==canvas.height)canvas.height=h;
     if(budget)scene.dataset.walkRenderScale=String(ratio);
     scene.dataset.walkPortrait=String(!!vertical);
   };
   layout();
   const motes=Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
   const gpu=BellWebGL.open(canvas,mode.mesh||space,motes);
   if(!gpu){RoomFeedback.show(mode.fallback||"3D is unavailable. The illustrated tower is fully playable.");return false;}
   const position=api.position();
   const view={...space.fresh(),...position,lamp:!!control&&position.lamp!==false,aspect:canvas.width/canvas.height};
   const keep=new Map(),buttonKeys=new Map(),fastKeys=new Set(),held=new Map(),cue=scene.querySelector("[data-bell-view-cue]");
   const useBtn=scene.querySelector("[data-bell-use]"),lampBtn=scene.querySelector("[data-bell-toggle]");
   if(lampBtn&&!mode.control)lampBtn.setAttribute("aria-pressed",String(view.lamp));
   const extraBtn=scene.querySelector("[data-bell-extra]"),sprintBtn=scene.querySelector("[data-bell-sprint]");
   let runToggle=false;
   const controller=new AbortController(), sig={signal:controller.signal};
   let handle,drag=null,raf=0,last=0,lost=false,interact=null,requested=null,noticed="",message="",messageUntil=0,snapshot=api.actor();
   let stick=null,lookX=0,lookY=0,lookTouch=false,exitTimer=0;
   const knob=movement.querySelector("[data-bell-stick]");
   function paintStick(x=0,y=0){
     knob.style.setProperty("--stick-x",x.toFixed(2)+"px");
     knob.style.setProperty("--stick-y",y.toFixed(2)+"px");
   }
   function centerStick(){
     if(!stick)return;
     const {id}=stick;stick=null;
     delete movement.dataset.stickActive;paintStick();
     if(movement.hasPointerCapture(id))movement.releasePointerCapture(id);
   }
   function clearInput(){
     keep.clear();buttonKeys.clear();fastKeys.clear();held.clear();
     const id=drag?.id;drag=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
     lookX=lookY=0;centerStick();
   }
   function pushStick(ev){
     if(stick?.id!==ev.pointerId)return;
     const value=WalkInput.vector(ev.clientX-stick.x,ev.clientY-stick.y,stick.range);
     stick.side=value.side;stick.forward=value.forward;
     paintStick(value.x*stick.range,value.y*stick.range);
   }
   movement.addEventListener("pointerdown",ev=>{
     if(ev.target.closest("[data-bell-move]")||stick||ev.button!==0)return;
     ev.preventDefault();adoptPointer(ev);
     const r=movement.getBoundingClientRect();
     stick={id:ev.pointerId,x:r.left+r.width*.5,y:r.top+r.height*.5,range:r.width*.27,side:0,forward:0};
     movement.setPointerCapture(ev.pointerId);movement.dataset.stickActive="";
     pushStick(ev);
   },sig);
   movement.addEventListener("pointermove",pushStick,sig);
   for(const name of ["pointerup","pointercancel","lostpointercapture"])movement.addEventListener(name,ev=>{
     if(stick?.id===ev.pointerId)centerStick();
   },sig);
   function updateText(s){
     if(noticed===s)return;
     noticed=s;cue.textContent=s;
   }
   const select=(wanted=interact)=>{
     if(!wanted)return;
     const handled=mode.use?.(wanted,view);
     if(handled){
       if(typeof handled==="string"){message=handled;messageUntil=performance.now()+1800;}
       updateText(typeof handled==="string"?handled:wanted.label);return;
     }
     requested=wanted;Popups.close(handle);
   };
   const light=()=>lampBtn.setAttribute("aria-pressed",String(control.toggle(view)));
   const extraUse=()=>extraBtn.setAttribute("aria-pressed",String(extra.toggle(view)));
   const ops=new Map([["KeyW","up"],["ArrowUp","up"],["KeyS","down"],["ArrowDown","down"],["ArrowLeft","left"],["ArrowRight","right"],["KeyA","strafeL"],["KeyD","strafeR"]]);
   handle=Popups.open({title:mode.title||"Bell Tower",className:"bell-walk-popup"+(mode.portrait?" transom-walk-popup":"")+(fitControls()?" bell-fit-controls":""),noHead:true,bodyEl:scene,buttons:[{label:"Room view"}],onClose(){
     clearInput();clearTimeout(exitTimer);controller.abort();observer?.disconnect();if(raf)cancelAnimationFrame(raf);gpu.close();
     api.leave(view,requested,lost);
   }});
   // After a canvas drag, mobile Chromium can suppress the synthetic click
   // that would normally follow the next touch. Use a real short tap for
   // the exit as well; Popups.close is safe if a click follows it.
   const exit=handle.panel.querySelector(".popup-foot button"),expand=document.createElement("button");
   expand.type="button";expand.className="btn small bell-expand-control";expand.dataset.bellExpand="";
   expand.setAttribute("aria-label","Expand first-person view");
   expand.setAttribute("aria-pressed","false");expand.title="Expand the view";expand.innerHTML=icon("expand");
   exit.before(expand);
   const updateAspect=()=>{layout();view.aspect=canvas.width/canvas.height;};
   function toggleView(){
     expanded=!expanded;
     handle.panel.classList.toggle("bell-walk-expanded",expanded);
     expand.setAttribute("aria-pressed",String(expanded));expand.title=expanded?"Restore the smaller view":"Expand the view";
     expand.innerHTML=icon(expanded?"contract":"expand");
     clearInput();updateAspect();
   }
   if(typeof ResizeObserver==="function"){
     observer=new ResizeObserver(()=>{if(expanded||shortLandscape.matches||fitControls())updateAspect();});
     observer.observe(picture);
   }
   for(const button of moveButtons){
     button.addEventListener("pointerdown",ev=>{
       ev.preventDefault();adoptPointer(ev);button.setPointerCapture(ev.pointerId);
       held.set(ev.pointerId,virtualMove(button.dataset.bellMove,ev.pointerType));
     },sig);
     for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,ev=>held.delete(ev.pointerId),sig);
     button.addEventListener("keydown",ev=>{
       if(ev.key!==" "&&ev.key!=="Enter")return;
       ev.preventDefault();if(!ev.repeat)buttonKeys.set(button,virtualMove(button.dataset.bellMove,"key"));
     },sig);
     button.addEventListener("keyup",ev=>{
       if(ev.key===" "||ev.key==="Enter")buttonKeys.delete(button);
     },sig);
     button.addEventListener("blur",()=>buttonKeys.delete(button),sig);
   }
   // A look drag can suppress Chromium's next synthesized click. Handle
   // one short touch on the action itself, and ignore its synthetic twin.
   // Mouse, pen, keyboard activation and assistive click stay on click.
   function activate(button,run){
     let pending=null,lastTouch=-Infinity;
     button.addEventListener("pointerdown",ev=>{
       if(ev.pointerType==="touch"&&ev.button===0&&!pending)pending={id:ev.pointerId,x:ev.clientX,y:ev.clientY};
     },sig);
     button.addEventListener("pointercancel",ev=>{if(pending?.id===ev.pointerId)pending=null;},sig);
     button.addEventListener("pointerup",ev=>{
       if(pending?.id!==ev.pointerId)return;
       const start=pending,r=button.getBoundingClientRect();pending=null;
       if(Math.hypot(ev.clientX-start.x,ev.clientY-start.y)>=14||
          ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)return;
       lastTouch=performance.now();run(ev);
     },sig);
     button.addEventListener("click",ev=>{
       const synthetic=ev.pointerType==="touch"||ev.sourceCapabilities?.firesTouchEvents
         ||(!ev.pointerType&&ev.detail>0&&performance.now()-lastTouch<450);
       if(!synthetic)run(ev);
     },sig);
   }
   activate(exit,ev=>{
     if(ev?.type!=="pointerup"){Popups.close(handle);return;}
     // Let the compatibility click reach this overlay, not the room behind it.
     clearInput();clearTimeout(exitTimer);exitTimer=setTimeout(()=>Popups.close(handle),140);
   });
   activate(useBtn,()=>select());
   if(lampBtn)activate(lampBtn,light);
   if(extraBtn)activate(extraBtn,extraUse);
   activate(expand,toggleView);
   if(sprintBtn)activate(sprintBtn,()=>{runToggle=!runToggle;sprintBtn.setAttribute("aria-pressed",String(runToggle));});
   scene.addEventListener("keydown",ev=>{
     if(mode.sprint&&(ev.code==="ShiftLeft"||ev.code==="ShiftRight"))fastKeys.add(ev.code);
     const op=ops.get(ev.code);
     if(op){ev.preventDefault();keep.set(ev.code,op);}
     if(control&&ev.code===control.key&&!ev.repeat){ev.preventDefault();light();}
     if(extra&&ev.code===extra.key&&!ev.repeat){ev.preventDefault();extraUse();}
     if(ev.code==="KeyE"&&!ev.repeat){ev.preventDefault();select();}
     if((ev.code==="KeyQ"||ev.code==="KeyR")&&!ev.repeat&&mode.shift?.(interact,view,ev.code==="KeyQ"?-1:1)){ev.preventDefault();}
   },sig);
   scene.addEventListener("keyup",ev=>{keep.delete(ev.code);fastKeys.delete(ev.code);},sig);
   window.addEventListener("blur",clearInput,sig);
   document.addEventListener("visibilitychange",()=>{if(document.hidden)clearInput();},sig);
   window.addEventListener("resize",()=>{clearInput();updateAspect();},sig);
   canvas.addEventListener("pointerdown",ev=>{
     if(drag||ev.button!==0)return;
     adoptPointer(ev);canvas.focus({preventScroll:true});canvas.setPointerCapture(ev.pointerId);
     const r=canvas.getBoundingClientRect();
     const x=(ev.clientX-r.left)/r.width-.5,y=.5-(ev.clientY-r.top)/r.height;
     const aimed=space.pick(api.state(),{...view,yaw:view.yaw+Math.atan(x*2*r.width/r.height/1.48),pitch:view.pitch+Math.atan(y*2/1.48)});
     drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:0,pendingX:0,pendingY:0,delta:0,rail:mode.shift&&aimed?.name==="rail"?aimed:null};
   },sig);
   canvas.addEventListener("pointermove",ev=>{
     if(!drag||ev.pointerId!==drag.id)return;
     const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
     drag.x=ev.clientX;drag.y=ev.clientY;
     if(drag.rail){
       drag.moved+=Math.abs(dx)+Math.abs(dy);drag.delta+=dx;
       if(Math.abs(drag.delta)>28&&mode.shift(drag.rail,view,Math.sign(drag.delta)))drag.delta=0;
     }else{
       const [x,y]=WalkInput.dragStep(drag,dx,dy);
       if(x||y){lookTouch=ev.pointerType==="touch";lookX+=x*.008;lookY-=y*.006;}
     }
   },sig);
   canvas.addEventListener("pointerup",ev=>{
     if(!drag||drag.id!==ev.pointerId)return;
     const click=drag.moved<=4;drag=null;
     // Touch looks; the separate hand button prevents accidental door use.
     if(!click||ev.pointerType==="touch")return;
     const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=.5-(ev.clientY-r.top)/r.height;
     const cursor={...view,yaw:view.yaw+Math.atan(x*2*r.width/r.height/1.48),pitch:view.pitch+Math.atan(y*2/1.48)};
     select(space.pick(api.state(),cursor));
   },sig);
   for(const name of ["pointercancel","lostpointercapture"])canvas.addEventListener(name,ev=>{
     if(drag?.id===ev.pointerId){drag=null;lookX=lookY=0;}
   },sig);
   canvas.addEventListener("webglcontextlost",ev=>{ev.preventDefault();lost=true;interact=null;Popups.close(handle);},sig);
   function step(now){
     raf=0;
     if(!scene.isConnected)return;
     const frameMs=last?now-last:0,dt=Math.min(.085,frameMs/1000);
     last=now;
     const active=!exitTimer&&!document.hidden&&Popups.top()===handle;
     if(budget&&budget.sample(frameMs,active)!==null)updateAspect();
     if(active){
       const active=new Set([...keep.values(),...buttonKeys.values(),...held.values()]);
       const on=id=>active.has(id)?1:0;
       const {forward,strafe}=WalkInput.combine(on("up")-on("down")+(stick?.forward||0),on("strafeR")-on("strafeL")+(stick?.side||0));
       const blend=WalkInput.fraction(dt,lookTouch),turn=lookX*blend,pitch=lookY*blend;
       lookX-=turn;lookY-=pitch;
       if(Math.abs(lookX)<.0001)lookX=0;
       if(Math.abs(lookY)<.0001)lookY=0;
       space.move(api.state(),view,{forward,strafe,turn:(on("right")-on("left"))*1.85*dt+turn,pitch,
         sprint:mode.sprint===true&&(runToggle||fastKeys.size>0)},dt);
       const result=api.advance(view,dt);
       if(result.cue){message=result.cue;messageUntil=now+1500;}
       if(result.caught){interact=null;Popups.close(handle);return;}
       if(result.passage){requested={name:result.passage,walked:true};Popups.close(handle);return;}
       view.walkSeconds=(view.walkSeconds||0)+dt;
       if(motes&&view.lamp)view.moteSeconds=((view.moteSeconds||0)+dt)%900;
       snapshot=api.actor();
       mode.trace?.(view,snapshot,dt);
       interact=space.pick(api.state(),view);
       if(!gpu.draw(api.state(),view,snapshot)){lost=true;interact=null;Popups.close(handle);return;}
       if(scene.dataset.bellSpatialRoom!==view.room)scene.dataset.bellSpatialRoom=view.room;
       const aim=view.yaw.toFixed(2);if(scene.dataset.bellAim!==aim)scene.dataset.bellAim=aim;
       const available=!!interact;
       if(useBtn.getAttribute("aria-disabled")!==String(!available))useBtn.setAttribute("aria-disabled",String(!available));
       const cover=mode.shelter?mode.shelter(view,api.state()):null;
       if(cover!==null&&scene.dataset.walkShelter!==String(cover))scene.dataset.walkShelter=String(cover);
       updateText(now<messageUntil?message:interact?(interact.label||names[interact.name]||""):cover?"Under cover":"");
     }else if(stick||lookX||lookY||drag||keep.size||held.size||buttonKeys.size||fastKeys.size)clearInput();
     raf=requestAnimationFrame(step);
   }
   raf=requestAnimationFrame(step);canvas.focus({preventScroll:true});
   return true;
 }
 return {open};
})();
