/* A no-WebGL route with the same live collision, fittings, and creature. */
"use strict";
const WardPaper=(()=>{
  function open(canvas,report,{seed=0,qa=false,embedded=false,cinder=false,revisit=false}={}){
    const ctx=canvas.getContext("2d");
    if(!ctx)return false;
    const W=cinder?CinderCourt:HandWard,S=PreviewSpatial,by=id=>document.getElementById(id),help=by("help"),status=by("hunt-state");
    let then=performance.now(),frame=0,sx,sy,k,goal=null,paused=false,sent=false,lamp=true;
    const title=cinder?"The Cinder Court":"The Hand Signal Ward";
    const mode=cinder?"cinder":"ward",Passage=cinder?W.Court:W.Passage;
    const p=new Passage({seed,revisit,cue:message=>{by("trap-caption").textContent=message;}});
    const held=new Set();
    const look=()=>{
      const x=Math.sin(p.p.yaw),z=Math.cos(p.p.yaw);
      return {on:lamp,right:[z,0,-x],up:[0,1,0],forward:[x,0,z],focal:[1.05,1.55],origin:[.14,-.09,.17]};
    };
    const nearby=()=>p.targets().filter(t=>Math.hypot(t.x-p.p.x,t.z-p.p.z)<1.24&&p.visible(p.p,t));
    const apply=(id)=>{
      const here=nearby(),t=id?here.find(t=>t.id===id):here.sort((a,b)=>Math.hypot(a.x-p.p.x,a.z-p.p.z)-Math.hypot(b.x-p.p.x,b.z-p.p.z))[0];
      if(!t)return;
      p.act(t.id);
      if(p.note&&!sent){sent=true;report(mode+"-note");}
      if(p.won){report(mode+"-finish");if(!embedded)location.href="?vault=1";}
    };
    const flash=()=>{
      lamp=!lamp;by("flash").setAttribute("aria-pressed",String(lamp));
    };
    document.title="House 17 · "+title;
    by("viewport").classList.add("hunt-view","etta-paper");
    if(navigator.maxTouchPoints)by("viewport").classList.add("hunt-touch");
    by("hunt-ui").hidden=false;
    const roomName=document.querySelector("#hunt-ui header strong");
    roomName.textContent=title;
    if(cinder&&embedded)roomName.hidden=true;
    by("start-trap").hidden=true;by("start-zero").hidden=true;by("reticle").hidden=true;
    by("vault-help").hidden=true;by("hunt-link").hidden=embedded;by("hunt-link").href="?vault=1";
    by("flash").hidden=false;by("flash").setAttribute("aria-pressed","true");
    by("help-title").textContent="Reading the floor plan";
    by("help").querySelector("p").textContent="Tap the floor to turn and walk. WASD or the four move buttons keep the beam aimed as you walk. E or a tap uses a nearby fitting.";
    by("help").querySelectorAll("p")[1].textContent=cinder?"Compare the stencil to the three plates. Turn the lantern, then align the zinc screen until light reaches the match. The tiled aisle avoids the porter.":"The beam holds the watcher. Keep to the opposite lane if you need time to compare the two signs.";
    canvas.setAttribute("aria-label",title+" floor plan. Tap the floor to turn and walk. WASD moves without turning. Arrow keys turn the beam. E uses the closest fitting.");
    by("open-help").addEventListener("click",()=>help.showModal());
    by("close-help").addEventListener("click",()=>{help.close();canvas.focus();});
    by("use").addEventListener("click",()=>{apply();canvas.focus({preventScroll:true});});
    by("flash").addEventListener("click",flash);
    by("fullscreen").addEventListener("click",()=>{
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
      else by("viewport").requestFullscreen?.().catch(()=>{});
    });
    document.addEventListener("keydown",ev=>{
      if(ev.key==="Escape"&&!help.open&&embedded){ev.preventDefault();report("leave");return;}
      if(help.open)return;
      const key=ev.key.toLowerCase();
      if(["w","a","s","d","arrowleft","arrowright"].includes(key)){ev.preventDefault();held.add(key);goal=null;}
      else if(!ev.repeat&&key==="e"){ev.preventDefault();apply();}
      else if(!ev.repeat&&key==="f"){ev.preventDefault();flash();}
    });
    document.addEventListener("keyup",ev=>held.delete(ev.key.toLowerCase()));
    const stop=()=>{held.clear();goal=null;};
    window.addEventListener("blur",stop);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
    help.addEventListener("close",stop);
    for(const b of document.querySelectorAll("#touch [data-key]")){
      b.addEventListener("pointerdown",ev=>{b.setPointerCapture(ev.pointerId);held.add(b.dataset.key);goal=null;});
      for(const end of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(end,()=>held.delete(b.dataset.key));
    }
    canvas.addEventListener("click",ev=>{
      const box=canvas.getBoundingClientRect();
      if(!k||help.open)return;
      const x=((ev.clientX-box.x)*canvas.width/box.width-sx)/k,z=((ev.clientY-box.y)*canvas.height/box.height-sy)/k;
      const t=nearby().sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
      if(t&&Math.hypot(t.x-x,t.z-z)<(cinder?.30:.27)){goal=null;apply(t.id);return;}
      p.p.yaw=Math.atan2(x-p.p.x,z-p.p.z);goal={x,z};canvas.focus({preventScroll:true});
    });
    const map=(x,z)=>[sx+x*k,sy+z*k];
    function fill(x,z,X,Z,color){
      ctx.fillStyle=color;const[a,b]=map(x,z);ctx.fillRect(a,b,(X-x)*k,(Z-z)*k);
    }
    function shape(points,color){
      ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,z],i)=>ctx[i?"lineTo":"moveTo"](...map(x,z)));ctx.closePath();ctx.fill();
    }
    function hand(t,angle,color){
      const n=angle*Math.PI/180,point=(u,v)=>[t.x+u*Math.cos(n)-v*Math.sin(n),t.z+u*Math.sin(n)+v*Math.cos(n)];
      shape([point(-.31,-.065),point(.14,-.11),point(.30,-.070),point(.28,.08),point(.15,.115),point(-.31,.065)],color);
    }
    function paint(now){
      const dt=help.open||document.hidden?0:Math.min(.05,Math.max(0,(now-then)/1000));then=now;
      if(paused!==help.open){paused=help.open;report("pause",{paused});}
      if(dt&&!p.won){
        p.p.yaw+=(Number(held.has("arrowright"))-Number(held.has("arrowleft")))*dt*1.8;
        const forward=Number(held.has("w"))-Number(held.has("s"));
        const strafe=Number(held.has("d"))-Number(held.has("a"));
        const aimX=Math.sin(p.p.yaw),aimZ=Math.cos(p.p.yaw);
        // Same body axes as WebGL: the beam does not swivel when backing away.
        let x=aimX*forward+aimZ*strafe,z=aimZ*forward-aimX*strafe;
        if(goal){x=goal.x-p.p.x;z=goal.z-p.p.z;if(Math.hypot(x,z)<.10){goal=null;x=z=0;}}
        const length=Math.hypot(x,z);
        if(length){
          const m=Math.min(dt*2.3,goal?length:Infinity)/length;
          const moved=S.slide(p.p,x*m,z*m,(a,b)=>p.walkable(a,b));
          if(!moved)goal=null;
        }
        const prior=p.caught;p.step(dt,look());if(p.caught!==prior)goal=null;
      }
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      const {left,right,near,far}=W.bounds;
      k=cinder?Math.max(1,Math.min((w-24)/(right-left+1.3),(h-102)/(far-near+1.3))):Math.min((w-24)/14.6,(h-102)/7.6);
      sx=cinder?(w-(right+left)*k)/2:(w-13.31*k)/2;sy=h*.45;
      ctx.fillStyle="#231d18";ctx.fillRect(0,0,w,h);
      fill(left,near,right,far,cinder?"#786858":"#8e7860");
      if(cinder){
        fill(4.46,-2.51,9.6,-1.91,"#aa865c");
        for(let i=1;i<W.entranceRun.length;i++){
          const [x,z]=W.entranceRun[i-1],[X,Z]=W.entranceRun[i],k=.14;
          shape([[x,z-k],[X,Z-k],[X,Z+k],[x,z+k]],"#aa865c");
        }
        for(const [x,X] of [[4.20,4.46],[9.59,9.85]])fill(x,-2.59,X,-1.44,"#bda469");
        for(const q of W.volumes(p.mask,p.open))fill(q.x0,q.z0,q.x1,q.z1,q.material==="wall"?"#372c29":"#49433a");
        const glyph=(i,x,z,color)=>CinderArt.patterns[i].forEach(([u,v])=>fill(x+u*.073-.027,z+v*.073-.027,x+u*.073+.027,z+v*.073+.027,color));
        glyph(p.e.glyph,W.targets.stamp.x,W.targets.stamp.z+.13,"#f0cc93");
        W.rayEnds.forEach((q,i)=>glyph(p.e.set[i],q.x+.13,q.z,p.aim===i&&p.lit.clear?"#ffe1a1":"#b79a69"));
        shape([[W.lamp.x,W.lamp.z-.018],[p.lit.end.x,p.lit.end.z-.055],[p.lit.end.x,p.lit.end.z+.055],[W.lamp.x,W.lamp.z+.018]],"#d59d5e");
        // Readable on narrow phones without turning real clue geometry into buttons.
        if(p.stamp&&p.p.x>4.46&&p.p.x<9.6){
          const y=sy+far*k+33,step=Math.min(51,w*.14),edge=(w-step*3)/2;
          for(const [i,n] of [p.e.glyph,...p.e.set].entries()){
            const x=edge+i*step,selected=i===p.aim+1;
            ctx.fillStyle=i===0?"#8f623f":selected&&p.lit.clear?"#856044":"#3d3229";
            ctx.fillRect(x-16,y-16,32,32);
            ctx.fillStyle=selected&&p.lit.clear?"#ffe5ac":"#d3aa74";
            for(const [u,v] of CinderArt.patterns[n])ctx.fillRect(x+u*4-1,y+v*4-1,3,3);
          }
        }
      }else{
      fill(4.56,-2.58,8.76,-1.25,"#72604a");fill(4.56,1.18,8.76,2.54,"#72604a");
      for(const q of W.folds(p.fold))fill(q.x0,q.z0,q.x1,q.z1,q.material==="wall"?"#3b342a":"#625140");
      const pTarget=W.targets;
      // Both angle tracings stay readable after the physical pieces leave.
      hand(pTarget.near,W.detent(p.pose[0]),p.nearHand?"#bfa17c":"#f3d4a2");
      hand(pTarget.far,W.detent(p.pose[1]),p.farHand?"#bfa17c":"#f3d4a2");
      if(p.assembled){
        hand(pTarget.left,W.detent(p.left),"#dfc578");hand(pTarget.right,W.detent(p.right),"#dfc578");
      }
      [p.pressure.near,p.pressure.far].forEach((flow,i)=>{
        const z=i?.40:-.43,x=12.45;
        const sign=flow===0?0:flow===1?-1:1,t=x+sign*.41;
        if(sign)shape([[x,z-.05],[x,z+.05],[t,z+.08],[t,z-.018]],i?"#daa26a":"#f2d797");
        else fill(x-.07,z-.075,x+.08,z+.075,"#dac29a");
      });
      }
      const nearNow=nearby(),reach=new Set(nearNow.map(t=>t.id));
      for(const t of p.targets())fill(t.x-.074,t.z-.074,t.x+.074,t.z+.074,reach.has(t.id)?"#fff0ac":"#a06538");
      if(!p.suspended){
        const v=p.enemy;
        fill(v.x-.12,v.z-.13,v.x+.12,v.z+.13,p.frozen?"#d9cec3":"#5d3130");
      }
      const {x,z,yaw}=p.p,[X,Z]=[Math.sin(yaw),Math.cos(yaw)];
      if(lamp)shape([[x,z],[x+X*.92-Z*.24,z+Z*.92+X*.24],[x+X*.92+Z*.24,z+Z*.92-X*.24]],"#a28d56");
      shape([[x+X*.25,z+Z*.25],[x-X*.14-Z*.14,z-Z*.14+X*.14],[x-X*.14+Z*.14,z-Z*.14-X*.14]],"#fff0c8");
      const label=nearNow.map(t=>t.label).join(" · ");
      if(status.textContent!==label)status.textContent=label;
      frame++;requestAnimationFrame(paint);
    }
    if(qa)window.getDeletedWingState=()=>({x:p.p.x,y:p.p.y,z:p.p.z,yaw:p.p.yaw,frame,error:0,paper:true,caught:p.caught,frozen:p.frozen,enemy:{x:p.enemy.x,z:p.enemy.z},
      cinder:cinder?{aim:p.aim,mask:p.mask,stamp:p.stamp,lit:p.lit.clear,open:p.open,note:p.note}:null,
      ward:cinder?null:{nearHand:p.nearHand,farHand:p.farHand,assembled:p.assembled,left:p.left,right:p.right,note:p.note,fold:p.fold,pressure:p.pressure}});
    report("ready");canvas.focus({preventScroll:true});requestAnimationFrame(paint);
    return true;
  }
  return {open};
})();
