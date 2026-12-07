"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),D=require("../../src/engine/AudienceGallery");
const args=new Set(process.argv.slice(2)),out=process.env.HOUSE17_GALLERY_OUT,
 native=args.has("--native"),touch=args.has("--touch"),fallback=args.has("--fallback"),key=args.has("--keyboard"),rag=args.has("--rag"),standard=args.has("--standard");
const seed=4140,quality=touch?"low":key?"medium":"high",mode=args.has("--closed")?"closed":"open";
const browserArgs=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage",...(fallback?["--disable-webgl"]:[])];
const dtheta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:browserArgs});
 try{
  const width=touch?360:1280, p=await browser.newPage({viewport:{width,height:touch?800:800},reducedMotion:rag?"reduce":"no-preference",isMobile:touch,hasTouch:touch});
  const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error("PAGE",e.stack||e.message);});p.on("console",m=>{if(m.type()==="error"){errors.push(m.text());console.error("CONSOLE",m.text());}});
  const shot=async name=>{if(out){await p.locator("#fader").evaluate(e=>e.getAnimations().length?Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>null))):null);await p.screenshot({path:out+"/"+name+".png",animations:"disabled"});}};
  const ready=id=>p.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const box=(stem,id)=>p.locator('#scene-holder > svg > #hotspots [data-hs="'+stem+'-'+id+'"]');
  const press=async(stem,id)=>{const q=box(stem,id);if(key){await q.focus();await p.keyboard.press("Enter");}else if(touch)await q.tap();else await q.click();};
  const ag=id=>press("ag",id);
  const fixed=()=>p.evaluate(()=>window.__audienceFixed);
  const done=()=>p.waitForFunction(()=>document.querySelector("svg[data-audience-gallery]")?.dataset.galleryBusy==="false");
  const line=()=>p.locator("#room-feedback").textContent();
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator(standard?"#btn-new":"#btn-full-survey").click();await ready("porch");
  await p.evaluate(({seed,quality,mode})=>{
    window.__QA__=true;
    State.get().counts.code=String(seed);State.setFlag("entered");
    Settings.set("quality",quality);Settings.set("reducedMotion",false);Settings.set("master",0);Settings.set("fog",false);
    State.setFlag("scenery-dock",{kept:true});
    State.setFlag("fly-loft",{seated:true,kept:mode==="open"});
    State.setRoom("flyloft");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,quality,mode});
  if(standard||mode==="closed"){
   a.equal(await box("fly","audience").count(),0);
   a.equal(await p.evaluate(()=>AudienceGalleryRoom.linked("flyloft","audiencegallery")),false);
   a.deepEqual(errors,[]);console.log("PASS Audience Gallery unavailable in",standard?"Standard":"pre-cue Fly Loft");return;
  }
  await press("fly","audience");await ready("audiencegallery");await done();
  a.equal((await fixed()).kept,false);a.equal((await fixed()).moved,false);
  a.equal(await p.locator('[data-threshold-preview="gallery-dock"]').count(),1);
  const t=D.fresh(seed),subject=t.plan.subject,wrong=t.plan.wedged;
  if(native){
   await ag("world");
   const panel=p.locator(".bell-walk-popup");
   await panel.waitFor();await p.waitForFunction(()=>window.__audienceNative?.x!=null);
   const canvas=panel.locator("canvas"),capture=()=>p.evaluate(()=>window.__audienceNative);
   a.ok(await canvas.count()===1);
   await shot("native-arrival");
   const m=(await canvas.boundingBox()),mid=[m.x+m.width/2,m.y+m.height/2];
   const moveInput=touch?panel.locator('[data-bell-move="up"]'):null;
   const session=touch?await p.context().newCDPSession(p):null;
   const events=(type,x,y)=>session.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y,id:1}]});
   async function drag(X,Y){
    if(touch){
     await events("touchStart",mid[0],mid[1]);
     for(let j=1;j<=6;j++)await events("touchMove",mid[0]+X*j/6,mid[1]+Y*j/6);
     await events("touchEnd");
    }else{
     await p.mouse.move(...mid);await p.mouse.down();await p.mouse.move(mid[0]+X,mid[1]+Y,{steps:6});await p.mouse.up();
    }
   }
   async function turn(goal,tilt){
    for(let j=0;j<7;j++){
     const v=await capture(),dx=dtheta(goal,v.yaw),dy=tilt-v.pitch;
     if(Math.abs(dx)<.029&&Math.abs(dy)<.034)return;
     const x=Math.sign(dx)*Math.min(m.width*.43,Math.abs(dx)/.008),y=-Math.sign(dy)*Math.min(m.height*.43,Math.abs(dy)/.006);
     await drag(x,y);
    }
    const v=await capture();a.ok(Math.abs(dtheta(goal,v.yaw))<.09&&Math.abs(tilt-v.pitch)<.08,JSON.stringify({goal,tilt,v}));
   }
   async function cover(q){
    const v=await capture(),goal=Math.atan2(q.x-v.x,q.z-v.z);
    if(Math.hypot(q.x-v.x,q.z-v.z)<.10)return;
    await turn(goal,0);
    const m=moveInput?await moveInput.boundingBox():null;
    if(touch){await events("touchStart",m.x+m.width*.5,m.y+m.height*.5);}
    else await p.keyboard.down("KeyW");
    try{
     await p.waitForFunction(({q,v})=>{
      const r=window.__audienceNative;
      return !!r&&(Math.hypot(r.x-q.x,r.z-q.z)<.10||
       (q.x-v.x)*(r.x-q.x)+(q.z-v.z)*(r.z-q.z)>.006);
     },{q,v},{timeout:6500});
    }finally{if(touch)await events("touchEnd");else await p.keyboard.up("KeyW");}
    const at=await capture();a.ok(Math.hypot(at.x-q.x,at.z-q.z)<.23,JSON.stringify({q,at}));
   }
   async function station(id){
    const o=D.props(t).find(x=>x.id===id),v=await capture();
    a.ok(o);
    const path=D.path(t,{...v,y:0,r:.178,h:1.64},o.stand);
    a.ok(path,"reachable "+id);
    for(const q of path)await cover(q);
    const v2=await capture();
    await turn(Math.atan2(o.p.x-v2.x,o.p.z-v2.z),Math.atan2(o.p.y-1.54,Math.hypot(o.p.x-v2.x,o.p.z-v2.z)));
    await p.waitForFunction(id=>window.__audienceNative?.control===id,id,{timeout:4500});
    const btn=panel.locator("[data-bell-use]");if(touch)await btn.tap();else await p.keyboard.press("KeyE");
    D.use(t,{...o.stand,eyeY:1.54},id,true);
   }
   if(touch){
    await station("fly");await ready("flyloft");await session.detach();
    a.deepEqual(errors,[]);console.log("PASS Audience native touch, real opened WebGL scene, movement and ordinary return");return;
   }
   await station("back"+subject);await p.waitForFunction(()=>window.__audienceNative.moved);
   await shot("native-cord");
   await station("seat"+subject);await p.waitForFunction(()=>window.__audienceNative.angle>1.43);
   await shot("native-lifted");
   await station("ticket");await p.waitForFunction(()=>window.__audienceNative.kept);
   await shot("native-ticket");
   await station("dock");await ready("scenerydock");
   a.deepEqual(errors,[]);console.log("PASS Audience native real motion, cord, seat lift, ticket and Dock exit");
   return;
  }
  await shot(touch?"phone-arrival":"fixed-arrival");
  if(fallback){
   await ag("world");a.equal(await p.locator(".bell-walk-popup").count(),0);
   a.match((await line())||"",/illustrated gallery/);
  }
  if(rag){
   await ag("rag");await done();a.match((await line())||"",/clean corner/);
   await shot("fixed-rag");
   a.equal(await p.evaluate(()=>State.flag(HouseCleanup.galleryRag.ajar)),true);
   await ag("fly");await ready("flyloft");
   const returnAt=async ms=>{
    await p.evaluate(offset=>{
     const st=State.get(),time=State.flag(HouseCleanup.galleryRag.due)+offset;
     Object.defineProperty(st,"playMs",{configurable:true,enumerable:true,get:()=>time,set:()=>{}});
     Rooms.goto("audiencegallery");
    },ms);
    await ready("audiencegallery");
    await p.evaluate(()=>{
      const st=State.get(),time=st.playMs;
      Object.defineProperty(st,"playMs",{configurable:true,enumerable:true,writable:true,value:time});
    });
   };
   await returnAt(-1);a.equal((await fixed()).rag,true);
   await ag("fly");await ready("flyloft");
   await returnAt(0);a.equal((await fixed()).rag,false);
   await ag("rag");await done();a.match((await line())||"",/clean side back/);
   a.equal((await fixed()).kept,false);a.equal((await fixed()).moved,false);
   a.deepEqual(errors,[]);console.log("PASS Gallery rag active-away reset leaves cord & receipt unchanged");return;
  }
  await ag("back"+wrong);await done();a.match((await line())||"",/chip of wood/);
  await ag("view");await done();
  a.equal(await p.locator('[data-threshold-preview="gallery-fly"]').count(),1);
  await ag("seat"+subject);await done();a.match((await line())||"",/caught behind/);
  a.equal((await fixed()).moved,false);a.equal((await fixed()).angle,0);
  await ag("view");await done();
  await ag("back"+subject);await done();a.equal((await fixed()).moved,true);
  await shot(touch?"phone-cord":"fixed-cord");
  await ag("view");await done();await ag("seat"+subject);await done();
  a.ok((await fixed()).angle>1.43);
  await shot(touch?"phone-lifted":"fixed-lifted");
  await ag("ticket");await done();a.equal((await fixed()).kept,true);
  a.match((await line())||"",/Nell kept a seat/);
  await shot(touch?"phone-ticket":"fixed-ticket");
  await ag("dock");await ready("scenerydock");
  a.equal(await p.evaluate(()=>State.flag("audience-gallery")?.read),true);
  a.deepEqual(errors,[]);
  console.log("PASS Audience illustrated",touch?"touch":key?"keyboard":fallback?"no-WebGL":"desktop","entered through Fly, real seat paths, distinct faults, tied seat, raised ticket, permanent retreat");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
