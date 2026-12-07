/* Ambient circuit outages. This effect never changes puzzle light, inventory, or save flags. */
"use strict";
const HouseLightCuts=(()=>{
  const profiles={
    hallway:{lamp:"hall-table-lamp",base:.052,hold:true},
    kitchen:{lamp:"kitchen-pendant",base:.078,hold:true,window:["#v_kwin",640,211,211,237,.133],glazing:[525,125,755,295],windowCutout:()=>!State.flag("falseKitchen"),cast:true,bounce:true},
    // This window faces dawn, not the full moon over the kitchen. Its
    // wall group sits 43 stage units above the untransformed glazing.
    diningroom:{lamp:"dining-pendant",base:.064,hold:true,window:["#v_dwin",220,191,236,229,.095],
      glazing:[116,83,324,301],cast:true,bounce:true,spill:{shift:158,depthEnd:641,softness:20,power:.77,
        reflectY:457,reflectWidth:63,reflectGain:.52,rgb:[92,102,116],alpha:121,sky:[.64,.67,.72]}},
    study:{lamp:"study-table-lamp",base:.056,hold:true,window:["#v_swin",1072,266,275,287,.104],
      glazing:[968,118,1172,363],cast:true,bounce:true,spill:{shift:-124,depthEnd:668,softness:17,power:.74,
        reflectY:483,reflectWidth:72,reflectGain:.37,rgb:[67,93,134],alpha:111,sky:[.55,.66,.79]}},
    // Salt-glazed tile sends a wider, colder return down to the enamel
    // rim. The wet window sill stays independently readable during a cut.
    bathroom:{lamp:"bath-ceiling",base:.064,hold:true,window:["#v_bwin",980,191,234,288,.126],
      glazing:[862,112,1098,269],cast:true,bounce:true,spill:{shift:-144,depthEnd:632,softness:17,power:.81,
        reflectY:430,reflectWidth:73,reflectGain:.72,rgb:[63,100,141],alpha:140,sky:[.53,.67,.80]}},
    basement:{lamp:"basement-pendant",base:.050,hold:true,screen:true},
    frontbedroom:{lamp:"bedside-front-lamp",base:.066,hold:false,window:["#v_roomwindow",1000,265,274,274,.093],
      glazing:[899,148,1109,332],cast:true,bounce:true,spill:{shift:84,depthEnd:655,softness:19,power:.64,
        reflectY:434,reflectWidth:82,reflectGain:.31,rgb:[70,99,143],alpha:103,sky:[.56,.67,.80]}},
  };
  const svgNS="http://www.w3.org/2000/svg", width=1280,height=720;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const sine=t=>(1-Math.cos(Math.PI*clamp(t)))/2;
  const interval=r=>18000+19000*clamp(r);
  const roll=(chance,type,duration,allowCut)=>chance>=.15?null:
    allowCut&&type<.32?{kind:"cut",hold:4000+1000*clamp(duration),down:760,up:860,depth:1}:
      {kind:"blink",hold:0,down:170,up:405,depth:.54};
  function amount(event,elapsed){
    if(elapsed<=0)return 0;
    if(elapsed<event.down)return event.depth*sine(elapsed/event.down);
    if(elapsed<event.down+event.hold)return event.depth;
    return event.depth*(1-sine((elapsed-event.down-event.hold)/event.up));
  }
  // Anisotropic softened falloff over the illustrated floor plane. Red, green
  // and blue transmit separately, so cool sky, warm hall light and green standby
  // glass do not behave like the same neutral blackout mask.
  function field(x,y,base,sources){
    let r=base,g=base,b=base;
    for(const p of sources){
      const dx=(x-p.x)/p.rx,dy=(y-p.y)/p.ry;
      const gain=p.gain/(1+3.2*(dx*dx+dy*dy))*(p.projected?.78:1);
      r+=gain*p.tint[0];g+=gain*p.tint[1];b+=gain*p.tint[2];
    }
    return [r,g,b].map(c=>clamp(c,.05,.20));
  }
  // SVG multiplies in display space by default. Feeding a linear light fraction
  // directly into that blend made a 10% fill read closer to black. Convert the
  // neutral-grey reference to display space once, after all contributions.
  const display=t=>t<=.0031308?t*12.92:1.055*Math.pow(t,1/2.4)-.055;
  const smooth=t=>{const k=clamp(t);return k*k*(3-2*k);};
  // The camera sees a wide sill, then a narrower and softer cast farther
  // into the room. The left sash swings away; the fixed centre stile remains.
  function windowCast(x,y,[l,t,r,b],open,o={}){
    const end=o.depthEnd??660;
    if(y<=b||y>=end)return 0;
    const depth=(y-b)/(end-b), span=r-l, centre=(l+r)*.5+(o.shift??-47)*depth;
    const half=span*(.47-.13*depth), softness=(o.softness??12)+26*depth;
    const aperture=smooth((half-Math.abs(x-centre))/softness);
    const mullion=smooth((Math.abs(x-centre)-1.5)/(9+7*depth));
    const through=x<centre&&open?1:.86;
    return aperture*(.55+.45*mullion)*through*smooth((y-b)/24)*(1-depth)**1.45*(o.power??1);
  }
  // Diffuse return from the sill and enamel below the window. Unlike the
  // darkness multiplier, this adds blue-grey light where a surface can reflect
  // it. No contribution above the pane, off to the corners, or in the copy.
  function windowBounce(x,y,[l,t,r,b],open,o={}){
    const centre=(l+r)*.5;
    const sill=smooth((x-l+14)/37)*smooth((r+14-x)/37)
      *Math.exp(-((y-b-8)**2)/440)*smooth((y-b+3)/13);
    const cast=windowCast(x,y,[l,t,r,b],open,o),sy=o.reflectY??438;
    const reflect=Math.exp(-((y-sy)**2)/(o.reflectWidth?o.reflectWidth**2*.73:2850))*smooth((y-(o.reflectY?b+17:312))/50);
    const shade=smooth(1-Math.abs(x-centre)/218);
    return clamp(.77*sill+cast*(.23+(o.reflectGain??.78)*reflect)+.045*shade*reflect);
  }
  function displayField(x,y,base,lamps,glass,projection){
    const channels=field(x,y,base,lamps);
    if(projection){
      const [aperture,open,options]=projection;
      const gain=windowCast(x,y,aperture,open,options);
      for(let i=0;i<3;i++)channels[i]=clamp(channels[i]+gain*[.011,.035,.065][i],.05,.20);
    }
    for(let i=0;i<3;i++)channels[i]=display(channels[i]);
    if(!glass)return channels;
    const [l,t,r,b]=glass;
    // Direct sky remains visible behind the glazing. Profile excludes an
    // artificial/copied window and avoids lifting the surrounds globally.
    const edge=Math.min(x-l,r-x,y-t,b-y);
    const inside=smooth(edge/20);
    const sky=projection?.[2]?.sky??[.58,.67,.79];
    return channels.map((c,i)=>c+inside*Math.max(0,sky[i]-c));
  }
  const v=(x,y,rx,ry,gain,tint)=>({x,y,rx,ry,gain,tint});
  const profile=()=>profiles[room];
  function sources(svg,p){
    const list=[];
    if(p.window){
      const [selector,x,y,rx,ry,gain]=p.window,win=svg.querySelector(selector);
      if(win&&(!p.windowCutout||p.windowCutout())){
        const transmission=!p.cast&&win.dataset.propState==="open"?1.21:1;
        list.push({...v(x,y+65,rx,ry,gain*transmission,[.48,.82,1.32]),projected:!!p.cast});
      }
    }
    for(const node of svg.querySelectorAll('[data-receiving-room][data-view-kind="open"]')){
      if(node.parentElement?.closest("[data-receiving-room]"))continue;
      const [x,y,w,h]=(node.dataset.opening||"").split(",").map(Number);
      if(![x,y,w,h].every(Number.isFinite)||w<45||h<65)continue;
      const t=node.getCTM?.();
      // Doorway lens coordinates may belong to an inset group. Convert its
      // centre into the root room plane before calculating spill.
      const root=svg.getCTM?.();
      let cx=x+w*.5,cy=y+h*.84;
      if(t&&root&&Math.abs(root.a*root.d-root.b*root.c)>1e-8){
        const m=root.inverse().multiply(t), ox=cx,oy=cy;
        cx=m.a*ox+m.c*oy+m.e;cy=m.b*ox+m.d*oy+m.f;
      }
      const dark=node.dataset.receivingRoom==="basement"&&!State.flag("basementPower");
      const coupling=clamp(w/235,.25,.88)*(dark?.045:.125);
      list.push(v(cx,cy+31,Math.min(430,w*1.95),Math.min(320,h*.68),coupling,[1.17,.92,.70]));
    }
    if(p.screen){
      if(svg.querySelector('[data-security-crt="on"]'))list.push(v(610,360,380,175,.087,[.53,1.13,.71]));
      if(svg.querySelector("#v_keypad"))list.push(v(1045,350,73,108,.027,[.78,1,.64]));
    }
    if(room==="kitchen"&&State.flag("stoveOn"))list.push(v(153,455,133,154,.078,[1.33,.79,.44]));
    return list;
  }
  let holder=null,room="",svg=null,emitter=null,e=null,image=null,bounce=null,frame=0;
  let marks=[],budget=0,deadline=0,last=0,cooldown=0,holdFrom=0;
  const enabled=()=>Settings.get("houseLightCuts")&&!Settings.get("reducedMotion")
    &&!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const blocked=()=>!holder||!svg?.isConnected||document.hidden||Popups.count()||Rooms.transitioning()
    ||document.querySelector("#fader.on")||CampaignWing.isOpen()||Investigation.trapped()||ReturnDelivery.active();
  const valid=()=>enabled()&&!!emitter&&!blocked();
  const finished=()=>!e;
  function restore(){
    image?.remove();bounce?.remove();image=bounce=null;
    for(const [n,old] of marks){if(old)n.style.opacity=old;else n.style.removeProperty("opacity");}
    marks=[];
    if(holder){delete holder.dataset.houseLightCut;delete holder.dataset.houseLightLevel;}
  }
  function detach(){if(frame)cancelAnimationFrame(frame);frame=0;restore();e=null;}
  function reset(){detach();holder=svg=emitter=null;room="";budget=last=deadline=cooldown=holdFrom=0;}
  function mount(h,id){
    if(h===holder&&svg===h.querySelector(":scope > svg")&&id===room)return;
    const changed=room!==id;
    const event=changed?null:e;
    detach();holder=h;room=id;svg=h.querySelector(":scope > svg");
    emitter=profile()&&svg?.querySelector(`[data-fixture="${profile().lamp}"][data-fixture-on="true"]`);
    if(changed){budget=0;deadline=interval(Math.random());last=0;holdFrom=performance.now();}
    if(event&&valid())attach(event);
  }
  function makeField(p){
    const canvas=document.createElement("canvas");
    const quality=Settings.get("quality");
    canvas.width=quality==="high"?160:quality==="medium"?128:96;
    canvas.height=canvas.width*9/16;
    const ctx=canvas.getContext("2d"), grid=ctx.createImageData(canvas.width,canvas.height), lamps=sources(svg,p);
    const data=grid.data, win=p.window&&svg.querySelector(p.window[0]);
    const glass=p.glazing&&p.windowCutout?.()!==false&&win?p.glazing:null;
    const projection=p.cast&&glass?[glass,win.dataset.propState==="open",p.spill]:null;
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
      const color=displayField((x+.5)*width/canvas.width,(y+.5)*height/canvas.height,p.base,lamps,glass,projection);
      const i=(y*canvas.width+x)*4;
      for(let j=0;j<3;j++)data[i+j]=Math.round(color[j]*255);
      data[i+3]=255;
    }
    ctx.putImageData(grid,0,0);
    const node=document.createElementNS(svgNS,"image");
    node.setAttribute("href",canvas.toDataURL("image/png"));
    for(const [k,val] of Object.entries({x:0,y:0,width,height,preserveAspectRatio:"none","aria-hidden":"true","pointer-events":"none","data-house-field":lamps.length}))node.setAttribute(k,val);
    node.style.mixBlendMode="multiply";
    node.setAttribute("opacity","0");
    return node;
  }
  function makeBounce(p){
    if(!p.bounce||p.windowCutout?.()===false)return null;
    const win=svg.querySelector(p.window[0]);
    if(!win)return null;
    const canvas=document.createElement("canvas");
    canvas.width=128;canvas.height=72;
    const ctx=canvas.getContext("2d"), grid=ctx.createImageData(canvas.width,canvas.height);
    const open=win.dataset.propState==="open",rgb=p.spill?.rgb??[62,99,140],alpha=p.spill?.alpha??140;
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
      const strength=windowBounce((x+.5)*10,(y+.5)*10,p.glazing,open,p.spill);
      const i=(y*canvas.width+x)*4;
      // Desaturated scatter, not a hard blue spotlight.
      grid.data.set([...rgb,Math.round(alpha*strength)],i);
    }
    ctx.putImageData(grid,0,0);
    const node=document.createElementNS(svgNS,"image");
    for(const [k,val] of Object.entries({x:0,y:0,width,height,preserveAspectRatio:"none",
      "aria-hidden":"true","pointer-events":"none","data-house-window-bounce":"","opacity":"0",
      href:canvas.toDataURL("image/png")}))node.setAttribute(k,val);
    node.style.mixBlendMode="screen";
    return node;
  }
  function attach(event){
    const front=svg.querySelector("#layer-front");
    if(!front)return;
    e=event;
    image=makeField(profile());
    const torch=front.querySelector("[data-player-lamp]");
    front.insertBefore(image,torch||null);
    bounce=makeBounce(profile());
    if(bounce)front.insertBefore(bounce,torch||null);
    const name=profile().lamp;
    const primary=[...emitter.querySelectorAll(".fixture-glass,.fixture-bloom"),
      ...svg.querySelectorAll(`[data-house-primary="${name}"], [data-fixture-beam="${name}"]`)];
    const ambient=[...svg.querySelectorAll('#fx-lights [data-fx="light"]:not([data-fixture-beam])')];
    marks=[...primary.map(n=>[n,n.style.opacity,1]),...ambient.map(n=>[n,n.style.opacity,.82])];
    holder.dataset.houseLightCut=e.kind;
    function animate(now){
      frame=0;
      if(!e||!valid()){detach();return;}
      const dt=now-e.start, a=amount(e,dt);
      if(dt>=e.down+e.hold+e.up){detach();return;}
      image.setAttribute("opacity",a.toFixed(3));
      if(bounce)bounce.setAttribute("opacity",a.toFixed(3));
      for(const [node,old,loss] of marks)node.style.opacity=String((old?Number(old):1)*(1-loss*a));
      holder.dataset.houseLightLevel=(1-a).toFixed(3);
      frame=requestAnimationFrame(animate);
    }
    frame=requestAnimationFrame(animate);
  }
  function sample(now,random=Math.random){
    const dt=last?clamp(now-last,0,1000):0;last=now;
    if(!valid()||!finished()||now-holdFrom<9000)return;
    budget+=dt;cooldown=Math.max(0,cooldown-dt);
    if(budget<deadline||cooldown>0)return;
    budget=0;deadline=interval(random());
    const event=roll(random(),random(),random(),profile().hold);
    if(event){cooldown=23000;attach({...event,start:now});}
  }
  // The capture fixture selects one legitimate event without speeding the
  // time curve, mutating settings, or adding an exposed game control.
  function proof(kind){
    if(!window.__QA__||!valid()||!finished()||(kind==="cut"&&!profile().hold))return false;
    const choice=roll(0,kind==="cut"?0:.99,.55,profile().hold);
    attach({...choice,start:performance.now()});return true;
  }
  return {mount,reset,sample,proof,model:{sine,roll,interval,amount,field,displayField,windowCast,windowBounce}};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HouseLightCuts.model;
