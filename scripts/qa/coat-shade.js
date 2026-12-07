"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {verify}=require("../../src/engine/DoorwayFit"),{visitCoatShade}=require("../walk/coat-shade");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_COAT_CAPTURE;
async function run(b,mode,seed){
 const touch=mode==="touch",key=mode==="key",standard=mode==="standard";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("response",res=>{if(res.status()>=400)errors.push(res.status()+" "+res.url());});p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const use=(l)=>touch?l.tap():key?l.press("Enter"):l.click();
 const hit=(_p,id)=>use(p.locator(`#hotspots [data-hs="${id}"]`));
 const entry=p.locator('#hotspots [data-hs="coat-entry"]');
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await p.evaluate(({touch,key,seed})=>{
    Settings.set("quality",touch?"low":key?"medium":"high");Settings.set("reducedMotion",touch);Settings.set("master",0);Settings.set("fog",false);
    State.get().counts.code=String(seed);State.setFlag("entered");State.setRoom("pinwall");Rooms.render();Game.refreshHUD();
  },{touch,key,seed});
  a.equal(await entry.count(),0,"viewing bare pins cannot reveal the new rooms");
  await p.evaluate(()=>{
    const e=PinPocket.edition(State.get().counts.code),s={source:true,seen:true,closed:true,axis:0,turn:0,held:true,done:true};
    let found=false;
    for(let a=0;a<2&&!found;a++)for(let t=0;t<4&&!found;t++){
      s.axis=a;s.turn=t;found=PinPocket.init(e,s).done;
    }
    if(!found)throw Error("Could not create fixture");
    State.setFlag("pin-pocket-v1",s);State.save();Rooms.render();
  });
  if(standard){
    a.equal(await entry.count(),0);a.equal(await p.evaluate(()=>CoatShadeRoom.enabled()),false);
    a.deepEqual(errors,[]);console.log("PASS Standard unaffected");return;
  }
  a.equal(await entry.count(),1);
  const geometry=async()=>{
    const view=await p.locator("#scene-holder>svg").evaluate(s=>{
      const [left,top,right,floor]=s.dataset.doorWall.split(",").map(Number);
      return {wall:{left,top,right,floor},frames:[...s.querySelectorAll("[data-wall-frame]")].filter(n=>n.ownerSVGElement===s)
        .map(n=>n.dataset.wallFrame.split(",").map(Number)),custom:s.dataset.coatRoom,
        textures:s.querySelectorAll("#coat-wall-grain image").length,
        bores:[...s.querySelectorAll("[data-door-width]")].filter(n=>n.ownerSVGElement===s)
          .map(n=>[n.id,Number(n.dataset.doorWidth)/Number(n.dataset.doorHeight)])};
    });
    for(const [x,y,width,height] of view.frames)a.deepEqual(verify({x,y,width,height},view.wall),[]);
    for(const [id,ratio] of view.bores)a.ok(ratio>=.36,"clear throat, not casing: "+id+" "+ratio);
    if(view.custom)a.equal(view.textures,touch?0:1);
  };
  await geometry();
  const opt={recover:true,reload:key,apply:use};
  const r=await visitCoatShade(p,hit,async(_,name)=>{
    await geometry();
    if(out&&!key){
      await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.03);
      if(!touch)await p.mouse.move(1258,781);
      await p.screenshot({path:out+"/"+mode+"-"+name+".png",animations:"disabled"});
    }
  },opt);
  if(touch)a.ok(r.flip,"portrait gestures include an actual turn of a coat");
  a.equal(await p.evaluate(()=>State.get().room),"pinwall");
  a.deepEqual(errors,[]);
  console.log("PASS",mode,"ordinary return, actual coat silhouette and open catch, wrong exposure and affidavit");
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{for(const [m,n] of [["mouse",1403],["key",1408],["touch",1413],["standard",1407]])await run(b,m,n);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
