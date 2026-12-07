"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const F=require("../../src/engine/FalseMeridian"),U=require("../../src/engine/SurveyUnderprint"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_UNDERPRINT_PROOF;
const waitRoom=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
async function run(b,quality,seed,mode){
  const mobile=mode==="touch",active=mode==="mouse",standard=mode==="standard";
  const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:active?"no-preference":"reduce"});
  p.setDefaultTimeout(12000);
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const use=l=>mobile?l.tap():mode==="key"?l.press("Enter"):l.click();
  const h=id=>p.locator('#scene-holder>svg > #hotspots [data-hs="'+id+'"]');
  const svg=p.locator("#scene-holder>svg[data-survey-underprint]");
  const settled=()=>p.waitForFunction(()=>document.querySelector("#scene-holder>svg")?.dataset.upMoving==="false");
  const go=async(id,to)=>{await use(h(id));await waitRoom(p,to);};
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
    await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await waitRoom(p,"porch");
    await p.evaluate(({quality,seed,active})=>{
      for(const [k,v] of Object.entries({quality,master:0,reducedMotion:!active,tiredness:false,fog:false}))Settings.set(k,v);
      State.setFlag("entered");State.get().counts.code=String(seed);
      State.setFlag(GreenSill.key,{shifted:true,braced:true,filed:true});
      State.setRoom("falsemeridian");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{quality,seed,active});
    a.equal(await h("up-entry").count(),0);
    const n=seed%8;
    await p.evaluate(({left,right,pole,standard})=>{State.setFlag(FalseMeridian.key,{left,right,pole,latch:true,filed:standard});FalseMeridianRoom.stop();Rooms.render();},{left:n&1?1:-1,right:n&2?1:-1,pole:!!(n&4),standard});
    if(standard){a.equal(await h("up-entry").count(),0);console.log("PASS Standard isolation");return;}
    await use(h("fm-take"));
    await go("up-entry",U.room);
    a.deepEqual(verify(Object.fromEntries((await svg.locator("#v_up-out[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map((x,i)=>[["x","y","width","height"][i],Number(x)])),{left:94,top:65,right:1186,floor:510}),[]);
    a.equal(await svg.locator('[data-receiving-room="falsemeridian"]').count(),1);
    a.equal(await svg.locator("#up-grain").count(),quality==="low"?0:1);
    a.equal(await h("up-take").count(),0);
    await use(h("up-trace"));await settled();
    a.match(await p.locator("#room-feedback").textContent(),/stopped at/);
    if(active){
      const dismiss=()=>p.mouse.move(11,785);
      if(out){await dismiss();await p.screenshot({path:out+"/first-seam.png",animations:"disabled"});}
      await use(h("up-trace"));
      await p.waitForFunction(()=>{const s=document.querySelector("#scene-holder>svg")?.dataset;return s.upMoving==="true"&&+s.upProgress>0;});
      await h("up-out").press("Enter");await waitRoom(p,U.home);await go("up-entry",U.room);
      a.equal(await svg.getAttribute("data-up-progress"),null);
    }
    const goal=(await svg.locator("[data-up-witness]").getAttribute("data-up-witness")).split(",").map(Number);
    const start=/at the (top|middle|bottom) groove/.exec(await h("up-trace").getAttribute("aria-label"))[1];
    let input=["top","middle","bottom"].indexOf(start);
    for(let i=0;i<3;i++){
      const seen=async()=>Number((await svg.locator(`[data-up-channel^="${i},${input},"]`).getAttribute("data-up-channel")).split(",")[2]);
      for(let n=0;n<3&&await seen()!==goal[i];n++)await use(h("up-"+i));
      a.equal(await seen(),goal[i]);input=goal[i];
      if(mode==="key")a.equal(await p.evaluate(()=>document.activeElement?.dataset.hs),"up-"+i);
      if(i===0){
        const positions=await svg.getAttribute("data-up-positions");
        await p.reload();await use(p.locator("#btn-continue"));await waitRoom(p,U.room);
        a.equal(await svg.getAttribute("data-up-positions"),positions);
      }
    }
    if(active&&out){await p.mouse.move(11,785);await p.screenshot({path:out+"/high-room.png",animations:"disabled"});}
    await use(h("up-trace"));await settled();a.equal(await svg.getAttribute("data-up-opened"),"true");
    if(mode==="key")a.equal(await p.evaluate(()=>document.activeElement?.dataset.hs),"up-take");
    await use(h("up-take"));a.equal(await svg.getAttribute("data-up-filed"),"true");
    a.match(await p.evaluate(()=>SurveyUnderprintRoom.journal()),/erased the way out/);
    await use(h("up-rag"));a.match(await p.locator("#room-feedback").textContent(),/wiped only/);
    a.equal(await h("up-rag").count(),0);
    await p.reload();await use(p.locator("#btn-continue"));await waitRoom(p,U.room);
    a.equal(await svg.getAttribute("data-up-filed"),"true");a.equal(await h("up-rag").count(),0);
    await go("up-out",U.home);await go("fm-out",F.home);await go("sill-return","greensill");
    console.log("PASS",quality,mode,"live visual route, recoverable miss, Continue, mounted doorway and old exits");
  }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [q,s,m] of [["high",5204,"mouse"],["medium",5211,"key"],["low",5215,"touch"],["low",5216,"standard"]])await run(b,q,s,m);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
