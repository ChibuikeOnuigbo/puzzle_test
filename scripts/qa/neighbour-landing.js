"use strict";
const a=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {join}=require("node:path");
const {chromium}=require("playwright-core");
const out=process.env.HOUSE17_NEIGHBOUR_PROOF;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const west="westbedroom",landing="neighbourlanding",shelter="neighbourrefuge";
async function visit(browser,edition,input="mouse",standard=false){
  const touch=input==="touch", proof=out&&!standard&&input==="mouse"&&edition===0;
  const viewport=touch?{width:390,height:844}:{width:1280,height:800};
  const p=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,reducedMotion:proof?"no-preference":"reduce",
    ...(proof?{recordVideo:{dir:out,size:viewport}}:{})});
  p.setDefaultTimeout(8500);
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  const click=loc=>touch?loc.tap():input==="key"?loc.press("Enter"):loc.click();
  const spot=id=>p.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
  const hit=id=>click(spot(id));
  const here=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,to)=>{await hit(id);await here(to);};
  const progress=()=>p.evaluate(()=>NeighbourLanding.state(State.flag(NeighbourLanding.key)));
  const back=id=>p.evaluate(id=>Rooms.goto(id),id);
  const snap=async name=>{
    if(!proof)return;
    await p.evaluate(()=>document.activeElement?.blur?.());
    await p.mouse.move(15,799);
    await p.waitForTimeout(400);
    await p.screenshot({path:join(out,name+".png")});
  };
  const reload=async id=>{await p.reload();await click(p.locator("#btn-continue"));await here(id);};
  try{
    await p.goto(url);await click(p.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
    await p.evaluate(({edition,touch,proof})=>{
      State.get().counts.code=String(4320+edition);
      Settings.set("quality",touch?"low":"high");Settings.set("fog",false);
      Settings.set("tiredness",false);Settings.set("reducedMotion",!proof);
      if(!proof)Settings.set("master",0);
      State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
    },{edition,touch,proof:!!proof});
    await go("door","hallway");a.equal(await p.evaluate(()=>State.hasItem("houseKey")),false);
    await p.evaluate(()=>{
      State.setFlag("act2");State.setFlag("portraitSorted");
      State.get().investigation.encounter="escaped";State.setRoom("gallery");Rooms.render();Game.refreshHUD();
    });
    await go("gowest",west);
    a.equal(await spot("neighbour-entry").count(),0);
    await back(landing);await here(west);
    await p.evaluate(()=>{Investigation.restored();Rooms.render();Game.refreshHUD();});
    if(standard){await back(landing);await here(west);a.equal(await spot("neighbour-entry").count(),0);a.deepEqual(errors,[]);return;}
    a.equal(await p.locator('[data-doorway-projection="neighbourlanding"]').count(),1);
    await p.evaluate(()=>{Dialogue.clear();RoomFeedback.clear();});
    await snap("west-entry");await go("neighbour-entry",landing);
    await snap("shutter-lines");
    const pulley=p.locator('[data-neighbour-pulley="'+edition+'"]'),cap=p.locator('[data-neighbour-terminal="'+(1-edition)+'"]');
    a.match(await pulley.getAttribute("aria-label"),/grooved pulley to the grille/);
    a.match(await cap.getAttribute("aria-label"),/ends in a capped fitting/);
    a.equal(await spot("neighbour-diagram").count(),0);
    a.equal(await p.getByRole("dialog").count(),0);
    a.equal(await p.locator("[data-neighbour-semaphore=rest]").count(),1);
    await hit("neighbour-pull");a.equal((await progress()).phase,"rest");
    await hit("neighbour-"+(1-edition));await hit("neighbour-pull");
    a.equal((await progress()).phase,"echo");a.equal(await p.locator("[data-neighbour-echo]").count(),1);
    await p.evaluate(()=>RoomFeedback.clear());
    await hit("neighbour-pull");
    a.match(await p.locator("#room-feedback").innerText(),/blind duct/);
    await hit("neighbour-"+edition);
    a.equal(await p.locator("#room-feedback").innerText(),"");
    await hit("neighbour-pull");
    a.equal((await progress()).phase,"blocked");a.equal(await p.locator("[data-neighbour-shutter=down]").count(),1);
    await go("neighbour-refuge",shelter);
    a.equal(await spot("neighbour-meet").count(),0);
    const bolt=p.locator("[data-neighbour-bolt-leaf]"),seat=await bolt.getAttribute("transform");
    await hit("neighbour-latch");a.equal((await progress()).latch,true);
    a.notEqual(await bolt.getAttribute("transform"),seat);
    await snap("receiving-bolt");
    await hit("neighbour-latch");a.equal((await progress()).latch,false);
    await hit("neighbour-latch");a.equal((await progress()).latch,true);
    if(!proof)await reload(shelter);
    a.equal((await progress()).latch,true);
    await go("neighbour-landing",landing);
    await hit("neighbour-pull");a.equal((await progress()).phase,"crossed");
    a.equal(await p.locator("[data-neighbour-shutter=up]").count(),1);
    if(proof)await p.waitForTimeout(1200);
    await go("neighbour-refuge",shelter);
    await snap("resident-sheltered");
    a.equal(await p.locator("[data-neighbour-resident=shelter]").count(),1);
    a.equal(await spot("neighbour-latch").count(),0);
    await hit("neighbour-meet");a.equal((await progress()).met,true);
    a.equal(await spot("neighbour-meet").count(),0);
    if(!proof)await reload(shelter);
    a.equal((await progress()).met,true);
    a.match(await p.evaluate(()=>NeighbourRoom.journal()),/office had marked the booth vacant/i);
    a.ok(await p.evaluate(()=>{State.logTime();return State.get().chapterMs["The Neighbour’s Landing"]>0;}));
    await go("neighbour-landing",landing);await go("neighbour-out",west);await go("roomreturn","gallery");
    a.deepEqual(errors,[]);
    console.log("PASS",input,edition,"wrong line, blocked bolt, safe crossing, encounter, save and retreat");
  }finally{
    await p.close();
    if(proof)console.log("RECORD",await p.video().path());
  }
}
(async()=>{
  if(out)mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    for(const [edition,input] of [[0,"mouse"],[1,"mouse"],[0,"touch"],[1,"touch"],[0,"key"],[1,"key"]])
      await visit(browser,edition,input);
    await visit(browser,0,"mouse",true);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
