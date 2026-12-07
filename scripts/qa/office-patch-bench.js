"use strict";
const a=require("node:assert/strict"),{mkdir}=require("node:fs/promises"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_OFFICE_PATCH_PROOF;
const so=(p,r)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning(),r);
async function run(b,mode,quality){
 const touch=mode==="touch",key=mode==="key";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?740:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const apply=l=>touch?l.tap():key?l.press("Enter"):l.click();
 const dialog=p.locator("[data-report-work=route]"),outcome=dialog.getByRole("img"),choice=id=>dialog.locator(`[data-report-patch="${id}"]`);
 const proof=dialog.locator("[data-report-proof]"),submit=dialog.getByRole("button",{name:"File the reconstruction"});
 const shot=async name=>{if(out&&(touch||mode==="mouse")){await p.mouse.move(7,touch?720:791);await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+name+".png",animations:"disabled"});}};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await apply(p.locator("#btn-new"));await so(p,"porch");
   await p.evaluate(q=>{
     Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("quality",q);Settings.set("fog",false);
     State.get().investigation.encounter="restored";
     State.setFlags({entered:true,fullSurvey:true,officeReportRequired:true,basementPower:true,annexProof:true,signalReturnComplete:true,
       "report-line":true,"report-witness":true});
     State.setRoom("basement");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },quality);
   await apply(p.locator('#scene-holder>svg #hotspots [data-hs="office-line"]'));
   await dialog.waitFor();
   a.equal(await dialog.locator(".office-patch-alternate").getAttribute("open"),null);
   a.equal(await outcome.locator("image").count(),quality==="low"?0:1);
   a.match(await outcome.getAttribute("aria-label"),/empty/);
   a.equal(await choice("training").getAttribute("aria-pressed"),"false");
   await apply(choice("training"));a.equal(await choice("training").getAttribute("aria-pressed"),"true");
   await apply(choice("mask"));await apply(proof);
   a.match(await outcome.getAttribute("aria-label"),/Waiting in Hold/);
   await apply(submit);a.match(await dialog.getByRole("status").innerText(),/stayed at Hold/);
   await apply(choice("file"));a.match(await outcome.getAttribute("aria-label"),/empty/);
   await apply(submit);a.match(await dialog.getByRole("status").innerText(),/Run a proof/);
   await apply(proof);a.match(await outcome.getAttribute("aria-label"),/address blank/);
   // An operator can still use text controls; the fitted cable redraws and
   // earlier proofs become stale when a switch changes by either method.
   if(key){
     await apply(dialog.getByText("Controls in text",{exact:true}));
     await dialog.locator('select[name="guide"]').selectOption("open");
     a.equal(await choice("open").getAttribute("aria-pressed"),"true");
     a.match(await outcome.getAttribute("aria-label"),/empty/);
     await apply(proof);a.match(await outcome.getAttribute("aria-label"),/House 17/);
     await apply(submit);a.match(await dialog.getByRole("status").innerText(),/address is still visible/);
     await dialog.locator('select[name="guide"]').selectOption("mask");await apply(proof);
   }
   const boxes=await dialog.locator(".office-patch-choice").evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height];}));
   a.ok(boxes.every(([x,y,w,h])=>w>=44&&h>=31&&x>=0&&y>=0&&x+w<=(touch?360:1280)));
   await shot(touch?"02-report-board-phone":"01-report-board-desktop");
   await apply(submit);await p.getByRole("heading",{name:"THE LOST ADDRESS"}).waitFor();
   a.equal(await p.evaluate(()=>State.flag("report-filed")),true);
   console.log("PASS",mode,quality,"live patch lead, stale proof, optional text controls and report filing");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,"mouse","high");await run(b,"touch","low");await run(b,"key","medium");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
