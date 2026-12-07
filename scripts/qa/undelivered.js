"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000", out=process.env.UNDELIVERED_PROOF;
async function visit(browser, edition, touch, standard=false){
 const p=await browser.newPage(touch?{isMobile:true,hasTouch:true,viewport:{width:390,height:808},reducedMotion:"reduce"}:{viewport:{width:1280,height:800}});
 const errors=[]; p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(8500);
 const click=el=>touch?el.tap():el.press("Enter"), spot=id=>p.locator('#scene-holder .hotspot[data-hs="'+id+'"]');
 const hit=id=>click(spot(id));
 const here=id=>p.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await here(to);};
 const resume=async id=>{await p.reload();await click(p.locator("#btn-continue"));await here(id);};
 const snap=()=>p.evaluate(()=>Undelivered.normalize(State.flag("undeliveredLetter")));
 const shot=async name=>{if(out&&edition===2)await p.screenshot({path:out+"/"+name+".png",timeout:35000,animations:"disabled"});};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await click(p.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
   a.equal(await spot("post-send").count(),0);
   await p.evaluate(({edition,touch})=>{
     for(const [k,v] of Object.entries({master:0,reducedMotion:touch,tiredness:false,fog:false,quality:touch?"low":"high"}))Settings.set(k,v);
     State.get().counts.code=String(3600+edition);
     State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
   },{edition,touch});
   await go("door","hallway");a.equal(await p.evaluate(()=>State.hasItem("houseKey")),false);
   await p.evaluate(()=>{State.setFlag("returnDelivery");State.setFlag("dispatchDestination","register");State.setFlag("returnFrameFiled");
     State.setFlag("cage-filed");State.setFlag("service-wing-filed");State.setFlag("finalOpen");
     State.setRoom("porch");Rooms.render();Game.refreshHUD();Dialogue.clear();});
   if(standard){a.equal(await spot("post-send").count(),0);return;}
   a.equal(await spot("mat").count(),1);a.equal(await spot("returngate16").count(),1);
   const q=await p.evaluate(()=>Undelivered.plan(State.get().counts.code));
   await shot("undelivered-porch");
   await hit("post-send");a.equal((await snap()).paper,"rejected");
   await go("door","hallway");
   await resume("hallway");a.equal((await snap()).paper,"rejected");
   const cages=await spot("cage-shortcut").count();
   a.equal(cages,1);
   const aabb=await spot("cage-shortcut").boundingBox(), box=await spot("post-receive").boundingBox();
   a.ok(box.x+box.width<=aabb.x||aabb.x+aabb.width<=box.x);
   await hit("post-receive");a.equal((await snap()).paper,"outside");
   if(q.cross) await hit("post-turn");
   await hit("post-tray");
   if((1-q.mouth)^q.cross)await hit("post-tray");
   await shot("undelivered-runners");
   await go("leave","porch");await hit("post-send");a.equal((await snap()).paper,"caught");
   await go("door","hallway");await hit("post-receive");
   const letter=p.getByRole("dialog",{name:"THE UNDELIVERED"});
   a.match(await letter.innerText(),/milk was still warm/);await shot("undelivered-letter");
   await click(p.getByRole("button",{name:"Close",exact:true}));
   await resume("hallway");a.equal((await snap()).paper,"read");
   a.match(await p.evaluate(()=>Undelivered.journal()),/neighbour left a letter/);
   await go("leave","porch");a.equal(await spot("mat").count(),1);
   a.equal(await p.evaluate(()=>State.flag("returnDocketFiled")===true),false);
   a.deepEqual(errors,[]);
   console.log("PASS",edition,touch?"native touch":"keyboard","direct key, rejected letter recovery, fit, story, reload, ordinary branch");
 }finally{await p.close();}
}
(async()=>{
 const browser=await chromium.launch(process.env.HOUSE17_CHROMIUM?{executablePath:process.env.HOUSE17_CHROMIUM}:{});
 try{for(const [edition,touch] of [[0,false],[1,false],[2,false],[3,true]]) await visit(browser,edition,touch);
  await visit(browser,0,false,true);console.log("PASS Standard Visit unchanged");}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
