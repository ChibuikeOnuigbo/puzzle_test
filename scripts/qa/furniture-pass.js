"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
async function run(browser,width,mobile){
  const page=await browser.newPage({viewport:{width,height:mobile?710:720},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const press=loc=>mobile?loc.tap():loc.click();
  const spot=id=>page.locator('#hotspots [data-hs="'+id+'"]');
  const scene=async id=>{
    await page.evaluate(r=>{Dialogue.clear();State.setRoom(r);Rooms.render();},id);
    await page.waitForFunction(r=>State.get().room===r&&document.querySelector("#scene-holder svg"),id);
  };
  const geometry=id=>page.locator("#scene-holder #"+id).evaluate(n=>{const b=n.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};});
  try {
    await page.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
    await press(page.locator("#btn-full-survey"));
    await page.evaluate(()=>{
      Settings.set("reducedMotion",true);Settings.set("quality","high");Settings.set("fog",false);
      Object.assign(State.get().counts,{bread:2,apples:4});
    });
    await scene("kitchen");
    assert.equal(await page.locator("#v_chair1").getAttribute("data-seat-style"),"windsor");
    assert.equal(await page.locator("#v_chair2").getAttribute("data-seat-style"),"rush");
    assert.equal(await page.locator("#v_bowl circle").count(),4);
    assert.equal(await page.locator("#v_bread > path").count(),4);
    assert.equal(await page.locator("#v_chair3").count(),0);
    const chair=await geometry("v_chair1");
    const hit=await spot("chair1").boundingBox();
    assert.ok(hit&&chair.x<hit.x+hit.width&&hit.x<chair.x+chair.w);
    assert.ok(await page.locator("#v_table").evaluate((n)=>n.compareDocumentPosition(document.querySelector("#v_bowl"))&Node.DOCUMENT_POSITION_FOLLOWING));
    await press(spot("chair1"));
    await page.evaluate(()=>{State.setFlag("act2");State.setFlag("falseKitchen");Dialogue.clear();Rooms.render();});
    const moved=await geometry("v_chair1");
    assert.ok(moved.x>chair.x+width*.025);
    assert.equal(await page.locator("#v_chair3").getAttribute("data-seat-style"),"windsor");
    await page.evaluate(()=>{State.setFlag("falseKitchen",false);Settings.set("quality","low");Rooms.render();});
    assert.equal(await page.locator("#v_chair1").getAttribute("data-seat-style"),"windsor");
    assert.deepEqual(await geometry("v_chair1"),moved);
    assert.equal(await page.locator("#v_bowl circle").count(),4);
    await scene("diningroom");
    const original=await geometry("v_smallchair");
    assert.equal(await page.locator("#v_smallchair").getAttribute("data-seat-style"),"servant");
    assert.equal(await page.locator("#v_dining-seat-0").getAttribute("data-seat-style"),"carved");
    assert.equal(await page.locator("#v_tin-stand").count(),1);
    await page.evaluate(()=>{State.setFlag("smallChairMoved");Rooms.render();});
    const shifted=await geometry("v_smallchair");
    assert.ok(shifted.x<original.x-width*.11);
    await scene("study");
    assert.equal(await page.locator("#v_desk").getAttribute("data-furniture"),"desk");
    assert.equal(await page.locator("#v_notebook").count(),1);
    assert.equal(await page.locator("#v_shelf [data-furniture=bookcase]").count(),1);
    await scene("conservatory");
    assert.equal(await page.locator("#v_bench").getAttribute("data-seat-style"),"cast-iron-rollback");
    assert.equal(await page.locator("#v_gramophone [data-furniture-top]").count(),1);
    await scene("attic");
    assert.equal(await page.locator("#v_fifthchair").getAttribute("data-seat-style"),"windsor");
    assert.equal(await page.locator("#v_trunk [data-chest-style=travelling]").count(),1);
    await page.evaluate(()=>{State.setFlag("atticTruth");Dialogue.clear();Rooms.render();});
    assert.equal(await page.locator("#v_trunk [data-chest-style=travelling]").count(),1);
    assert.equal(await page.locator("#v_trunk rect[transform]").count(),2);
    await scene("childroom");
    assert.equal(await page.locator("#v_musicbox[data-furniture=dresser]").count(),1);
    assert.equal(await page.locator("#v_cbooks [data-furniture=shelf]").count(),1);
    assert.equal(await page.locator("#v_bed").count(),1);
    await scene("frontbedroom");
    assert.equal(await page.locator("#v_bedside-front[data-furniture=sideboard]").count(),1);
    assert.equal(await page.locator("#v_bed").count(),1);
    await scene("westbedroom");
    assert.equal(await page.locator("#v_west-linen-chest[data-chest-style=linen]").count(),1);
    assert.equal(await page.locator("#v_surveyfolio").count(),1);
    await scene("landing");
    assert.equal(await page.locator("#v_closet").getAttribute("data-prop-state"),"closed");
    assert.equal(await page.locator("#v_closet [data-door-leaf] [data-door-mounted=handle]").count(),2);
    await press(spot("closet"));
    await page.waitForFunction(()=>document.querySelector("#v_closet")?.dataset.propState==="open");
    assert.equal(await page.locator("#v_closet [data-door-leaf] [data-door-mounted=handle]").count(),2);
    await page.evaluate(()=>State.setFlag("sluice-escaped"));
    for(const [room,table,prop] of [
      ["hdpress","#v_docket-treadle-press","#v-hd-work"],
      ["mobench","#v_margin-routing-top","#v-mo-fixture"],
      ["pmatelier","#v_printmaker-press-table","[data-furniture-top]"],
      ["stockwash","#v_wash-copper-stand","#v_stock-carrier"],
      ["officegallery","#v_office-visor-stand","#v_gallery-visor"],
    ]){
      await scene(room);
      const rendered=page.locator(table+"[data-table-style=workshop] > [data-furniture-top]");
      assert.equal(await rendered.count(),1,room);
      assert.equal(await page.locator(prop).count(),1,room+" clue prop");
    }
    assert.deepEqual(errors,[]);
    console.log("PASS furniture at "+width+": distinct silhouettes, unchanged clue counts and layering, moving chairs, attic copy, desk and garden bench.");
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{await run(browser,1280,false);await run(browser,360,true);await run(browser,320,true);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
