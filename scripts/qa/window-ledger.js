"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL,proof=process.env.HOUSE17_WINDOW_PROOF;
async function run(browser,seed,mode){
 const touch=mode==="touch",standard=mode==="standard";
 const page=await browser.newPage({viewport:touch?{width:360,height:810}:{width:1280,height:770},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const use=el=>touch?el.tap():el.press("Enter");
 const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`),hit=id=>use(hs(id));
 const here=id=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const close=async()=>{await page.keyboard.press("Escape");await page.getByRole("dialog").waitFor({state:"hidden"});};
 try{
  await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
  await use(page.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
  await page.evaluate(({seed,touch})=>{
   for(const [k,v] of Object.entries({quality:touch?"low":"high",master:0,reducedMotion:true}))Settings.set(k,v);
   State.setFlags({entered:true,act2:true});State.get().counts.code=String(seed);
   State.setRoom("measureloft");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,touch});
  if(standard){
   a.equal(await hs("duty-entry").count(),0);
   await page.evaluate(()=>Rooms.goto("windowcountcourt"));await here("measureloft");
   a.deepEqual(errors,[]);console.log("PASS Standard no court route");return;
  }
  await hit("duty-entry");await here("windowcountcourt");
  a.equal(await page.evaluate(()=>!!State.flag("landing-measure")),false);
  const clue=page.getByRole("img",{name:/Upper bays/});
  const marks=(await clue.getAttribute("aria-label")).match(/Upper bays: (.*)\. Lower bays: (.*)\./);
  a.ok(marks);
  const counts=marks.slice(1).map(row=>row.split(", ").filter(n=>n==="glass").length);
  await hit("duty-lamp");
  a.match(await hs("duty-lamp").getAttribute("aria-label"),/Lower/);
  a.equal(await page.evaluate(()=>State.flag("window-duty-count").lamp),true);
  if(proof&&!touch){
   await page.evaluate(()=>document.activeElement?.blur());
   await page.screenshot({path:proof+"/window-court.png",animations:"disabled"});
  }
  await hit("duty-next");await here("windowcountdesk");
  await hit("duty-stamp");await page.getByText("The count includes a dead bay or misses a real light.",{exact:true}).waitFor();
  await hit("duty-back");await here("windowcountcourt");await hit("duty-next");await here("windowcountdesk");
  for(let i=0;i<counts.length;i++){
    for(let n=0;n<counts[i];n++)await hit("duty-dial-"+i);
    a.match(await hs("duty-dial-"+i).getAttribute("aria-label"),new RegExp(counts[i]+" counted"));
  }
  await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator("#btn-continue"));await here("windowcountdesk");
  const focused=()=>page.evaluate(()=>document.activeElement?.dataset?.hs||"");
  if(!touch){
   for(let i=0;i<18&&(await focused())!=="duty-stamp";i++)await page.keyboard.press("Tab");
   a.equal(await focused(),"duty-stamp");
   await page.keyboard.press("Enter");
   a.equal(await focused(),"duty-file");
   await page.keyboard.press("Enter");
  }else{await hit("duty-stamp");await hit("duty-file");}
  const book=page.getByRole("dialog",{name:"THE WINDOW ASSESSOR’S LEDGER"});
  await book.waitFor();
  a.equal(await page.evaluate(()=>!!State.flag("playerBookPassages")),false);
  await use(book.getByRole("button",{name:"Add passage to notebook",exact:true}));
  a.deepEqual(await page.evaluate(()=>State.flag("playerBookPassages").map(x=>x.id)),["window-duty:ledger"]);
  await close();
  if(!touch)a.equal(await focused(),"duty-file","Escape returns to the readable ledger");
  await hit("duty-back");await here("windowcountcourt");await hit("duty-back");await here("measureloft");
  a.equal(await page.evaluate(()=>State.flag("window-duty-count").kept),true);
  a.deepEqual(errors,[]);console.log("PASS",mode,seed,"real bays, lamp, wrong press, save, ledger clip and exit");
 }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 for(const args of [[4105,"keyboard"],[4106,"touch"],[4107,"standard"]])await run(b,...args);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
