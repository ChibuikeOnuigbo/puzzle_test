"use strict";
const assert=require("node:assert/strict"), {chromium}=require("playwright-core");
async function check(browser,mode){
  const touch=mode==="touch",legacy=mode==="legacy";
  const page=await browser.newPage({viewport:{width:touch?360:1280,height:touch?780:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  const use=el=>touch?el.tap():mode==="keyboard"?el.press("Enter"):el.click();
  const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const ready=id=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const close=async()=>{await page.keyboard.press("Escape");await page.getByRole("dialog").waitFor({state:"hidden"});};
  const work=page.locator('[data-workbench="archive"]');
  const button=id=>work.locator(`[data-route-tag="${id}"]`);
  const approve=work.locator("[data-approve-route]");
  try {
    await page.goto(process.env.HOUSE17_QA_URL);
    await page.locator("#loader").waitFor({state:"hidden"});
    await use(page.locator("#btn-full-survey"));await ready("porch");
    await page.evaluate(legacy=>{
      if(legacy)delete State.get().flags.archiveReturnMap;
      Settings.set("master",0);Settings.set("quality","low");Settings.set("reducedMotion",true);
      State.setFlags({entered:true,roomDeleted_child:true,"survey-case-archive-0":true,"survey-case-archive-1":true,
        "survey-source-childroom-cdrawings":true,"survey-source-diningroom-shelves":true});
      State.setRoom("servicepassage");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },legacy);
    await use(hs("board"));
    const original=page.locator("[data-archive-map-clue]");
    const shapes=legacy?[]:await original.locator("g>path").evaluateAll(nodes=>nodes.map(p=>p.getAttribute("d")));
    assert.equal(await original.count(),legacy?0:1);
    assert.equal(shapes.length,legacy?0:3);
    assert.match(await page.getByRole("dialog").textContent(),/place goes before the name/i);
    await close();
    await use(hs("dining"));await ready("diningroom");
    await use(hs("intakeledger"));await work.waitFor();
    if(legacy){
      assert.equal(await work.locator("[data-archive-map]").count(),0);
      for(const i of [0,1,2])await use(button(i));
    }else{
      assert.equal(await work.locator("[data-archive-map]").count(),1);
      assert.ok(await approve.isDisabled());
      const cards=await work.locator("[data-route-tag]").evaluateAll(nodes=>nodes.map(el=>({id:+el.dataset.routeTag,shape:el.querySelector("path").getAttribute("d")})));
      const order=shapes.map(shape=>cards.find(c=>c.shape===shape)?.id);
      assert.deepEqual(order,[0,1,2]);
      for(const i of [order[0],order[2],order[1]])await use(button(i));
      await use(approve);
      assert.match(await work.getByRole("status").textContent(),/don’t follow/);
      for(let i=0;i<2;i++)await use(work.locator("[data-reset-route]"));
      for(const i of order.slice(1))await use(button(i));
      if(touch){
        assert.ok(await boardWidth(work));
        if(process.env.HOUSE17_STAIR_MAP_SHOT)await page.screenshot({path:process.env.HOUSE17_STAIR_MAP_SHOT});
      }
    }
    await use(approve);
    await use(work.locator("[data-work-next]"));
    assert.ok(await page.evaluate(()=>State.flag("survey-case-archive-2")));
    await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
    await use(page.locator("#btn-continue"));await ready("diningroom");
    await use(hs("intakeledger"));
    assert.match(await work.textContent(),/Filed in The Room That Goes Missing/);
    assert.deepEqual(errors,[]);
    console.log("PASS archive stair",mode,"original board, correct ordering, saved return");
  }finally{await page.close();}
}
const boardWidth=work=>work.evaluate(node=>node.scrollWidth<=node.clientWidth && [...node.querySelectorAll("[data-route-tag]")].every(e=>e.getBoundingClientRect().width>=44&&e.getBoundingClientRect().height>=44));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const mode of ["mouse","keyboard","touch","legacy"])await check(browser,mode);}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
