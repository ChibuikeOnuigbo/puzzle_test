"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";

async function fixture(browser,mobile=false){
  const page=await browser.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
  const errors=[];page.on("pageerror",err=>errors.push(err.message));
  await page.addInitScript(()=>{window.__QA__=true;});
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(()=>{
    for(const [k,v] of Object.entries({quality:"low",fog:false,reducedMotion:false,tiredness:false,labelsOn:true}))Settings.set(k,v);
    for(const id of ["entered","act2","studyUnlocked","basementPower","basementUnlocked","annexProof","signalReturnComplete","service-wing-filed","cage-filed"])State.setFlag(id);
    State.addItem("lens");
    FX.labelsOn(true);
  });
  const setRoom=room=>page.evaluate(room=>{State.setRoom(room);Rooms.render();Dialogue.clear();FX.labelsOn(true);},room);
  const use=id=>mobile?page.locator(`#scene-holder [data-hs="${id}"]`).tap():page.locator(`#scene-holder [data-hs="${id}"]`).press("Enter");
  const sample=(zone,at)=>page.evaluate(({zone,at})=>{
    const svg=document.querySelector("#scene-holder svg");svg.pauseAnimations();svg.setCurrentTime(at);
    const z=svg.querySelector(zone);
    const label=z.querySelector('[data-door-mounted="label"]');
    const leaf=label.closest("[data-door-leaf]");
    const leafRect=leaf.querySelector("rect");
    const plate=label.querySelector("rect")||label.querySelector("text");
    const shape=leafRect.getBoundingClientRect(), sign=plate.getBoundingClientRect();
    return {pos:getComputedStyle(label).visibility,x:sign.x,y:sign.y,width:sign.width,
      leaf:shape.toJSON(),sign:sign.toJSON(),anchor:!!label.closest("[data-door-leaf]"),animations:leaf.querySelectorAll("animateTransform").length};
  },{zone,at});
  const contained=record=>{
    assert.ok(record.anchor);
    assert.ok(record.sign.left>=record.leaf.left-1&&record.sign.right<=record.leaf.right+1,JSON.stringify(record));
    assert.ok(record.sign.top>=record.leaf.top-1&&record.sign.bottom<=record.leaf.bottom+1,JSON.stringify(record));
  };
  return {page,errors,setRoom,use,sample,contained};
}

