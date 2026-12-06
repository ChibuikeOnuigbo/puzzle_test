"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_SHED_DRAWER_PROOF;
const focus=p=>p.locator("#scene-holder>svg>#hotspots [data-hs=rain-drawer]");
const draw=p=>p.locator("#scene-holder>svg>#layer-mid [data-shed-drawer]");
const face=p=>draw(p).locator("[data-shed-drawer-face]");
const sample=p=>face(p).evaluate(n=>({x:n.transform.animVal.getItem(0).matrix.e,y:n.transform.animVal.getItem(0).matrix.f}));
const ready=(p,r)=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
async function verify(b,mode){
 const touch=mode==="touch",motion=mode==="mouse",size=touch?360:1280;
 const p=await b.newPage({viewport:{width:size,height:790},isMobile:touch,hasTouch:touch,reducedMotion:motion?"no-preference":"reduce"});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",e=>{if(e.type()==="error")errs.push(e.text());});
 const invoke=target=>touch?target.tap():target.click();
 const press=async()=>{const t=focus(p);if(mode==="keyboard"){await t.focus();await p.keyboard.press("Enter");}else await invoke(t);};
 const flag=()=>p.evaluate(()=>State.flag("rain-shed-drawer")===true);
 const evidence=()=>p.evaluate(()=>({rain:State.flag("mile-of-rain"),rooms:[...HOUSE_GRAPH.rainarchive],other:State.flag("service-floor-cleanup")||null}));
 const photo=async k=>{if(!out)return;if(!touch)await p.mouse.move(size-5,32);await p.screenshot({path:`${out}/shed-drawer-${mode}-${k}.png`});};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await invoke(p.locator("#btn-full-survey"));
  await ready(p,"porch");
  await p.evaluate(({q,reduce})=>{
    Settings.set("quality",q);Settings.set("reducedMotion",reduce);Settings.set("master",0);Settings.set("fog",false);
    State.setFlags({entered:true,"bell-exchange":{proof:true},"mile-of-rain":{crossed:true,proof:true}});
    State.setRoom("rainarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{q:touch?"low":mode==="keyboard"?"medium":"high",reduce:!motion});
  const prior=await evidence(),table=p.locator("#scene-holder>svg [data-service-rain-mark]");
  const slab=await table.getAttribute("d");
  a.equal(await draw(p).getAttribute("data-shed-drawer-open"),"0");a.deepEqual(await sample(p),{x:0,y:0});await photo("before");
  await press();a.equal(await flag(),true);
  const closer=focus(p);a.match(await closer.getAttribute("aria-label"),/Shut/);
  const word=p.locator("#room-feedback");a.match(await word.textContent(),/nib is dry/);
  if(motion){
    a.equal(await face(p).locator("animateTransform").count(),1);
    // Sample the same front plane, and keep the handle on that plane.
    const matrix=await sample(p);a.equal(matrix.x,0);a.ok(matrix.y>=0&&matrix.y<=48);
    await p.waitForFunction(()=>document.querySelector("#scene-holder>svg [data-shed-drawer-face]").transform.animVal.getItem(0).matrix.f===48);
  }else a.equal(await face(p).locator("animateTransform").count(),0);
  a.deepEqual(await sample(p),{x:0,y:48});await photo("open");
  a.equal(await table.getAttribute("d"),slab);
  await p.evaluate(()=>{Rooms.render();Game.refreshHUD();});a.equal(await flag(),true);a.equal((await sample(p)).y,48);
  await p.evaluate(()=>RoomFeedback.clear());await press();a.equal(await flag(),false);
  if(motion)await p.waitForFunction(()=>document.querySelector("#scene-holder>svg [data-shed-drawer-face]").transform.animVal.getItem(0).matrix.f===0);
  a.deepEqual(await sample(p),{x:0,y:0});
  await press();a.equal(await flag(),true);a.equal(await word.textContent(),"","ordinary cycling never repeats the observation");
  a.deepEqual(await evidence(),prior);
  await invoke(p.locator("#hotspots [data-hs=rain-basin]"));await ready(p,"rainbasin");
  await invoke(p.locator("#scene-holder>svg>#hotspots [data-hs=rain-archive]"));await ready(p,"rainarchive");
  a.equal(await flag(),true);a.equal((await sample(p)).y,48);a.deepEqual(errs,[]);
  console.log("PASS Shed drawer",mode,"opening/closing, stable rails and clue, persists on return");
 }catch(e){console.error({mode,errs,room:await p.evaluate(()=>State.get().room).catch(()=>null)});throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const m of ["mouse","keyboard","touch"])await verify(b,m);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
