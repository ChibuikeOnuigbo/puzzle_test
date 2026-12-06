"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const url=(process.env.HOUSE17_QA_URL||"http://localhost:3000")+"/src/preview/?hunt=1&qa=1";

async function play(browser,mobile=false){
  const page=await browser.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},reducedMotion:"reduce",hasTouch:mobile,isMobile:mobile});
  page.setDefaultTimeout(14000);
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  const state=()=>page.evaluate(()=>getDeletedWingState());
  const action=el=>mobile?el.tap():el.click();
  const controlled=async(id)=>{
    const ok=await page.evaluate(id=>aimDeletedWingForTest(id),id);
    assert.ok(ok,"Can aim at "+id);
    if(mobile)await action(page.locator("#use"));
    else await page.locator("#scene").press("e");
  };
  const hold=async(key,work)=>{
    if(mobile){
      const point=await page.locator(`[data-key="${key}"]`).boundingBox();
      const c=await page.context().newCDPSession(page);
      await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:point.x+point.width/2,y:point.y+point.height/2}]});
      try{await work();}
      finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
    }else{
      await page.keyboard.down(key);try{await work();}finally{await page.keyboard.up(key);}
    }
  };
  const toward=async(axis,target)=>{
    await page.evaluate(()=>aimDeletedWingForTest("forward"));
    const now=(await state())[axis];
    if(Math.abs(now-target)<.095)return;
    const key=axis==="x"?(target>now?"d":"a"):(target>now?"w":"s");
    await page.locator("#scene").focus();
    await hold(key,()=>page.waitForFunction(({axis,target,now})=>now<target?getDeletedWingState()[axis]>=target:getDeletedWingState()[axis]<=target,{axis,target,now},{timeout:5500,polling:20}));
  };
  const hide=()=>mobile?action(page.locator("#hunt-hide")):page.locator("#scene").press("h");
  const tool=id=>action(page.locator(`[data-hunt="${id}"]`));
  try{
    await page.goto(url);
    await page.waitForFunction(()=>getDeletedWingState().frame>2);
    assert.match((await state()).webgl,/WebGL/);
    await controlled("print");assert.deepEqual((await state()).parts,["print"]);
    await page.evaluate(()=>aimDeletedWingForTest("forward"));
    await page.locator("#scene").focus();
    await hold("w",async()=>{
      await page.waitForFunction(()=>getDeletedWingState().z> -1.95);
      const stopped=await state();await page.waitForTimeout(530);
      assert.ok((await state()).z< -1.87,"walking into the drawn print stand stops");
      assert.ok(Math.abs((await state()).z-stopped.z)<.08);
    });
    await toward("z",-3.17);
    await toward("x",-1.7);
    await hide();assert.equal((await state()).hidden,true);
    const before=await state();await page.waitForTimeout(780);
    assert.equal((await state()).x,before.x);
    await hide();assert.equal((await state()).hidden,false);
    // The lower rail and slats are solid. Do not walk through the cover.
    assert.equal(await page.evaluate(()=>DeletedWing.screenBlocks(-1.84,-2.40)),true);
    await page.evaluate(()=>aimDeletedWingForTest("forward"));
    await page.locator("#scene").focus();
    await hold("w",async()=>{
      await page.waitForFunction(()=>getDeletedWingState().z>-2.70);
      await page.waitForTimeout(330);
      assert.ok((await state()).z< -2.36,"held movement stops at the screen and cannot pass through");
    });
    if(mobile&&process.env.HOUSE17_HUNT_SCREEN)await page.screenshot({path:process.env.HOUSE17_HUNT_SCREEN});
    await toward("z",-3.17);
    await toward("x",-.91);
    await toward("z",0);
    await toward("x",-5.11);
    await controlled("frame");assert.ok((await state()).parts.includes("frame"));
    await toward("x",-.5);await toward("z",.78);
    await controlled("picture");
    const pane=page.locator("#hunt-puzzle");
    assert.equal(await pane.isVisible(),true);
    await action(page.locator("#hunt-fit"));
    assert.match(await page.locator("#hunt-puzzle-feedback").innerText(),/does not line up/);
    if(mobile&&process.env.HOUSE17_HUNT_PUZZLE)await page.screenshot({path:process.env.HOUSE17_HUNT_PUZZLE});
    for(let i=0;i<3;i++)await action(page.locator("#hunt-turn"));
    await action(page.locator("#hunt-fit"));
    assert.equal((await state()).solved,true);
    assert.equal(await pane.isVisible(),false);
    await page.waitForFunction(()=>getDeletedWingState().suspended==="east");
    if(!mobile&&process.env.HOUSE17_HUNT_SHOT)await page.screenshot({path:process.env.HOUSE17_HUNT_SHOT});
    await tool("west"); // Atomic swap restores the Archive and its original occupant.
    await page.waitForFunction(()=>getDeletedWingState().prior==="west"&&getDeletedWingState().suspended==="");
    await tool("ring-east");
    await page.waitForFunction(()=>getDeletedWingState().enemy.mode==="checking bell"&&getDeletedWingState().enemy.x>3.20);
    await tool("east");
    await page.waitForFunction(()=>getDeletedWingState().calibrated&&getDeletedWingState().suspended==="east");
    const timer=(await state()).remaining;
    await action(page.locator("#open-help"));
    await page.waitForTimeout(460);
    assert.ok(Math.abs((await state()).remaining-timer)<.3);
    await action(page.locator("#close-help"));
    await toward("x",.90);await toward("z",3.10);await toward("x",0);
    await toward("z",4.55);
    await page.waitForFunction(()=>getDeletedWingState().won);
    assert.equal((await state()).won,true);
    assert.equal((await state()).caught,0);
    assert.equal((await state()).error,0);
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}

