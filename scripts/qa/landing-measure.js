"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL;
async function play(b,seed,mode){
 const touch=mode==="touch",standard=mode==="standard";
 const page=await b.newPage({viewport:touch?{width:360,height:810}:{width:1280,height:770},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const use=el=>touch?el.tap():el.press("Enter"),dialog=page.getByRole("dialog");
 const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
 const hit=id=>use(hs(id));
 const room=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 try{
  await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
  await use(page.locator(standard?"#btn-new":"#btn-full-survey"));await room("porch");
  await page.evaluate(({seed,standard,touch})=>{
   for(const [k,v] of Object.entries({quality:touch?"low":"high",master:0,reducedMotion:true}))Settings.set(k,v);
   State.setFlags({entered:true,act2:true});State.get().counts.code=String(seed);
   State.setRoom(standard?"tallyshelf":"linenroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,standard,touch});
  if(standard){
   a.equal(await hs("measure-entry").count(),0);
   await page.evaluate(()=>Rooms.goto("measurewell"));await room("tallyshelf");
   await hit("tally-back");await room("linenroom");
   console.log("PASS standard, legacy room can exit");
   return;
  }
  await room("linenroom");await hit("tally-entry");await room("tallyshelf");
  await hit("measure-entry");await room("measurewell");
  a.equal(await page.evaluate(()=>!!State.flag("split-tally")),false);
  const clue=await page.getByRole("img",{name:/real stair marks/}).getAttribute("aria-label");
  const fields=/lowest to highest: (.*)\.$/.exec(clue)[1].split(", ");
  const correct=fields.indexOf("split circle");a.ok(correct>=0);
  if(process.env.HOUSE17_MEASURE_PROOF&&touch)await page.screenshot({path:process.env.HOUSE17_MEASURE_PROOF+"/stair-touch.png"});
  await hit("measure-up");await room("measureloft");
  await hit("measure-imprint");await page.getByText("The sight needs a bracket.",{exact:true}).waitFor();
  await hit("measure-hole-"+((correct+1)%3));await hit("measure-imprint");
  await page.getByText("Wrong tread. The split circle is on the stair below.",{exact:true}).waitFor();
  a.equal(await hs("measure-receipt").count(),0);
  await hit("measure-back");await room("measurewell");await hit("measure-up");await room("measureloft");
  await hit("measure-hole-"+correct);
  await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
  await use(page.locator("#btn-continue"));await room("measureloft");
  a.match(await hs("measure-hole-"+correct).getAttribute("aria-label"),/selected/);
  const focused=()=>page.evaluate(()=>document.activeElement?.dataset?.hs||"");
  if(!touch){
    for(let i=0;i<18&&(await focused())!=="measure-imprint";i++)await page.keyboard.press("Tab");
    a.equal(await focused(),"measure-imprint");
    await page.keyboard.press("Enter");
    a.equal(await focused(),"measure-receipt");
  }else await hit("measure-imprint");
  if(process.env.HOUSE17_MEASURE_PROOF&&!touch)await page.screenshot({path:process.env.HOUSE17_MEASURE_PROOF+"/loft-desktop.png"});
  if(touch)await hit("measure-receipt");else await page.keyboard.press("Enter");
  await dialog.waitFor();await page.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});
  if(!touch)a.equal(await focused(),"measure-back","Escape returns to the hatch when the receipt is gone");
  a.equal(await page.evaluate(()=>State.flag("landing-measure").kept),true);
  await hit("measure-back");await room("measurewell");await hit("measure-back");await room("tallyshelf");
  await hit("tally-back");await room("linenroom");a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"stair read, wrong bracket, return, saved bracket, receipt and exit");
 }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const x of [[4101,"keyboard"],[4102,"touch"],[4103,"keyboard"],[4104,"standard"]])await play(b,...x);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
