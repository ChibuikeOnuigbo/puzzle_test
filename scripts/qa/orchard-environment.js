"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir,writeFile}=require("node:fs/promises");
const {firstPerson}=require("./first-person-driver");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_WATERLINE_PROOF;
async function test(b,compact,quiet){
 const width=compact?360:1080,p=await b.newPage({viewport:{width,height:compact?790:720},isMobile:compact,hasTouch:compact,reducedMotion:quiet?"reduce":"no-preference"});
 const click=l=>compact?l.tap():l.click(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const hit=id=>click(p.locator('#scene-holder>svg > #hotspots [data-hs="orchard-'+id+'"]'));
 const ready=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 try{
  await p.addInitScript(()=>window.__QA__=true);
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-full-survey"));await ready("porch");
  await p.evaluate(({compact,quiet})=>{
   Settings.set("quality",compact?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",quiet);Settings.set("fog",false);
   State.setFlags({entered:true,"handoff-filed":true});State.get().counts.code="3000";
   const e=UnfiredPlate.edition(3000);
   for(let p=0;p<3;p++)for(let t=0;t<4;t++)for(let w=0;w<3;w++){
     const st={plate:p,turn:t,wedge:w,pressed:true,filed:true};if(UnfiredPlate.fit(e,st).ready)State.setFlag(UnfiredPlate.key,st);
   }
   const rig=ShiftDummy.edition(3000);
   for(const left of ShiftDummy.notches)for(const right of ShiftDummy.notches)for(const clutch of ShiftDummy.clutches){
     const st={left,right,clutch,seated:true,filed:true};if(ShiftDummy.conditions(rig,st).ready)State.setFlag(ShiftDummy.key,st);
   }
   State.setRoom("shiftlistener");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{compact,quiet});
  await hit("entry");await ready("orchardrunoff");
  const film=p.locator("#scene-holder>svg [data-runoff-water-film]");
  a.equal(await film.getAttribute("data-runoff-water-film"),compact?"low":"high");
  a.ok((await film.getAttribute("clip-path")).includes("runoff-water-mask"));
  a.equal(await film.locator("animateTransform").count(),compact||quiet?0:30);
  if(out)await p.screenshot({path:out+"/orchard-waterline-scene-"+width+".png"});
  await hit("native");await p.locator(".bell-walk canvas").waitFor();
  const scene=p.locator(".bell-walk"),d=firstPerson(p,scene,"__runoffNative",{touch:compact,eye:1.6});
  await d.wait(()=>window.__runoffNative?.at===0);
  if(quiet){
   a.equal((await d.state()).waterClock,0);
   await p.waitForTimeout(300);a.equal((await d.state()).waterClock,0);
  }else{
   await d.look(4.1,.90,1.31);
   await d.wait(()=>window.__runoffNative?.waterClock>=.18);
   if(out){
    await d.canvas.screenshot({path:out+"/orchard-waterline-native.png"});
    const bytes=await d.canvas.evaluate(async c=>{
      const stream=c.captureStream(20);
      const writer=new MediaRecorder(stream,{mimeType:"video/webm;codecs=vp8",videoBitsPerSecond:1550000});
      const parts=[];
      writer.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
      const result=new Promise(resolve=>writer.onstop=async()=>resolve([...new Uint8Array(await new Blob(parts,{type:"video/webm"}).arrayBuffer())]));
      writer.start();await new Promise(resolve=>setTimeout(resolve,3800));writer.stop();
      const response=await result;stream.getTracks().forEach(track=>track.stop());return response;
    });
    a.ok(bytes.length>1600);
    await writeFile(out+"/orchard-waterline-native.webm",Buffer.from(bytes));
   }
  }
  await click(p.getByRole("button",{name:"Room view",exact:true}));await scene.waitFor({state:"hidden"});
  await hit("home");await ready("shiftlistener");
  a.deepEqual(errors,[]);console.log("PASS Orchard waterline",width,quiet?"reduced":"moving","both views and the ordinary return");
 }finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await test(b,false,false);await test(b,true,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
