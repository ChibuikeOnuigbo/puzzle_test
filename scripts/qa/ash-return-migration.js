/* Load a genuine previous-version cleared Annex save at a second same-origin URL. */
"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const previous=process.env.HOUSE17_BASELINE_URL,next=process.env.HOUSE17_QA_URL;
if(!previous||!next||previous===next||new URL(previous).origin!==new URL(next).origin)throw Error("Provide two same-origin version URLs.");
async function visit(browser,mobile){
 const p=await browser.newPage({viewport:mobile?{width:380,height:800}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=loc=>mobile?loc.tap():loc.click();
 const hit=id=>use(p.locator(`#scene-holder [data-hs="${id}"]`));
 const here=id=>p.waitForFunction(r=>r===State.get().room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await here(to);};
 const snapshot=()=>p.evaluate(()=>({flags:State.get().flags,items:State.get().inventory,time:State.get().chapterMs}));
 try{
   await p.goto(previous);
   a.equal(await p.evaluate(()=>typeof CampaignWing.openReturn),"undefined");
   await use(p.locator("#btn-full-survey"));await here("porch");
   await p.evaluate(()=>{
     Settings.set("reducedMotion",true);State.setFlag("surveyGate","delivery");
     State.addItem("houseKey");Rooms.render();
   });
   await go("door","hallway");
   await p.evaluate(()=>{
     for(const id of ["act2","signalReturnComplete","annexProof","wing-pressure-foil","wing-witness-tag"])State.setFlag(id);
     State.addItem("torch");State.setRoom("study");Rooms.render();State.save();
   });
   const before=await snapshot();
   await p.goto(next);
   await use(p.locator("#btn-continue"));await here("study");
   const after=await snapshot();
   for(const [key,val] of Object.entries(before.flags))a.deepEqual(after.flags[key],val,key);
   for(const [key,val] of Object.entries(before.time))a.ok(after.time[key]>=val,key);
   a.deepEqual(after.items,before.items);
   a.equal(after.flags["wing-return-seal"],undefined);
   await hit("wing-sightbreak");
   await p.locator(".campaign-wing-panel iframe").waitFor();
   await use(p.getByRole("button",{name:"Back to Study",exact:true}));
   a.equal(await p.evaluate(()=>CampaignWing.returnSeal()),false);
   await go("wing-return","projection");
   await go("wing-hatch","study");
   a.deepEqual(errors,[]);
   console.log("PASS legacy Annex save",mobile?"native touch":"desktop","original foil and tag unchanged, cancel and both shortcut directions");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",
   args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await visit(b,false);await visit(b,true);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
