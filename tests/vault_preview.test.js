"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createServer } = require("node:http");
const { join } = require("node:path");
const { chromium } = require(process.env.HOUSE17_PLAYWRIGHT || "playwright-core");

const preview = join(__dirname, "../src/preview");
const executablePath = process.env.HOUSE17_CHROMIUM;
const state = page => page.evaluate(() => window.getVaultPreviewState());

test("standalone WebGL vault: rendered scene, room motion, orbit, desk, touch", async () => {
  const files = { "/": ["index.html","text/html"], "/scene.js": ["scene.js","text/javascript"] };
  const server = createServer((req,res)=>{
    const file = files[new URL(req.url,"http://localhost").pathname];
    if (!file) { res.writeHead(404).end(); return; }
    res.setHeader("Content-Type",file[1]);
    res.end(readFileSync(join(preview,file[0])));
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  const url = `http://127.0.0.1:${server.address().port}/?qa`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath,
      args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"] });
    const page = await browser.newPage({ viewport:{width:1000,height:720} });
    const errors=[]; page.on("pageerror",error=>errors.push(error.message));
    await page.goto(url);
    await page.waitForFunction(()=>window.getVaultPreviewState?.().frame>=3);
    const initial=await state(page), canvas=page.locator("canvas");
    assert.match(initial.webgl,/WebGL 1\.0/);
    assert.equal(initial.error,0);
    assert.ok(initial.width<=480&&initial.height<=270);
    const before=await canvas.screenshot();
    await canvas.focus();
    await page.keyboard.press("e");
    assert.equal(await page.locator("#note").isHidden(),true);
    await page.keyboard.down("w");
    await page.waitForFunction(()=>window.getVaultPreviewState().z>=-.63);
    await page.keyboard.up("w");
    const arrived=await state(page);
    assert.ok(arrived.z>initial.z);
    await page.keyboard.press("e");
    assert.equal(await page.locator("#note").isVisible(),true);
    assert.equal((await state(page)).opened,true);
    const box=await canvas.boundingBox();
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
    assert.equal(await page.locator("#note").isHidden(),true);
    const rotations=[];
    for(let n=0;n<4;n++){
      const now=await state(page);
      await page.mouse.move(box.x+box.width*.20,box.y+box.height*.45);
      await page.mouse.down({button:"right"});
      await page.mouse.move(box.x+box.width*.52,box.y+box.height*.45,{steps:10});
      await page.mouse.up({button:"right"});
      rotations.push([(await state(page)).yaw,now.yaw]);
    }
    let travelled=0;
    for(const [after,yaw] of rotations){
      const delta=(after-yaw+2*Math.PI)%(2*Math.PI);
      assert.ok(delta>1.3&&delta<3);
      travelled+=delta;
    }
    assert.ok(travelled>Math.PI*2);
    assert.notDeepEqual(await canvas.screenshot(),before);
    assert.deepEqual(errors,[]);
    await page.close();

    const phone=await browser.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true});
    await phone.goto(url);
    await phone.waitForFunction(()=>window.getVaultPreviewState?.().frame>=3);
    const cdp=await phone.context().newCDPSession(phone);
    const touchBox=await phone.locator("canvas").boundingBox();
    const x=touchBox.x+40,y=touchBox.y+90;
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+100,y}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    assert.ok((await state(phone)).yaw>.55);
    await phone.reload();
    await phone.waitForFunction(()=>window.getVaultPreviewState?.().frame>=3);
    const movement=await phone.getByRole("button",{name:"Walk forward",exact:true}).boundingBox();
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:movement.x+movement.width/2,y:movement.y+movement.height/2}]});
    await phone.waitForFunction(()=>window.getVaultPreviewState().z>=-.65);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await phone.getByRole("button",{name:"Use reticle",exact:true}).tap();
    assert.equal(await phone.locator("#note").isVisible(),true);
    assert.equal((await state(phone)).error,0);
    await phone.close();
  } finally {
    await browser?.close();
    await new Promise(resolve=>server.close(resolve));
  }
});
