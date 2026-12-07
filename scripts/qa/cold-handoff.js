"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",proof=process.env.HOUSE17_HANDOFF_PROOF;
async function run(browser,mode,seed){
  const touch=mode==="touch",standard=mode==="standard";
  const page=await browser.newPage({viewport:touch?{width:360,height:810}:{width:1280,height:760},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const hs=id=>page.locator(`#scene-holder #hotspots [data-hs="${id}"]`);
  const use=el=>touch?el.tap():el.press("Enter"),hit=id=>use(hs(id));
  const here=r=>page.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const set=()=>page.evaluate(({seed,touch})=>{
    Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",true);
    State.setFlag("entered",true);State.setFlag("green-sill",{braced:true});State.get().counts.code=String(seed).padStart(4,"0");
    State.setFlag("playerFieldNotes","My own note, not the letter.");
    State.setRoom("cotwash");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,touch});
  const snap=async name=>{if(proof&&!touch){await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.035);await page.evaluate(()=>document.activeElement?.blur());await page.screenshot({path:proof+"/"+name+".png"});}};
  const stage=page.locator("#scene-holder > [data-handoff-place]");
  const seam=description=>stage.locator(':scope > #layer-mid > [role="img"]').and(page.getByRole("img",{name:description}));
  try{
    await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
    await use(page.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");await set();
    if(standard){
      a.equal(await hs("warm-enter").count(),0);
      await page.evaluate(()=>Rooms.goto("warmreturn"));
      await here("cotwash");
      a.deepEqual(errors,[]);
      return;
    }
    a.equal(await hs("cot-back").count(),1);
    a.equal(await page.locator("#scene-holder [data-receiving-room='warmreturn']").count(),1);
    await hit("warm-enter");await here("warmreturn");
    a.equal(await seam(/strip at rest/).count(),3);
    await hit("warm-test");a.equal(await seam(/strip stays flat/).count(),2);
    const symbol=(await seam(/strip lashes outward/).getAttribute("aria-label")).split(" ")[0];
    await snap("draught-test");
    await hit("warm-next");await here("warmahandoff");
    await snap("frozen-warmer");
    const collar=page.getByRole("button",{name:new RegExp("Fit the insulating jacket at the "+symbol)});
    const good=page.getByRole("button",{name:/pipe leads into the warming box/});
    const other=page.getByRole("button",{name:/out through the stone vent/});
    a.equal(await stage.locator("[data-warming-box]").getAttribute("data-warming-box"),"frosted");
    await use(good);
    await use(page.getByRole("button",{name:new RegExp("Fit the insulating jacket at the (?!"+symbol+")")}).first());
    await hit("warm-draw");a.match(await page.locator("#room-feedback").textContent(),/split seam/);
    await use(collar);await use(other);await hit("warm-draw");a.match(await page.locator("#room-feedback").textContent(),/outer flue/);
    await hit("warm-back");await here("warmreturn");
    a.equal(await seam(/strip lashes outward/).count(),1);
    await hit("warm-back");await here("cotwash");await hit("cot-back");await here("cotward");
    await hit("cot-wash");await here("cotwash");await hit("warm-enter");await here("warmreturn");await hit("warm-next");await here("warmahandoff");
    await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
    await use(page.locator("#btn-continue"));await here("warmahandoff");
    a.equal(await page.getByRole("button",{name:new RegExp("Remove the insulating jacket at the "+symbol)}).count(),1);
    a.equal(await hs("warm-letter").count(),0);
    await use(good);await hit("warm-draw");
    a.equal(await stage.locator("[data-warming-box]").getAttribute("data-warming-box"),"clear");
    if(!touch)a.equal(await page.evaluate(()=>document.activeElement?.dataset?.hs),"warm-letter");
    await snap("mittens-in-the-warmer");
    for(let i=0;i<2;i++){
      await hit("warm-letter");await page.getByRole("dialog",{name:"NELL’S MITTENS"}).waitFor();
      a.equal(await page.getByText(/Put the fuel against my own name/).count(),1);
      const add=page.getByRole("button",{name:/add passage to notebook/i});
      a.equal(await add.count(),1);
      a.deepEqual(await page.evaluate(()=>State.flag("playerBookPassages")||[]),[]);
      if(i===1){
        await use(add);
        a.equal(await page.getByRole("button",{name:"Passage saved"}).count(),1);
        a.equal(await page.evaluate(()=>State.flag("playerBookPassages").length),1);
        a.equal(await page.evaluate(()=>State.flag("playerFieldNotes")),"My own note, not the letter.");
      }
      await page.keyboard.press("Escape");await page.getByRole("dialog").waitFor({state:"hidden"});
    }
    await hit("warm-back");await here("warmreturn");await hit("warm-back");await here("cotwash");
    a.equal(await hs("cot-back").count(),1);
    a.deepEqual(errors,[]);
    console.log("PASS",mode,seed,"visible/accessible clue, both safe failures, withdrawal, Continue, thaw, reread and return");
  }finally{await page.close();}
}
(async()=>{
  if(proof)fs.mkdirSync(proof,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [mode,seed] of [["keyboard",29],["touch",56],["standard",3]])await run(browser,mode,seed);
    console.log("FOCUSED_PASS");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
