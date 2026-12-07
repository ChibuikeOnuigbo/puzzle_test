"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";

async function run(browser,mobile){
  const page=await browser.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},
    hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
  const use=el=>mobile?el.tap():el.press("Enter");
  const ready=id=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const work=page.locator('[data-workbench="timing"]');
  const step=work.locator('[name="segment"]'),hold=work.locator('[name="seconds"]'),run=work.locator('[data-run-shutter]');
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  const open=()=>use(page.locator('#scene-holder [data-hs="timingpanel"]'));
  async function coords(){
    return work.evaluate(el=>["stop","edge","hold"].map(key=>Number(/^M([\d.]+)/.exec(el.querySelector(`[data-shutter-${key}]`).getAttribute("d"))[1])));
  }
  try{
    await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator("#btn-full-survey"));await ready("porch");
    await page.evaluate(()=>{
      Settings.set("quality","low");Settings.set("master",0);Settings.set("reducedMotion",true);
      State.setFlags({entered:true,act2:true,"survey-case-cut-0":true,"survey-source-linenroom-cloth":true,"survey-source-projection-cans":true});
      State.setRoom("projection");Dialogue.clear();Rooms.render();Game.refreshHUD();
    });
    await ready("projection");await open();
    const [pin,short,first]=await coords();assert.ok(short<pin&&first<pin);
    await step.press("End");
    const [,long]=await coords();assert.ok(long>pin&&long<660,"real overrun remains visible instead of clamping");
    await use(run);assert.match(await work.locator(".work-response").textContent(),/Door span/);
    await step.press("Home");
    for(let i=12;i<30;i++)await step.press("ArrowRight");
    assert.equal(await step.inputValue(),"30");
    await hold.selectOption("3");
    const [,edge,late]=await coords();assert.equal(edge,pin);assert.ok(late>pin);
    assert.match(await work.getByRole("img").getAttribute("aria-label"),/film ends at the pin.*hold ends past the pin/);
    await use(run);assert.match(await work.locator(".work-response").textContent(),/Match the hold/);
    await hold.selectOption("2.5");
    assert.deepEqual(await coords(),[pin,pin,pin]);
    if(mobile){
      assert.ok(await work.evaluate(el=>el.scrollWidth<=el.clientWidth));
      if(process.env.HOUSE17_SHUTTER_SHOT)await page.screenshot({path:process.env.HOUSE17_SHUTTER_SHOT});
    }
    await use(run);await use(work.locator("[data-work-next]"));
    await work.locator('input[name="relay"]').waitFor();
    assert.equal(await work.locator('[data-shutter-stop]').count(),0);
    await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator("#btn-continue"));
    await ready("projection");await open();await work.locator('input[name="relay"]').waitFor();
    assert.equal(await page.evaluate(()=>State.flag("survey-case-cut-1")),true);
    assert.deepEqual(errors,[]);
    console.log("PASS shutter spread",mobile?"360px touch":"keyboard","live long/short edges, hold pin, relay transition and save");
  }finally{await page.close();}
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{await run(browser,false);await run(browser,true);}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
