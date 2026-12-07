"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
async function run(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const use=el=>touch?el.tap():el.press("Enter");
 const ready=()=>page.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
 const reminders=()=>page.evaluate(()=>State.flag("fieldNotebookReminders"));
 const source=page.locator('#scene-holder [data-hs="note"]');
 const close=async()=>{await page.keyboard.press("Escape");await page.getByRole("dialog").waitFor({state:"hidden"});};
 const openNotes=async()=>{await use(page.locator("#btn-notes"));await use(page.getByRole("button",{name:"My notebook",exact:true}));};
 try{
   await page.goto(process.env.HOUSE17_QA_URL);await page.locator("#loader").waitFor({state:"hidden"});
   await use(page.locator("#btn-full-survey"));await ready();a.equal(await reminders(),1);
   await use(source);if(await page.getByRole("dialog").count())await close();
   a.equal(await reminders(),1);
   await page.evaluate(()=>{State.get().playMs=241000;State.save();});
   await use(source);if(await page.getByRole("dialog").count())await close();
   await page.waitForFunction(()=>State.flag("fieldNotebookReminders")===2);
   await use(source);if(await page.getByRole("dialog").count())await close();
   a.equal(await reminders(),2);
   await openNotes();
   const input=page.getByLabel("My field notes");
   const note="Harbor clipping — read this again.\n<em>Write it literally.</em>";
   await input.fill(note);await close();
   await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator("#btn-continue"));await ready();
   a.equal(await reminders(),2);
   await openNotes();
   a.equal(await input.inputValue(),note);
   a.equal(await page.locator(".field-notebook-page em").count(),0);
   a.ok(await input.evaluate(n=>n.getBoundingClientRect().right<=innerWidth));
   a.deepEqual(errors,[]);
   console.log("PASS notes",touch?"touch":"keyboard","start and active-time reminders, no repetition, literal text and reload");
 }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false);await run(b,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
