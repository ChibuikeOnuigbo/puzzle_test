"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_WEST_BENCH_PROOF;
const here=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
async function run(b,quality,seed,mode){
  const mobile=mode==="touch",active=mode==="mouse",standard=mode==="standard";
  const legacy=mode==="legacy";
  const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
  p.setDefaultTimeout(14000);
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const use=l=>mobile?l.tap():mode==="key"?l.press("Enter"):l.click();
  const h=id=>p.locator('#scene-holder>svg > #hotspots [data-hs="'+id+'"]');
  const board=p.locator(".survey-workbench[data-workbench=folio]"),sleeve=board.locator(".west-sleeve");
  const tab=id=>sleeve.locator(`[data-west-tab="${id}"]`);
  const press=sleeve.locator('[data-log-register]');
  const select=x=>use(board.locator(x));
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
    await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here(p,"porch");
    await p.evaluate(({quality,seed,legacy})=>{
      if(legacy) delete State.get().flags.westTracingMounted;
      for(const [k,v] of Object.entries({quality,master:0,reducedMotion:true,tiredness:false,fog:false}))Settings.set(k,v);
      State.get().counts.code=String(seed);State.setFlag("entered");State.setFlag("portraitSorted");
      State.setRoom("westbedroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{quality,seed,legacy});
    a.equal(await h("surveyfolio").count(),standard?0:1);
    if(standard){console.log("PASS Standard isolation");return;}
    await p.evaluate(()=>Survey.observe("frontbedroom","witnesses"));
    await use(h("roomwindow"));await use(h("register"));
    const rows=await p.locator(".vacancy-register tbody tr").allTextContents();
    const late=rows.map(r=>{
      const [,id,hr,m,n,d]=r.match(/([A-E])\s*(\d+):(\d+) PM\s*(\d+) min (fast|slow)/);
      return {id,t:(+hr-8)*60+ +m+(d==="fast"?-n:+n)};
    }).filter(r=>r.t>16);
    a.equal(late.length,1);
    if(mobile)await p.locator(`[data-test-strip="${late[0].id}"]`).tap();
    else await use(p.locator(`[data-test-strip="${late[0].id}"]`));
    await p.keyboard.press("Escape");await p.locator(".popup-overlay").last().waitFor({state:"hidden"});
    const open=()=>use(h("surveyfolio"));
    await open();
    if(legacy){
      await select("[data-check-window]");
      a.match(await board.getByRole("status").textContent(),/Lay the tracing/);
      await select("[data-overlay]");
    }else{
      a.equal(await board.locator("[data-overlay]").count(),0);
      a.equal(await board.locator("[data-west-overlay]").count(),1);
      await select("[data-check-window]");
      a.match(await board.getByRole("status").textContent(),/vent and the notch do not/);
    }
    await select('[data-turn="1"]');await select("[data-check-window]");await select("[data-work-next]");
    for(const k of ["sheet","slip","slip","seam"])await select(`[data-cut-linen="${k}"]`);
    await select("[data-check-linen]");await select("[data-work-next]");
    a.equal(await board.locator("select").count(),0);
    a.equal(await sleeve.getAttribute("data-west-minute"),"16");
    if(mobile){const box=await tab(late[0].id).boundingBox();a.ok(box.width>=42&&box.height>=42);}
    if(quality!=="low"){
      const src=await sleeve.locator("image").getAttribute("href");
      a.ok(await p.evaluate(async s=>{const i=new Image();i.src=s;await i.decode();return i.naturalWidth>0;},src));
    }
    if(active&&out){await p.mouse.move(6,797);await p.screenshot({path:out+"/west-sleeve.png"});}
    await use(press);a.match(await board.locator(".work-response").textContent(),/tray is empty/);
    const wrong=[..."ABCDE"].find(id=>id!==late[0].id);
    await use(tab(wrong));await use(press);a.match(await board.locator(".work-response").textContent(),/before the cutoff/);
    await use(tab(late[0].id));a.equal(await tab(late[0].id).getAttribute("aria-pressed"),"true");
    if(mode==="key")a.equal(await p.evaluate(()=>document.activeElement?.dataset.westTab),late[0].id);
    await use(press);a.match(await board.locator(".work-response").textContent(),/wheel still disagrees/);
    await use(sleeve.locator("[data-west-dial]"));
    await p.reload();await use(p.locator("#btn-continue"));await here(p,"westbedroom");await open();
    a.equal(await sleeve.getAttribute("data-west-selection"),late[0].id);
    a.equal(await sleeve.getAttribute("data-west-minute"),String(late[0].t));
    await use(press);await select("[data-work-next]");
    a.equal(await p.evaluate(()=>State.flag("survey-case-west-2")),true);
    await open();a.match(await board.textContent(),/Filed in The West Door/);
    console.log("PASS",quality,mode,"wall clock evidence, physical sleeves, incorrect routes, Continue and final case filing");
  }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [q,s,m]of [["high",5211,"mouse"],["medium",5217,"key"],["low",5218,"touch"],["low",5212,"standard"],["low",5215,"legacy"]])await run(b,q,s,m);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
