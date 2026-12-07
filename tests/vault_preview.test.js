"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createServer } = require("node:http");
const { join } = require("node:path");
const { chromium } = require(process.env.HOUSE17_PLAYWRIGHT || "playwright-core");

const root = join(__dirname, "..");
const executablePath = process.env.HOUSE17_CHROMIUM;
const state = page => page.evaluate(() => window.getVaultPreviewState());

test("standalone WebGL vault: rendered scene, room motion, orbit, desk, touch", async () => {
  const types={js:"text/javascript",html:"text/html",svg:"image/svg+xml",css:"text/css"};
  const server = createServer((req,res)=>{
    let file=new URL(req.url,"http://localhost").pathname;
    if(file==="/src/preview/")file+="index.html";
    if(!/^[/](?:src[/](?:preview|engine)[/][\w.-]+|js[/]phone-play-tip[.]js|css[/]phone-play-tip[.]css)$/.test(file)){
      res.writeHead(404).end();return;
    }
    try {
      const body=readFileSync(join(root,file));
      res.setHeader("Content-Type",types[file.split(".").at(-1)]||"application/octet-stream");
      res.end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  const url = `http://127.0.0.1:${server.address().port}/src/preview/?qa`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath,
      args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"] });
    const page = await browser.newPage({ viewport:{width:1000,height:720} });
    const errors=[];
    const captureErrors=tab=>{
      tab.on("pageerror",error=>errors.push(error.message));
      tab.on("response",r=>{if(!r.ok()&&r.status()!==304)errors.push(`${r.status()} ${new URL(r.url()).pathname}`);});
    };
    captureErrors(page);
    const iconResponse = page.waitForResponse(r=>r.url().endsWith("/icons.svg"));
    await page.goto(url);
    await page.waitForFunction(()=>window.getVaultPreviewState?.().frame>=3);
    const initial=await state(page), canvas=page.locator("canvas");
    assert.match(initial.webgl,/WebGL 1\.0/);
    assert.ok((await iconResponse).ok());
    assert.deepEqual(await canvas.boundingBox(),{x:0,y:0,width:1000,height:720});
    assert.equal(await page.getByRole("button",{name:"Walk forward"}).isVisible(),false);
    assert.equal(await page.locator("#status").isVisible(),false);
    const help = page.getByRole("dialog",{name:"Vault controls"});
    assert.equal(await help.isVisible(),false);
    await page.getByRole("button",{name:"Controls and options"}).click();
    await help.waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await help.isVisible(),false);
    assert.equal(await page.getByRole("button",{name:"Controls and options"}).evaluate(el=>el===document.activeElement),true);
    await page.getByRole("button",{name:"Full screen",exact:true}).click();
    await page.waitForFunction(()=>document.fullscreenElement===document.documentElement);
    await page.getByRole("button",{name:"Exit full screen",exact:true}).click();
    await page.waitForFunction(()=>!document.fullscreenElement);
    if(process.env.HOUSE17_HUD_SCREENSHOT) {
      await page.getByRole("button",{name:"Controls and options"}).hover();
      await page.mouse.move(200,240);
      await canvas.evaluate(el=>el.blur());
      await page.screenshot({path:process.env.HOUSE17_HUD_SCREENSHOT});
    }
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
    captureErrors(phone);
    await phone.goto(url);
    await phone.waitForFunction(()=>window.getVaultPreviewState?.().frame>=3);
    const rotateTip=phone.locator(".phone-play-tip");
    if(await rotateTip.isVisible())await rotateTip.locator("button").tap();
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
    assert.deepEqual(await phone.locator("canvas").boundingBox(),{x:0,y:0,width:360,height:780});
    const clipped = await phone.locator("#touch button, #rehearsal button").evaluateAll(els=>els.filter(el=>el.getClientRects().length).some(el=>{
      const b=el.getBoundingClientRect();return b.left<0||b.right>innerWidth||b.bottom>innerHeight||b.height<44;
    }));
    assert.equal(clipped,false);
    if(process.env.HOUSE17_HUD_TOUCH_SCREENSHOT) {
      await phone.reload();
      await phone.waitForFunction(()=>getVaultPreviewState()?.frame>=3);
      await phone.screenshot({path:process.env.HOUSE17_HUD_TOUCH_SCREENSHOT});
    }
    await phone.getByRole("button",{name:"Controls and options"}).tap();
    await phone.getByRole("button",{name:"Start at 0 Pardon"}).tap();
    await phone.getByRole("button",{name:"YES",exact:true}).nth(1).tap();
    await phone.waitForFunction(()=>getVaultPreviewState().rehearsal?.doll.frozen);
    assert.equal((await state(phone)).rehearsal.value,0);
    await phone.getByRole("button",{name:"Flashlight (F)",exact:true}).tap();
    assert.equal((await state(phone)).rehearsal.flashlight,false);
    // A real sequence of touchscreen events, never synthetic DOM clicks,
    // injected input state or a keyboard fallback, to finish at 0 Pardon.
    phone.setDefaultTimeout(8000);
    const tap = name => phone.getByRole("button",{name,exact:true}).tap();
    const waitTouchPhase = wanted => phone.waitForFunction(
      wanted=>getVaultPreviewState().rehearsal?.phase===wanted,wanted);
    const pressTouch = async (name,until) => {
      const control=phone.getByRole("button",{name,exact:true});
      const rect=await control.boundingBox();
      assert.ok(rect,"Touch movement control must stay on screen: "+name);
      const point={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point]});
      try {await phone.waitForFunction(until);}
      finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
    };
    const swipeTouch = async pixels => {
      const from={x:pixels>0?56:304,y:220};
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[from]});
      try {
        for(let n=1;n<=8;n++)await cdp.send("Input.dispatchTouchEvent",{
          type:"touchMove",touchPoints:[{x:from.x+pixels*n/8,y:from.y}]});
      } finally {await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
    };
    const faceBackTouch=async()=>{
      for(let attempt=0;attempt<5;attempt++){
        const actual=(await state(phone)).yaw;
        const error=Math.atan2(Math.sin(Math.PI-actual),Math.cos(Math.PI-actual));
        if(Math.abs(error)<.07)return;
        await swipeTouch(Math.max(-220,Math.min(220,error/.007)));
      }
      assert.fail("Touch drags did not face the staff door for closure.");
    };
    await tap("Flashlight (F)");
    await pressTouch("Walk forward",()=>getVaultPreviewState().z>=-1.1);
    await pressTouch("Strafe left",()=>getVaultPreviewState().x<=-2.52);
    await pressTouch("Walk forward",()=>getVaultPreviewState().z>=1.04);
    await tap("Use reticle");
    await waitTouchPhase("escape");
    assert.match(await phone.locator("#trap-caption").innerText(),/Check this door/);
    await tap("Check shadow (Q)");
    assert.match(await phone.locator("#trap-caption").innerText(),/no floor shadow/);
    await tap("Knock for echo (R)");
    assert.match(await phone.locator("#trap-caption").innerText(),/No answering echo/);
    await tap("Use reticle");
    await waitTouchPhase("retry");
    assert.match(await phone.locator("#trap-caption").innerText(),/Deleted Void/);

    await tap("Controls and options");
    await tap("Start at 0 Pardon");
    await phone.getByRole("button",{name:"YES",exact:true}).first().tap();
    await waitTouchPhase("escape");
    assert.equal((await state(phone)).rehearsal.value,0);
    await pressTouch("Strafe right",()=>getVaultPreviewState().x>=2.5);
    await pressTouch("Walk forward",()=>getVaultPreviewState().z>=1.04);
    await tap("Check shadow (Q)");
    assert.match(await phone.locator("#trap-caption").innerText(),/casts a long shadow/);
    await tap("Knock for echo (R)");
    assert.match(await phone.locator("#trap-caption").innerText(),/returns from a solid passage/);
    await tap("Use reticle");
    await waitTouchPhase("retreat");
    await pressTouch("Walk forward",()=>getVaultPreviewState().z>=4.60);
    await faceBackTouch();
    // Chromium sometimes withholds the compatibility click immediately after
    // a thumb look. Exercise that input route without relying on a flaky delay.
    await phone.evaluate(()=>{
      document.querySelector("#use").addEventListener("touchend",event=>event.preventDefault(),{once:true,passive:false});
    });
    await tap("Use reticle");
    assert.equal((await state(phone)).rehearsal.closed,true);
    await pressTouch("Walk backward",()=>getVaultPreviewState().rehearsal.phase==="escaped");
    assert.match(await phone.locator("#trap-caption").innerText(),/Safe in cover/);
    assert.equal((await state(phone)).rehearsal.value,20);
    assert.equal((await state(phone)).error,0);
    if(process.env.HOUSE17_TRAP_TOUCH_SCREENSHOT) await phone.screenshot({path:process.env.HOUSE17_TRAP_TOUCH_SCREENSHOT});
    await phone.close();

    const trap=await browser.newPage({viewport:{width:1000,height:700}});
    await trap.goto(url);
    trap.setDefaultTimeout(8000);
    const phase=name=>trap.waitForFunction(name=>getVaultPreviewState().rehearsal?.phase===name,name);
    const desktopStart=async()=>{
      await trap.getByRole("button",{name:"Controls and options"}).click();
      await trap.getByRole("button",{name:"Start at 0 Pardon"}).click();
      await phase("invitation");
      assert.equal(await trap.getByRole("button",{name:"YES",exact:true}).count(),2);
      await trap.getByRole("button",{name:"YES",exact:true}).first().click();
      await phase("escape");
    };
    const hold=async(key,condition)=>{
      await trap.keyboard.down(key);
      try {await trap.waitForFunction(condition);}finally{await trap.keyboard.up(key);}
    };
    await desktopStart();
    await trap.waitForFunction(()=>getVaultPreviewState().rehearsal?.doll.frozen);
    const pinned=(await state(trap)).rehearsal.art;
    assert.equal(pinned.floor,-.026);assert.ok(pinned.count<=48);
    await trap.waitForFunction(f=>getVaultPreviewState().frame>f+5,(await state(trap)).frame);
    const stillArt=(await state(trap)).rehearsal.art;
    assert.equal(stillArt.frame,pinned.frame);assert.equal(stillArt.distance,pinned.distance);
    await trap.getByRole("button",{name:"Controls and options"}).click();
    const frozenClock=(await state(trap)).rehearsal.remaining;
    // Wait for a few rendered frames, not a fixed real-time delay.
    await trap.waitForFunction(frame=>getVaultPreviewState().frame>frame+6,(await state(trap)).frame);
    assert.equal((await state(trap)).rehearsal.remaining,frozenClock);
    await trap.keyboard.press("Escape");
    await trap.getByRole("dialog",{name:"Vault controls"}).waitFor({state:"hidden"});
    await trap.locator("canvas").focus();
    const initialDoll=(await state(trap)).rehearsal.doll.position;
    await trap.keyboard.press("f");
    await trap.waitForFunction(z=>getVaultPreviewState().rehearsal?.doll.position.z<z-.08,initialDoll.z);
    assert.ok((await state(trap)).rehearsal.art.distance>.052);
    await trap.keyboard.press("f");
    assert.equal((await state(trap)).rehearsal.flashlight,true);
    await trap.waitForFunction(()=>getVaultPreviewState().rehearsal?.doll.frozen);
    const returned=(await state(trap)).rehearsal.doll.position;
    await hold("ArrowRight",()=>getVaultPreviewState().yaw>=.84);
    await trap.waitForFunction(z=>getVaultPreviewState().rehearsal.doll.position.z<z-.12,returned.z);
    await hold("ArrowLeft",()=>getVaultPreviewState().yaw<=.12);
    await trap.waitForFunction(()=>getVaultPreviewState().rehearsal.doll.frozen);
    assert.equal((await state(trap)).rehearsal.value,0);
    if(process.env.HOUSE17_TRAP_EVENT_SCREENSHOT) await trap.screenshot({path:process.env.HOUSE17_TRAP_EVENT_SCREENSHOT});
    await trap.evaluate(()=>advanceVaultRehearsalForTest(90));
    await phase("retry");
    assert.match(await trap.locator("#trap-caption").innerText(),/Time ran out/);
    await desktopStart();
    await hold("w",()=>getVaultPreviewState().z>=-1.10);
    await hold("a",()=>getVaultPreviewState().x<=-2.52);
    await hold("w",()=>getVaultPreviewState().z>=1.04);
    await trap.keyboard.press("e");
    assert.equal((await state(trap)).rehearsal.phase,"escape");
    assert.match(await trap.locator("#trap-caption").innerText(),/Check this door/);
    await trap.keyboard.press("q");
    assert.match(await trap.locator("#trap-caption").innerText(),/no floor shadow/);
    await trap.keyboard.press("r");
    assert.match(await trap.locator("#trap-caption").innerText(),/No answering echo/);
    await trap.keyboard.press("e");
    await phase("retry");
    assert.match(await trap.locator("#trap-caption").innerText(),/Deleted Void/);

    await desktopStart();
    await hold("d",()=>getVaultPreviewState().x>=2.50);
    await hold("w",()=>getVaultPreviewState().z>=1.04);
    await trap.keyboard.press("q");
    assert.match(await trap.locator("#trap-caption").innerText(),/casts a long shadow/);
    await trap.keyboard.press("r");
    assert.match(await trap.locator("#trap-caption").innerText(),/returns from a solid passage/);
    await trap.keyboard.press("e");
    await phase("retreat");
    await hold("w",()=>getVaultPreviewState().z>=4.60);
    await hold("ArrowRight",()=>getVaultPreviewState().yaw>=3.09);
    await trap.keyboard.press("e");
    assert.equal((await state(trap)).rehearsal.closed,true);
    // Bump into the visible leaf from the passage. It must stop the camera
    // at the physical slab (4.06 plus the player's radius), then let go.
    await trap.keyboard.down("w");
    try{
      await trap.waitForFunction(()=>getVaultPreviewState().z<4.28);
      await trap.waitForFunction(n=>getVaultPreviewState().frame>n+20,(await state(trap)).frame);
    }finally{await trap.keyboard.up("w");}
    const contact=await state(trap);
    assert.ok(contact.z>=4.20&&contact.z<4.25,`closed slab contact: ${contact.z}`);
    if(process.env.HOUSE17_DOOR_CONTACT_SCREENSHOT)await trap.screenshot({path:process.env.HOUSE17_DOOR_CONTACT_SCREENSHOT});
    await hold("s",()=>getVaultPreviewState().rehearsal.phase==="escaped");
    await phase("escaped");
    assert.equal((await state(trap)).rehearsal.value,20);
    assert.equal((await state(trap)).error,0);
    if(process.env.HOUSE17_TRAP_SCREENSHOT) await trap.screenshot({path:process.env.HOUSE17_TRAP_SCREENSHOT});
    await trap.close();
    assert.deepEqual(errors,[]);
  } finally {
    await browser?.close();
    await new Promise(resolve=>server.close(resolve));
  }
});
