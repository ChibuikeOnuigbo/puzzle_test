"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const base=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const annex=base+"/src/preview/?hunt=1&qa=1";
const label="Phone play tip";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,
    args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try {
    const touch=await browser.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
    const page=await touch.newPage();
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    const waitForMenu=async()=>{
      await page.goto(base);
      await page.locator("#loader").waitFor({state:"detached"});
    };
    const tip=page.getByLabel(label,{exact:true});
    await waitForMenu();
    assert.equal(await tip.isVisible(),true);
    assert.match(await tip.innerText(),/Turn your phone sideways.*Portrait works too/);
    const box=await page.getByRole("button",{name:"Dismiss landscape tip"}).boundingBox();
    assert.ok(box.width>=44&&box.height>=44);
    if(process.env.HOUSE17_PHONE_TIP_SHOT)await page.screenshot({path:process.env.HOUSE17_PHONE_TIP_SHOT});
    await page.setViewportSize({width:780,height:360});
    await tip.waitFor({state:"hidden"});
    assert.equal(await page.locator("#btn-full-survey").isVisible(),true);
    await page.setViewportSize({width:360,height:780});
    await tip.waitFor({state:"visible"});
    await page.locator("#btn-new").tap();
    await page.locator("#menu").waitFor({state:"hidden"});
    assert.equal(await tip.isVisible(),false,"Portrait gameplay remains available without dismissing the tip");

    await page.goto(annex);
    await page.waitForFunction(()=>window.getVaultPreviewState?.().frame>2);
    assert.equal(await tip.isVisible(),true);
    assert.equal(await page.getByRole("button",{name:"Walk forward"}).isVisible(),true);
    await page.getByRole("button",{name:"Dismiss landscape tip"}).tap();
    await tip.waitFor({state:"hidden"});
    await waitForMenu();
    assert.equal(await tip.isVisible(),false,"The menu and standalone preview share a per-session dismissal");
    assert.deepEqual(errors,[]);
    await touch.close();

    const narrowDesktop=await browser.newPage({viewport:{width:360,height:780}});
    await narrowDesktop.goto(base);
    assert.equal(await narrowDesktop.getByLabel(label,{exact:true}).isVisible(),false);
    await narrowDesktop.close();

    const keyboard=await browser.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true});
    await keyboard.goto(base);
    await keyboard.locator("#loader").waitFor({state:"detached"});
    await keyboard.getByRole("button",{name:"Dismiss landscape tip"}).press("Enter");
    assert.equal(await keyboard.locator("#btn-full-survey").evaluate(el=>document.activeElement===el),true);
    await keyboard.close();
    console.log("PASS optional portrait tip, native 360 px touch, live landscape, portrait start, shared dismissal, keyboard focus, and no tip on narrow desktop.");
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
