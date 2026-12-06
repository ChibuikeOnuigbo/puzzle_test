/* Deliberate low-graphics route: Etta's overhead service drawing shares real geometry. */
"use strict";
const EttaPaper=(()=>{
  function open(canvas,report,qa,embedded){
    const ctx=canvas.getContext("2d");
    if(!ctx)return false;
    const E=EttaWalk,S=PreviewSpatial,help=document.getElementById("help");
    const by=id=>document.getElementById(id),bar=by("trap-caption");
    const p=new E.Passage({cue:line=>{bar.textContent=line;}});
    let focus=null,sent=false,paused=false,frame=0,then=performance.now(),sx,sy,k;
    const held=new Set(), plane=(x,z)=>[sx+x*k,sy+z*k],label=by("hunt-state");
    const view=()=>({forward:[Math.sin(p.p.yaw),0,Math.cos(p.p.yaw)],
      right:[Math.cos(p.p.yaw),0,-Math.sin(p.p.yaw)],up:[0,1,0],focal:[1.06,1.55]});
    canvas.setAttribute("aria-label","Etta's service drawing. Tap the floor or use WASD. Left or right arrows turn. Enter uses the nearest outlined fitting.");
    by("viewport").classList.add("hunt-view","etta-paper");
    if(navigator.maxTouchPoints>0)by("viewport").classList.add("hunt-touch");
    by("hunt-ui").hidden=false;
    document.querySelector("#hunt-ui header strong").textContent="Etta’s Service Rail";
    by("start-trap").hidden=true;
    by("start-zero").hidden=true;
    const back=by("hunt-link");
    back.hidden=embedded;back.href="?vault=1";
    by("reticle").hidden=true;
    by("help-title").textContent="Reading the service drawing";
    by("help").querySelector("p").textContent="Move with WASD or by tapping the floor. Use E, or tap a nearby fitting.";
    by("help").querySelectorAll("p")[1].textContent="Tap another direction or use the arrow keys to turn. Select the brass jamb to return.";
    by("vault-help").hidden=true;
    by("open-help").addEventListener("click",()=>help.showModal());
    by("close-help").addEventListener("click",()=>{help.close();canvas.focus();});
    by("fullscreen").addEventListener("click",()=>{
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
      else by("viewport").requestFullscreen?.().catch(()=>{});
    });
    const nearby=()=>p.targets().filter(t=>Math.hypot(t.x-p.p.x,t.z-p.p.z)<1.33&&p.visible(p.p,t));
    const action=(id)=>{
      const choices=nearby().sort((a,b)=>Math.hypot(a.x-p.p.x,a.z-p.p.z)-Math.hypot(b.x-p.p.x,b.z-p.p.z));
      const target=id?choices.find(t=>t.id===id):choices[0];
      if(!target){bar.textContent="Move closer to the fitting.";return;}
      p.act(target.id);
      if(p.impression&&!sent){sent=true;report("etta-impression");}
      if(p.won){report("etta-finish");if(!embedded)location.href="?vault=1";}
    };
    by("use").addEventListener("click",()=>{action();canvas.focus({preventScroll:true});});
    document.addEventListener("keydown",ev=>{
      if(ev.key==="Escape"&&!help.open&&embedded){ev.preventDefault();report("leave");return;}
      if(help.open)return;
      const key=ev.key.toLowerCase();
      if(["w","a","s","d","arrowleft","arrowright"].includes(key)){
        ev.preventDefault();held.add(key);focus=null;
      }else if((key==="e"||key==="enter"&&document.activeElement===canvas)&&!ev.repeat){
        ev.preventDefault();action();
      }
    });
    document.addEventListener("keyup",ev=>held.delete(ev.key.toLowerCase()));
    window.addEventListener("blur",()=>held.clear());
    for(const b of document.querySelectorAll("#touch button[data-key]")){
      b.addEventListener("pointerdown",ev=>{b.setPointerCapture(ev.pointerId);held.add(b.dataset.key);focus=null;});
      for(const end of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(end,()=>held.delete(b.dataset.key));
    }
    canvas.addEventListener("click",ev=>{
      if(!k||help.open)return;
      const box=canvas.getBoundingClientRect(),x=((ev.clientX-box.x)*canvas.width/box.width-sx)/k,z=((ev.clientY-box.y)*canvas.height/box.height-sy)/k;
      const t=nearby().sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
      if(t&&Math.hypot(t.x-x,t.z-z)<.27){focus=null;action(t.id);return;}
      p.p.yaw=Math.atan2(x-p.p.x,z-p.p.z);
      focus={x,z};canvas.focus({preventScroll:true});
    });
    function paint(now){
      const dt=help.open||document.hidden?0:Math.max(0,Math.min(.05,(now-then)/1000));then=now;
      if(embedded&&paused!==help.open){paused=help.open;report("pause",{paused});}
      if(dt&&!p.won){
        let x=Number(held.has("d"))-Number(held.has("a")),z=Number(held.has("s"))-Number(held.has("w"));
        if(focus){
          x=focus.x-p.p.x;z=focus.z-p.p.z;
          if(Math.hypot(x,z)<.10){focus=null;x=z=0;}
        }
        p.p.yaw+=(Number(held.has("arrowright"))-Number(held.has("arrowleft")))*dt*1.8;
        const d=Math.hypot(x,z);
        if(d){
          const step=Math.min(dt*2.3,focus?d:Infinity),moved=S.slide(p.p,x*step/d,z*step/d,(X,Z)=>p.walkable(X,Z));
          if(!focus)p.p.yaw=Math.atan2(x,z);
          if(!moved)focus=null;
        }
        p.step(dt,view());
      }
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      k=Math.min((w-24)/14.6,(h-100)/7.6);sx=(w-14.2*k)/2;sy=h*.46;
      ctx.fillStyle="#201813";ctx.fillRect(0,0,w,h);
      const rect=(x,z,X,Z,color)=>{
        ctx.fillStyle=color;const [l,t]=plane(x,z);ctx.fillRect(l,t,(X-x)*k,(Z-z)*k);
      };
      const polygon=(coords,color)=>{
        ctx.fillStyle=color;ctx.beginPath();coords.forEach(([x,z],i)=>ctx[i?"lineTo":"moveTo"](...plane(x,z)));ctx.closePath();ctx.fill();
      };
      rect(E.bounds.left,E.bounds.near,E.bounds.right,E.bounds.far,"#8f785e");
      for(let i=.5;i<E.bounds.right;i+=.5)rect(i,E.bounds.near,i+.013,E.bounds.far,"#826e55");
      for(let i=-3;i<E.bounds.far;i+=.5)rect(E.bounds.left,i,E.bounds.right,i+.013,"#826e55");
      ctx.lineWidth=3;ctx.strokeStyle="#54402f";ctx.beginPath();
      E.points.forEach(({x,z},i)=>ctx[i?"lineTo":"moveTo"](...plane(x,z)));ctx.stroke();
      for(const b of [...E.stone,p.open?E.recess:E.seal,...E.cartAt(p.rail)]){
        rect(b.x0,b.z0,b.x1,b.z1,b.material==="wall"?"#372e2b":b.material==="brass"?"#b88f55":"#564a3b");
      }
      if(p.loaded){const {x,z}=E.locate(p.rail);rect(x-.24,z-.20,x+.23,z+.16,"#d1a580");}
      const near=new Set(nearby().map(t=>t.id));
      for(const t of p.targets()){
        rect(t.x-.10,t.z-.10,t.x+.10,t.z+.10,near.has(t.id)?"#f7e0a7":"#a9623e");
      }
      const {x,z,yaw}=p.p,[X,Z]=[Math.sin(yaw),Math.cos(yaw)];
      polygon([[x+X*.27,z+Z*.27],[x-X*.17-Z*.15,z-Z*.17+X*.15],[x-X*.17+Z*.15,z-Z*.17-X*.15]],"#fff2c9");
      if(near.size)label.textContent=nearby().map(t=>t.label).join(" · ");
      else if(label.textContent)label.textContent="";
      frame++;
      requestAnimationFrame(paint);
    }
    if(qa)window.getDeletedWingState=()=>({x:p.p.x,z:p.p.z,yaw:p.p.yaw,frame,error:0,paper:true,etta:{cloth:p.cloth,loaded:p.loaded,held:p.held,open:p.open,rail:p.rail,impression:p.impression}});
    report("ready");canvas.focus({preventScroll:true});requestAnimationFrame(paint);
    return true;
  }
  return {open};
})();
