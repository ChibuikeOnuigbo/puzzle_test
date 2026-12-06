"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises"),sharp=require("sharp");
const out=process.env.HOUSE17_MOON_CAPTURE,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function pixels(loc){
 const uri=await loc.getAttribute("href");
 const {data,info}=await sharp(Buffer.from(uri.split(",")[1],"base64")).raw().toBuffer({resolveWithObject:true});
 return (x,y)=>[...data.subarray((Math.min(info.height-1,Math.floor(y*info.height/720))*info.width+Math.min(info.width-1,Math.floor(x*info.width/1280)))*info.channels,
 (Math.min(info.height-1,Math.floor(y*info.height/720))*info.width+Math.min(info.width-1,Math.floor(x*info.width/1280)))*info.channels+info.channels)];
}
async function run(b,touch){
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));const field=p.locator("[data-house-field]"),bounce=p.locator("[data-house-window-bounce]");
 await p.addInitScript(()=>window.__QA__=true);
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey")[touch?"tap":"click"]();
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  for(const q of [
   {room:"diningroom",kind:"cut",lamp:"dining-pendant",glass:[207,170],sill:[218,310],beam:[272,440],outside:[590,440],warm:true},
   {room:"study",kind:"cut",lamp:"study-table-lamp",glass:[1100,184],sill:[1032,374],beam:[987,443],outside:[1190,443]},
   {room:"bathroom",kind:"cut",lamp:"bath-ceiling",glass:[1036,179],sill:[1004,279],beam:[914,422],outside:[1185,422]},
   {room:"frontbedroom",kind:"blink",lamp:"bedside-front-lamp",glass:[1041,193],sill:[990,342],beam:[1084,403],outside:[904,403]},
  ]){
    await p.evaluate(({room,touch})=>{
      for(const [k,v] of Object.entries({quality:touch?"low":"high",reducedMotion:false,houseLightCuts:true,fog:false,master:0,tiredness:false}))Settings.set(k,v);
      State.setFlag("entered");State.setFlag("studyLampOn",true);
      State.setRoom(room);Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{room:q.room,touch});
    if(out&&!touch)await p.screenshot({path:out+"/"+q.room+"-lamp-on.png"});
    assert.equal(await p.evaluate(kind=>HouseLightCuts.proof(kind),q.kind),true);
    await field.waitFor();await bounce.waitFor();
    const s=await pixels(field),d=await pixels(bounce);
    const g=s(...q.glass),rim=d(...q.sill),cast=d(...q.beam),outside=d(...q.outside),far=d(q.warm?900:420,q.beam[1]);
    assert.ok(q.warm?g[2]>=177&&g[2]-g[0]<34:g[2]>=189&&g[2]>g[0]+30,JSON.stringify({room:q.room,g}));
    assert.ok(rim[3]>45&&rim[2]>rim[0],JSON.stringify({room:q.room,rim}));
    assert.ok(cast[3]>5&&cast[3]>outside[3]+3,JSON.stringify({room:q.room,cast,outside}));
    assert.equal(far[3],0);
    assert.equal(await field.getAttribute("pointer-events"),"none");
    assert.equal(await bounce.getAttribute("pointer-events"),"none");
    if(out&&!touch){
      if(q.kind==="cut")await p.waitForFunction(()=>document.querySelector("[data-house-field]")?.getAttribute("opacity")==="1.000");
      await p.screenshot({path:out+"/"+q.room+"-window-light.png"});
    }
    await field.waitFor({state:"detached",timeout:10000});
    assert.equal(await bounce.count(),0);
    assert.equal(await p.locator(`[data-fixture="${q.lamp}"] .fixture-glass`).evaluate(el=>el.style.opacity),"");
    if(q.room==="study")assert.equal(await p.evaluate(()=>State.flag("studyLampOn")),true);
    console.log("PASS",q.room,touch?"touch":"desktop",{glass:g,sill:rim,beam:cast,offPath:outside});
  }
  assert.deepEqual(errors,[]);
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false);await run(b,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
