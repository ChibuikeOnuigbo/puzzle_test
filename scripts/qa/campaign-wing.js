"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const url=(process.env.HOUSE17_QA_URL||"http://localhost:3000")+"/?wingQA=1";

async function trial(browser,mode){
  const touch=mode==="touch"||mode==="search-touch";
  const search=mode.startsWith("search-");
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  page.setDefaultTimeout(18000);
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  if(mode==="no-webgl")await page.addInitScript(()=>{
    if(location.pathname.includes("/src/preview/")){
      const old=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==="webgl"?null:old.call(this,kind,...args);};
    }
  });
  const click=el=>touch?el.tap():el.click();
  const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit=el=>touch?el.tap():el.press("Enter");
  const ready=room=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const go=async(spot,room)=>{await hit(hs(spot));await ready(room);};
  const box=page.locator(".campaign-wing-panel");
  const inner=box.frameLocator("iframe");
  const back=()=>click(box.locator("[data-wing-back]"));
  const won=()=>page.evaluate(()=>CampaignWing.complete());
  const getFrame=()=>page.frames().find(f=>f.url().includes("campaign="));

  try{
    await page.goto(url);
    await click(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(mode=>{
      for(const [k,v] of Object.entries({reducedMotion:true,fog:false,quality:"low",tiredness:false,master:0}))Settings.set(k,v);
      for(const f of ["entered","act2","basementPower","basementUnlocked","annexProof","studyUnlocked","annexVaultOpen"])State.setFlag(f);
      if(mode!=="gated")State.setFlag("signalReturnComplete");
      if(mode==="legacy")delete State.get().flags.campaignWingRequired;
      State.setRoom("projection");Rooms.render();Game.refreshHUD();
    },mode);
    if(["standard","legacy","gated"].includes(mode)){
      assert.equal(await hs("wing-hatch").count(),0);
      await go("basement","basement");
      assert.deepEqual(errors,[]);
      return;
    }
    if(mode==="desktop"&&process.env.HOUSE17_CAMPAIGN_BOOTH_SHOT){
      await page.evaluate(()=>Dialogue.clear());
      await page.screenshot({path:process.env.HOUSE17_CAMPAIGN_BOOTH_SHOT});
    }
    await hit(hs("wing-hatch"));
    await box.waitFor();
    if(mode==="no-webgl"){
      await box.getByText("This browser could not start WebGL",{exact:false}).waitFor();
      await back();await box.waitFor({state:"hidden"});
      await go("basement","basement");
      assert.equal(await won(),false);
      assert.deepEqual(errors,[]);return;
    }
    await inner.locator("#scene").waitFor();
    await page.waitForFunction(()=>CampaignWing.isOpen()&&!CampaignWing.clockPaused());
    if(mode==="escape"){
      await inner.locator("#scene").press("Escape");
      await box.waitFor({state:"hidden"});
      await ready("projection");
      assert.equal(await won(),false);
      await hit(hs("wing-hatch"));await box.waitFor();
      await page.waitForFunction(()=>!CampaignWing.clockPaused());
      await back();await box.waitFor({state:"hidden"});
      await go("basement","basement");
      assert.deepEqual(errors,[]);return;
    }
    const f=getFrame();
    assert.ok(f);
    assert.match(await f.evaluate(()=>getDeletedWingState().webgl),/WebGL/);
    assert.equal(await f.evaluate(()=>getVaultPreviewState().light.quality),"low");
    assert.equal(await f.evaluate(()=>getVaultPreviewState().light.motes),0);
    assert.equal(await f.evaluate(()=>getVaultPreviewState().light.lampTime),0);
    await page.evaluate(()=>{
      const token=new URL(document.querySelector(".campaign-wing-panel iframe").src).searchParams.get("campaign");
      window.postMessage({channel:"house17-wing",token,kind:"folio"},location.origin);
    });
    assert.equal(await won(),false,"the outer page cannot fake a child completion");
    assert.equal(await inner.locator("#hunt-link").isVisible(),false);
    const control=async id=>{
      assert.ok(await f.evaluate(id=>aimDeletedWingForTest(id),id));
      if(touch)await click(inner.locator("#use"));
      else await inner.locator("#scene").press("e");
    };
    const toward=async(axis,target)=>{
      await f.evaluate(()=>aimDeletedWingForTest("forward"));
      const now=await f.evaluate(axis=>getDeletedWingState()[axis],axis);
      if(Math.abs(now-target)<.075)return;
      const key=axis==="x"?(target>now?"d":"a"):(target>now?"w":"s");
      await inner.locator("#scene").focus();
      const predicate=({axis,target,now})=>now<target?getDeletedWingState()[axis]>=target:getDeletedWingState()[axis]<=target;
      if(touch){
        const rect=await inner.locator(`[data-key="${key}"]`).boundingBox();
        assert.ok(rect);
        const c=await page.context().newCDPSession(page);
        await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]});
        try{await f.waitForFunction(predicate,{axis,target,now},{timeout:9600,polling:20});}
        finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
      } else{
        await page.keyboard.down(key);
        try{await f.waitForFunction(predicate,{axis,target,now},{timeout:9600,polling:20});}
        finally{await page.keyboard.up(key);}
      }
    };
    await control("print");
    await toward("x",-.88);await toward("z",0);await toward("x",-5.1);await control("frame");
    await toward("x",-.42);await toward("z",.77);await control("picture");
    for(let i=0;i<3;i++)await click(inner.locator("#hunt-turn"));
    await click(inner.locator("#hunt-fit"));
    await f.waitForFunction(()=>getDeletedWingState().solved&&getDeletedWingState().suspended==="east");
    if(search) {
      // Restore the real watcher first, then walk round the south side.
      await toward("x",-.88);await toward("z",-2.10);await toward("x",1.7);
      const hide=()=>touch?click(inner.locator("#hunt-hide")):inner.locator("#scene").press("h");
      await click(inner.locator("#hunt-return"));
      await f.waitForFunction(()=>!getDeletedWingState().suspended);
      await toward("x",.68);await toward("z",-3.25);await toward("x",-1.76);
      await hide();
      assert.equal((await f.evaluate(()=>getDeletedWingState())).hidden,true);
      await f.waitForFunction(()=>getDeletedWingState().screenSearch!==null);
      if(!touch&&process.env.HOUSE17_SCREEN_SEARCH)await page.screenshot({path:process.env.HOUSE17_SCREEN_SEARCH});
      await f.waitForFunction(()=>getDeletedWingState().tagLoose);
      assert.equal((await f.evaluate(()=>getDeletedWingState())).hidden,true);
      await control("sweep-tag");
      assert.equal(await f.evaluate(()=>getDeletedWingState().searchTag),true);
      assert.equal(await f.evaluate(()=>getDeletedWingState().hidden),true);
      assert.equal(await f.evaluate(()=>getDeletedWingState().caught),0);
      if(touch&&process.env.HOUSE17_SCREEN_TOUCH)await page.screenshot({path:process.env.HOUSE17_SCREEN_TOUCH});
      // Step out behind the rail, but do not cross the aisle to volunteer
      // for a chase; the same bell controls can be used from this recess.
      await hide();
    }else {
      await click(inner.locator('[data-hunt="west"]'));
      await f.waitForFunction(()=>getDeletedWingState().prior==="west"&&!getDeletedWingState().suspended);
    }
    await click(inner.locator('[data-hunt="ring-east"]'));
    await f.waitForFunction(()=>getDeletedWingState().enemy.mode==="checking bell"&&getDeletedWingState().enemy.x>3.2);
    await click(inner.locator('[data-hunt="east"]'));
    await f.waitForFunction(()=>getDeletedWingState().calibrated&&getDeletedWingState().suspended==="east");
    if(search){
      await toward("x",.72);await toward("z",.77);
      assert.equal((await f.evaluate(()=>getDeletedWingState())).caught,0);
    }

    await click(inner.locator("#open-help"));
    await page.waitForFunction(()=>CampaignWing.clockPaused());
    const time=await page.evaluate(()=>{State.logTime();return State.get().playMs;});
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(()=>{State.logTime();return State.get().playMs;}),time);
    await click(inner.locator("#close-help"));
    await page.waitForFunction(()=>!CampaignWing.clockPaused());

    await toward("x",.90);await toward("z",3.10);await toward("x",0);await toward("z",3.80);
    const floorY=await f.evaluate(()=>getDeletedWingState().y);
    assert.equal(floorY,1.54);
    if(!touch&&process.env.HOUSE17_ASH_STEP_ENTRY){
      const canvas=await inner.locator("#scene").boundingBox(),x=canvas.x+canvas.width/2,y=canvas.y+canvas.height*.50;
      await page.mouse.move(x,y);await page.mouse.down({button:"right"});
      await page.mouse.move(x,y+62,{steps:5});await page.mouse.up({button:"right"});
      await page.screenshot({path:process.env.HOUSE17_ASH_STEP_ENTRY});
    }
    await toward("z",4.63);
    await f.waitForFunction(y=>getDeletedWingState().y>=y+.24,floorY);
    assert.equal(await inner.locator("#hunt-tools").isVisible(),false,"the exchange controls do not crowd the stair");
    await toward("z",5.50);
    await f.waitForFunction(y=>getDeletedWingState().y>=y+.63,floorY);
    assert.equal(await won(),false,"reaching the landing does not collect the physical foil");
    await toward("z",3.80);
    await f.waitForFunction(y=>getDeletedWingState().y===y,floorY);
    assert.equal(await inner.locator("#hunt-tools").isVisible(),true,"controls return in the hub");
    await toward("z",4.62);
    await f.waitForFunction(y=>getDeletedWingState().y>=y+.24,floorY);
    assert.equal(await won(),false,"the player must take the foil, not just walk through the safe arch");
    if(!touch&&process.env.HOUSE17_CAMPAIGN_WING_SHOT)await page.screenshot({path:process.env.HOUSE17_CAMPAIGN_WING_SHOT});
    await control("folio");
    await box.waitFor({state:"hidden"});await ready("study");
    assert.equal(await won(),true);
    assert.equal(await page.evaluate(()=>CampaignWing.witnessTag()),search);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Ash Annex"]>0));
    await click(page.locator("#btn-notes"));
    const journal=page.getByRole("dialog",{name:"MISSION NOTES"});
    await journal.getByRole("heading",{name:"Ash Annex pressure foil"}).waitFor();
    assert.match(await journal.innerText(),/training copy erased that route/);
    assert.equal((await journal.innerText()).includes("marked from the inside"),search);
    await page.keyboard.press("Escape");
    await page.reload();await click(page.locator("#btn-continue"));await ready("study");
    assert.equal(await won(),true);
    assert.equal(await page.evaluate(()=>CampaignWing.witnessTag()),search);
    await go("wing-return","projection");
    await go("wing-hatch","study");
    assert.equal(await box.count(),0,"after proof the shortcut is immediate");
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",
    args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try{
    const modes=process.env.HOUSE17_CAMPAIGN_CASES?.split(",")||["standard","legacy","gated","no-webgl","escape","desktop","touch","search-keyboard","search-touch"];
    for(const mode of modes){await trial(browser,mode);console.log("PASS",mode);}
    console.log("Ash Annex: actual campaign entry, WebGL fallback, safe early exit, real 3D desktop and native 360px touch hunt, pressure-foil capture, paused chapter timing, reload and direct two-way shortcut passed.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