async function desktop(browser){
  const {page,errors,setRoom,use,sample,contained}=await fixture(browser);
  try{
    const audit=await page.evaluate(()=>{
      const invalid=[];
      let count=0;
      for(const room of Object.keys(ROOM_CONFIG)){
        State.setRoom(room);Rooms.render();
        const svg=document.querySelector("#scene-holder svg");
        for(const mark of svg.querySelectorAll("[data-door-mounted]")){
          // The other room seen through a jamb retains its own scenery.
          if(mark.closest("[data-doorway-projection]"))continue;
          count++;
          const leaf=mark.closest("[data-door-leaf]");
          if(!leaf||!svg.contains(leaf))invalid.push(room+":"+mark.getAttribute("data-door-mounted"));
        }
        for(const text of svg.querySelectorAll("[data-door-width] text, #v_closet text, #v_wing-hatch text")){
          if(!text.closest("[data-door-leaf],[data-doorway-projection],[data-door-fixed-mark]"))invalid.push(room+": unmounted text "+text.textContent);
        }
      }
      State.setRoom("chalkyard");Rooms.render();
      const fixed=document.querySelector("#v_chalk-home [data-door-fixed-mark]");
      if(!fixed||fixed.closest("[data-door-leaf]"))invalid.push("chalkyard: fixed stair sign must stay with the stairs");
      return {count,invalid,rooms:Object.keys(ROOM_CONFIG).length};
    });
    assert.deepEqual(audit.invalid,[]);
    assert.ok(audit.count>=28&&audit.rooms>=22,JSON.stringify(audit));

    await setRoom("projection");
    const before=await sample("#v_vault",0);contained(before);
    if(process.env.HOUSE17_DOORS_CLOSED)await page.locator("#v_vault").screenshot({path:process.env.HOUSE17_DOORS_CLOSED});
    await page.evaluate(()=>{State.setFlag("annexFrameSlots",[2,3,1]);Rooms.render();});
    await use("selector-run");
    assert.equal(await page.evaluate(()=>State.flag("annexVaultOpen")),true);
    const start=await sample("#v_vault",0),mid=await sample("#v_vault",.17),end=await sample("#v_vault",.44);
    for(const x of [start,mid,end])contained(x);
    assert.equal(end.animations,2);
    assert.ok(start.width>mid.width&&mid.width>end.width,"the plaque foreshortens with the visible door");
    assert.ok(end.x<before.x&&end.y>before.y,"the open plaque moves toward the hinge and follows perspective");
    if(process.env.HOUSE17_DOORS_OPEN)await page.locator("#v_vault").screenshot({path:process.env.HOUSE17_DOORS_OPEN});
    await page.reload();await page.locator("#btn-continue").click();
    const resumed=await sample("#v_vault",0);
    assert.ok(Math.abs(end.x-resumed.x)<2);contained(resumed);

    await setRoom("landing");
    const closetClosed=await sample("#v_closet",0);contained(closetClosed);
    await use("closet");
    const swing=await sample("#v_closet",.16),reverse=await sample("#v_closet",.41);
    assert.equal(swing.pos,"visible");
    assert.ok(swing.width<closetClosed.width);
    assert.equal(reverse.pos,"hidden","the front label must not print backwards on the rear");
    await use("closet");
    const closing=await sample("#v_closet",.18);
    assert.equal(closing.pos,"hidden");
    const closed=await sample("#v_closet",.42);contained(closed);assert.equal(closed.pos,"visible");

    await setRoom("kitchen");
    assert.ok(await page.locator("#v_list").evaluate(el=>!!el.closest("#v_fridge [data-door-leaf]")));
    await use("fridge");
    assert.equal(await page.locator("#v_milk").count(),1);
    const freezer=page.locator("#v_list");
    assert.ok(await freezer.evaluate(el=>!!el.closest("#v_fridge [data-door-leaf]")&&!el.closest("[data-door-face]")));
    await setRoom("porch");
    for(const id of ["v_note","v_numplate"])assert.ok(await page.locator("#"+id).evaluate(el=>!!el.closest("#v_door [data-door-leaf]")));
    assert.match(await page.locator("#v_numplate").textContent(),/17/);
    assert.equal(await page.locator('[data-hs="plate"]').getAttribute("data-target"),"v_numplate");
    const frame=await page.evaluate(()=>Rooms.cameraFrame("porch","second-delivery").querySelector('[id$="-v_numplate"] text')?.textContent);
    assert.equal(frame,"17");
    await setRoom("childroom");
    assert.equal(await page.locator('#v_cwin [data-door-leaf] [data-door-mounted="crack"]').count(),1);
    await setRoom("bathroom");
    assert.equal(await page.locator('#v_bcab [data-door-leaf] [data-door-mounted="crack"]').count(),1);
    assert.deepEqual(errors,[]);
    return audit;
  }finally{await page.close();}
}

async function touch(browser){
  const {page,setRoom,use,sample,contained,errors}=await fixture(browser,true);
  try{
    await page.evaluate(()=>Settings.set("reducedMotion",true));
    await setRoom("projection");
    await page.evaluate(()=>{State.setFlag("annexFrameSlots",[2,3,1]);Rooms.render();});
    await use("selector-run");
    const after=await sample("#v_vault",0);
    contained(after);assert.equal(after.animations,0);
    await use("vault");
    await page.waitForFunction(()=>State.get().room==="vault");
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    const a=await desktop(browser);await touch(browser);
    console.log(`Door signs: ${a.count} mounted props in ${a.rooms} rooms; Vault closed/mid/open/reload, closet front and reverse, fridge note, porch number/camera, sash/cabinet cracks and reduced-motion 360px touch passed.`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