async function manualAndSearch(browser){
  const page=await browser.newPage({viewport:{width:1024,height:640}});
  const walk=async(key,condition)=>{
    await page.locator("#scene").focus();await page.keyboard.down(key);
    try{await page.waitForFunction(condition,null,{timeout:7000});}
    finally{await page.keyboard.up(key);}
  };
  try{
    await page.goto(url);
    await page.waitForFunction(()=>getDeletedWingState().suspended==="east",null,{timeout:16000});
    await walk("d",()=>getDeletedWingState().x>1.05);
    await page.locator("#scene").press("r");
    await page.waitForFunction(()=>!getDeletedWingState().prior&&!getDeletedWingState().suspended);
    await walk("a",()=>getDeletedWingState().x<-1.53);
    await page.locator("#scene").press("h");
    await page.waitForFunction(()=>getDeletedWingState().hidden);
    const prior=await page.evaluate(()=>getDeletedWingState().enemy);
    await page.waitForFunction(()=>getDeletedWingState().enemy.x<2.8,null,{timeout:11000});
    const safe=await page.evaluate(()=>getDeletedWingState());
    assert.equal(safe.hidden,true);
    assert.equal(safe.caught,0);
    assert.ok(Math.abs(safe.enemy.x-prior.x)>.55);
    assert.notEqual(safe.enemy.mode,"pursuing");
  }finally{await page.close();}
}

async function automatic(browser){
  const page=await browser.newPage({viewport:{width:1024,height:640}});
  try{
    await page.goto(url);
    await page.waitForFunction(()=>getDeletedWingState().suspended==="east",null,{timeout:20000});
    await page.waitForFunction(()=>!getDeletedWingState().prior,null,{timeout:45000});
    assert.equal(await page.evaluate(()=>getDeletedWingState().suspended),"");
    assert.match(await page.locator("#trap-caption").innerText(),/creature inside it/);
  }finally{await page.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",
    args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try{
    await play(browser,false);await play(browser,true);await manualAndSearch(browser);await automatic(browser);
    console.log("Deleted Wing: WebGL frames, real desktop movement and native 360px touch, hiding, wrong picture fit, release and re-trap, Help paused time, manual and automatic restoration, active search through rooms and safe stair passed.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
