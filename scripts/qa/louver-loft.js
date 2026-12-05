"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
async function run(browser,width,mobile){
  const page=await browser.newPage({viewport:{width,height:mobile?730:760},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const press=el=>mobile?el.tap():el.click();
  const spot=id=>page.locator('#hotspots [data-hs="lov-'+id+'"]');
  const control=id=>page.locator('[data-louver="'+id+'"]');
  const go=async(dest,room="lov"+dest)=>{
    await press(spot("go-"+dest));
    await page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning(),room);
  };
  async function close(){
    await press(page.getByRole("button",{name:"Close",exact:true}).last());
    await page.waitForFunction(()=>!Popups.count());
  }
  try{
    await page.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
    await press(page.locator("#btn-full-survey"));
    await page.evaluate(()=>{
      Settings.set("reducedMotion",true);Settings.set("quality","low");Settings.set("fog",false);Settings.set("tiredness",false);
      State.setRoom("gallery");Dialogue.clear();Rooms.render();
    });
    assert.equal(await spot("enter").count(),0);
    await page.evaluate(()=>{State.setFlag("portraitSorted");Rooms.render();});
    await press(spot("enter"));
    await page.waitForFunction(()=>State.get().room==="loventry"&&!Rooms.transitioning());
    await go("rack");await press(spot("casing"));await go("entry");
    await go("catwalk");await press(spot("shutter"));await go("entry");
    await go("witness");await press(spot("witness"));
    const note=await page.getByRole("img",{name:/Ring at -?[0-9]+: first pull./}).getAttribute("aria-label");
    const [first,second,dark]=note.match(/-?[0-9]+/g).map(Number);
    await close();await go("bench");
    assert.equal(await spot("go-proof").count(),0);
    await press(spot("bench"));
    await press(control("join"));
    assert.ok(await control("join").isHidden());
    const layout=[];
    for(let face=0;face<2;face++){
      if(face)await press(control("flip"));
      for(let rack=0;rack<3;rack++){
        await press(control("rack-"+rack));
        const hits=[];
        for(let i=0;i<3;i++){
          await press(control("socket-"+i));
          const view=await page.locator("[data-louver-cast] svg").getAttribute("aria-label");
          hits.push(view.match(/-?[0-9]+/g).map(Number));
        }
        for(let a=0;a<3;a++)for(let b=0;b<3;b++){
          if(a!==b&&hits[a].includes(first)&&hits[b].includes(second)&&!hits[a].includes(dark)&&!hits[b].includes(dark))layout.push({face,rack,a,b});
        }
      }
    }
    assert.equal(layout.length,1);
    assert.equal(await page.evaluate(()=>State.flag("louver-loft-v1").attempts),0);
    const win=layout[0];
    async function submit(swapped){
      if((await control("flip").getAttribute("aria-pressed")==="true"?1:0)!==win.face)await press(control("flip"));
      await press(control("rack-"+win.rack));
      for(const i of swapped?[win.b,win.a]:[win.a,win.b]){
        await press(control("socket-"+i));
        await press(control("stamp"));
      }
      await press(control("commit"));
    }
    await submit(true);await submit(true);await submit(true);
    await page.getByRole("status").filter({hasText:"The gutter drum seized"}).waitFor();
    await close();
    await page.reload();
    await press(page.locator("#btn-continue"));
    await page.waitForFunction(()=>State.get().room==="lovbench"&&!Rooms.transitioning());
    assert.equal(await page.evaluate(()=>State.flag("louver-loft-v1").jammed),true);
    await go("recess");await press(spot("reset"));await go("bench");
    await press(spot("bench"));
    assert.ok(await control("join").isHidden());
    await submit(false);
    await page.waitForFunction(()=>!Popups.count());
    await go("proof");await press(spot("proof"));
    assert.equal(await page.evaluate(()=>LouverRoom.done()),true);
    await go("bench");await go("witness");await go("entry");await go("home","gallery");
    assert.ok(await page.evaluate(()=>State.get().chapterMs["Lantern Semaphore"]>0));
    assert.deepEqual(errors,[]);
    console.log("PASS "+width+": two visible impressions, no wrong-attempt cost for inspection, jam survives reload, covered reset preserves both parts, chronology receipt, safe return.");
  }finally{await page.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{await run(b,1280,false);await run(b,360,true);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
