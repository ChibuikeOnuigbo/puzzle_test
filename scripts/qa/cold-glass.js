"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs/promises");
const {coldGlass}=require("../walk/cold-glass");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_COLD_PROOF;
async function test(b,mode,seed){
 const touch=mode==="touch",width=touch?360:1280;
 const p=await b.newPage({viewport:{width,height:touch?790:800},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const ready=id=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const target=id=>p.locator(`#scene-holder>svg>#hotspots [data-hs="${id}"]`);
 const press=async l=>touch?l.tap():mode==="keyboard"?l.press("Enter"):l.click();
 let swipes=0;
 const hit=async(_p,id)=>{
  if(!id.startsWith("coldglass-wipe-")||mode==="keyboard"||mode==="legacy")return press(id==="coldglass-entry"?p.locator("#nav-right"):target(id));
  const el=target(id),rect=await el.boundingBox();a.ok(rect);
  const x=rect.x+rect.width*.52,y=rect.y+rect.height*.18,y2=rect.y+rect.height*.84;
  if(touch){
   const client=await p.context().newCDPSession(p);
   await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
   for(let i=1;i<=5;i++) await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x,y:y+(y2-y)*i/5}]});
   await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   await client.detach();
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y2,{steps:6});await p.mouse.up();
  }
  await p.waitForTimeout(100);swipes++;
 };
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await press(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await ready("porch");
  await p.evaluate(({mode,seed})=>{
    if(mode==="legacy")delete State.get().flags.coldGlassRequired;
    State.get().counts.code=String(seed);State.setFlags({entered:true});
    Settings.set("quality",mode==="touch"?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",mode==="touch");
    State.setRoom("bathroom");Dialogue.clear();Rooms.render();
  },{mode,seed});
  if(mode==="standard"){
   a.equal(await target("coldglass-entry").count(),0);a.equal(await p.evaluate(()=>ColdGlassRoom.pending()),false);
  }else{
   a.equal(await p.evaluate(()=>ColdGlassRoom.pending()),mode!=="legacy");
   const shot=async(_,s)=>{
    if(s==="walk-cold-glass-fog"){
     const stage=p.locator("#scene-holder>svg");
     a.equal(await stage.locator("[data-cold-flow]").count(),1);
     const movement=await stage.locator("[data-cold-moving-drop]").count();
     const spill=await stage.locator("[data-cold-feed-motion]").count();
     if(touch){a.equal(movement,0);a.equal(spill,0);}
     else {a.ok(movement>5);a.equal(spill,3);}
    }
    if(out)await p.screenshot({path:out+"/"+s+"-"+mode+".png"});
   };
   const reload=async(room)=>{await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await press(p.locator("#btn-continue"));await ready(room);};
   await coldGlass(p,hit,shot,{recovery:mode!=="legacy",mid:touch?()=>reload("coldglassbay"):null});
   a.equal(await p.evaluate(()=>ColdGlassRoom.pending()),false);
   if(mode==="desktop"||touch)a.equal(swipes,3);
   if(touch){await reload("bathroom");a.ok(await p.evaluate(()=>ColdGlassRoom.receipt()));}
   a.equal(await target("btoilet").count(),1);
   a.equal(await target("bbathwater").count(),1);
  }
  await press(target("bback"));await ready("gallery");
  a.deepEqual(errors,[]);
  console.log("PASS The Cold Glass",mode,width,"solution, ordinary bath exit and unchanged bath controls");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,glass:State.flag(ColdGlass.key),nav:document.querySelector("#nav-right").dataset.hs})).catch(()=>null),errors);throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{for(const [m,s] of [["desktop",3030],["keyboard",3047],["touch",3010],["legacy",4021],["standard",3011]])await test(b,m,s);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
