"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const URL=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const state=()=>State.flag("repair-joinery-v1");
async function run(browser,width,height,mobile,fullRecovery,capture){
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const press=el=>mobile?el.tap():el.click();
  const spot=id=>page.locator('#hotspots [data-hs="rep-'+id+'"]');
  const control=id=>page.locator('[data-repair="'+id+'"]');
  const close=async()=>{
    await press(page.getByRole("button",{name:"Close",exact:true}).last());
    await page.waitForFunction(()=>!Popups.count());
  };
  const wait=r=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning(),r);
  const go=async r=>{await press(spot("go-"+r));await wait(r);};
  const layout=()=>page.locator('[data-repair-plate="fit"]').getAttribute("aria-label");
  const snap=async label=>{
    if(!capture||!process.env.HOUSE17_REPAIR_CAPTURE)return;
    await page.waitForFunction(()=>!document.getElementById("fader").classList.contains("on")&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.1);
    await page.screenshot({path:process.env.HOUSE17_REPAIR_CAPTURE+"/"+label+".png"});
  };
  try{
    await page.goto(URL);
    if(fullRecovery){
      await press(page.locator("#btn-new"));
      assert.equal(await page.evaluate(()=>{
        State.setFlag("louver-loft-v1",{filed:true});State.setRoom("lovrecess");Rooms.render();
        return !!document.querySelector('[data-hs="rep-enter"]');
      }),false,"Standard hides the new slice even if transported to the counterweight");
      await page.reload();
    }
    await press(page.locator("#btn-full-survey"));
    if(fullRecovery)await press(page.getByRole("button",{name:"New game",exact:true}));
    await page.evaluate(()=>{
      Settings.set("reducedMotion",true);Settings.set("quality","medium");
      Settings.set("fog",false);Settings.set("tiredness",false);
      State.setRoom("lovrecess");Rooms.render();Dialogue.clear();
    });
    assert.equal(await spot("enter").count(),0);
    await page.evaluate(()=>{State.setFlag("portraitSorted");State.setFlag("louver-loft-v1",{filed:true});Rooms.render();});
    assert.equal(await spot("return").count(),0);
    await press(spot("enter"));await wait("repairbench");
    await snap("01-repair-room");
    await press(spot("bench"));
    await press(control("fit"));
    assert.match(await page.getByRole("status").last().textContent(),/on the rack/);
    await close();
    await go("repairrack");
    for(const id of ["left","right","jaw"])await press(spot(id));
    await go("repairbench");await go("repairwall");
    await press(spot("imprint"));
    const outer=(await page.locator('[data-repair-plate="imprint"]').getAttribute("aria-label")).match(/\d+/g).map(Number);
    await close();
    await press(spot("lip"));
    const inner=(await page.locator('[data-repair-plate="lip"]').getAttribute("aria-label")).match(/\d+/g).map(Number);
    await close();await go("repairbench");
    await press(spot("bench"));await press(control("fit"));
    if(fullRecovery){
      for(let n=1;n<=3;n++){
        await press(control("press"));
        await page.waitForFunction(()=>!Popups.count());
        assert.equal(await page.evaluate(state).then(s=>s.strikes),n);
        if(n<3)await press(spot("bench"));
      }
      assert.equal(await page.locator("[data-repair-shadow]").getAttribute("data-repair-shadow"),"3");
      await snap("02-wired-glass");
      await page.reload();await press(page.locator("#btn-continue"));await wait("repairbench");
      await press(spot("bench"));
      assert.equal(await control("press").isDisabled(),true);await close();
      await go("repairscreen");await snap("03-apron");
      await press(spot("cover"));
      assert.equal(await page.evaluate(state).then(s=>s.strikes),0);
      await go("repairbench");await press(spot("bench"));
    }
    for(let i=0;i<5;i++)await press(control("a"));
    assert.equal(await page.evaluate(state).then(s=>s.a),1);
    await press(control("pad"));
    await press(control("a"));
    assert.equal(await page.locator(".repair-cheek").first().evaluate(el=>el.style.transform),"rotate(180deg)");
    await press(page.locator(".repair-comparison summary"));
    await snap("04-fit");
    const matchAt=async (action,i,left,right)=>{
      for(let n=0;n<4;n++){
        const now=(await layout()).match(/\d+/g).map(Number);
        if(now[i]===left&&now[i+1]===right)return;
        if(!mobile&&n===0)await control(action).press("Enter");
        else await press(control(action));
      }
      assert.fail("no shared cut position on "+action);
    };
    await matchAt("a",0,outer[0],inner[0]);await matchAt("b",2,inner[1],outer[1]);
    assert.equal(await page.evaluate(state).then(s=>s.strikes),0);
    // Compare the actual rotated SVG port centers to their physical trace marks.
    const drift=await page.evaluate(()=>{
      const fit=document.querySelector('[data-repair-plate="fit"]'),other=document.querySelector('[data-repair-plate="compare"]');
      const normalized=el=>{const r=el.getBoundingClientRect(),svg=el.ownerSVGElement.getBoundingClientRect();return [(r.x+r.width/2-svg.x)/svg.width,(r.y+r.height/2-svg.y)/svg.height];};
      const fitPorts=[...fit.querySelectorAll(".repair-cheek > circle[r='3.3']")].map(normalized);
      return [...other.querySelectorAll(".repair-cut")].map(el=>{
        const [x,y]=normalized(el);return Math.min(...fitPorts.map(([a,b])=>Math.hypot(x-a,y-b)));
      });
    });
    assert.ok(drift.every(v=>v<.01), "drawn cuts must meet the observed stops: "+drift);
    await snap("05-aligned");
    if(fullRecovery){
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.evaluate(()=>Settings.set("reducedMotion",false));
    }
    await press(control("press"));await page.waitForFunction(()=>!Popups.count());
    if(fullRecovery){
      const leaf=page.locator("#scene-holder .repair-sliding-panel");
      assert.equal(await leaf.evaluate(el=>getComputedStyle(el).animationName),"repair-slide-away");
      await page.waitForFunction(()=>document.querySelector(".repair-sliding-panel")?.getAnimations().every(a=>a.playState==="finished"));
      assert.equal(await leaf.evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m42),-298);
      await page.evaluate(()=>Settings.set("reducedMotion",true));
    }
    await go("repairletter");await snap("06-letter");
    await press(spot("file"));
    assert.equal(await page.evaluate(state).then(s=>s.filed),true);
    await go("lovrecess");
    await press(spot("return"));await wait("repairletter");
    assert.equal(await spot("file").count(),0);
    await go("repairbench");await go("lovrecess");
    assert.deepEqual(errors,[]);
    console.log("PASS "+width+"x"+height+": evidence, physical fit, pressure, safe return and saved letter"+(fullRecovery?", with reload during the third strike":"")+".");
  }finally{await page.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    await run(b,1280,720,false,true,true);
    await run(b,320,568,true,false,false);
    await run(b,568,320,true,false,false);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
