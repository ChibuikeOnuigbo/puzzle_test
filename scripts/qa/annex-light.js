"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const base=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const shots=process.env.HOUSE17_LAMP_SHOTS;
const url=base+"/src/preview/?hunt=1&qa=1";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,
    args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try {
    for (const mobile of [false,true]) {
      const page=await browser.newPage({viewport:mobile?{width:360,height:780}:{width:1080,height:690},
        isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"});
      const errors=[];page.on("pageerror",e=>errors.push(e.message));
      const lamp=page.getByRole("button",{name:"Flashlight (F)"});
      const state=()=>page.evaluate(()=>getVaultPreviewState().light);
      const beat=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await page.goto(url);
      await page.waitForFunction(()=>window.getVaultPreviewState?.().frame>3);
      assert.equal(await lamp.getAttribute("aria-pressed"),"true");
      assert.ok((await state()).motes>0);
      if(shots){mkdirSync(shots,{recursive:true});await page.screenshot({path:`${shots}/${mobile?"phone":"desktop"}-lit.png`});}
      const toggle=()=>mobile?lamp.tap():page.locator("#scene").press("f");
      await toggle();await beat();
      assert.equal(await lamp.getAttribute("aria-pressed"),"false");
      assert.equal((await state()).motes,0);
      if(shots)await page.screenshot({path:`${shots}/${mobile?"phone":"desktop"}-dark.png`});
      await toggle();await beat();
      assert.equal((await state()).on,true);
      assert.equal((await state()).dustTime===0,mobile);
      if(!mobile) {
        await page.locator("#open-help").click();await beat();
        const dt=(await state()).dustTime;
        await beat();
        assert.equal((await state()).dustTime,dt);
        await page.locator("#close-help").click();
        const eye={x:1,y:1.55,z:1.74,yaw:Math.PI/2,pitch:0};
        const shot=async(points)=>{
          await page.evaluate(({eye,points})=>stageAnnexOcclusionForTest({eye,points,hide:true,target:{x:-2,z:1.5},face:0}),{eye,points});
          await beat();
          return page.locator("#scene").screenshot();
        };
        const near={x:2.20,y:1.45,z:1.58,half:.023};
        // The exact same ray continues through the thick side wall, away
        // from the Archive opening. A mote beyond it must write no pixels.
        const far={...near,x:4.10};
        const empty=await shot([]);
        assert.notDeepEqual(await shot([near]),empty);
        assert.equal((await state()).motes,1);
        assert.deepEqual(await shot([far]),empty);
        assert.equal((await state()).motes,1,"Behind-wall sample was staged inside the beam");
        const offAxis={...near,z:3.11};
        assert.deepEqual(await shot([offAxis]),empty);
        assert.equal((await state()).motes,0);
      }
      assert.deepEqual(errors,[]);
      assert.equal(await page.evaluate(()=>getVaultPreviewState().error),0);
      await page.close();
    }
    const variants=[];
    for(const quality of ["low","medium","high"]){
      const page=await browser.newPage({viewport:{width:1080,height:600}});
      await page.goto(url+"&quality="+quality+"&still=1");
      await page.waitForFunction(()=>window.getVaultPreviewState?.().frame>3);
      const state=await page.evaluate(()=>getVaultPreviewState());
      assert.equal(state.light.quality,quality);
      assert.equal(state.light.lampTime,0);
      assert.equal(state.light.dustTime,0);
      assert.equal(state.error,0);
      assert.ok(state.light.motes<=state.light.maxDust);
      assert.equal(state.light.on,true);
      if(quality==="low"){assert.equal(state.light.maxDust,0);assert.equal(state.light.motes,0);}
      else assert.ok(state.light.motes>0);
      variants.push([state.width*state.height,state.light.maxDust]);
      await page.locator("#scene").press("f");
      // Optical state flips in the key handler; motes clear in the next GPU frame.
      await page.waitForFunction(()=>{
        const {on,motes}=getVaultPreviewState().light;
        return on===false&&motes===0;
      });
      assert.equal(await page.evaluate(()=>getVaultPreviewState().light.motes),0);
      await page.close();
    }
    assert.ok(variants[0][0]<variants[1][0]&&variants[1][0]<variants[2][0]);
    assert.deepEqual(variants.map(v=>v[1]),[0,18,48]);
    console.log("Three native resolutions and dust budgets; optical on/off and deliberate reduced-motion override pass.");
    console.log("PASS flashlight keyboard and native 360px touch, on/off, stable reduced motion, pause, and pixel-identical behind-wall/outside-cone motes.");
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
