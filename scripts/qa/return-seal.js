"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_SEAL_PROOF;
async function run(b,seed,mode){
  const touch=mode==="touch", p=await b.newPage({viewport:touch?{width:360,height:720}:{width:1280,height:740},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const use=el=>touch?el.tap():el.press("Enter");
  const hit=id=>use(p.locator(`#hotspots [data-hs="${id}"]`));
  const at=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning(),id);
  const work=p.locator("[data-return-work=sleeve]");
  const tags=work.getByRole("img",{name:/Gate \d+ tag\. Punch groups/});
  const flip=work.locator("[data-return-flip]"),check=work.locator("[data-verify-sleeve]");
  const sample=name=>work.getByRole("button",{name});
  const pending=()=>p.evaluate(()=>ReturnDelivery.progress());
  const math=label=>label.split(": ")[1].match(/\d+/g).map(Number);
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
    await use(p.locator("#btn-full-survey"));await at("porch");
    await p.evaluate(seed=>{
      Settings.set("master",0);Settings.set("reducedMotion",true);
      State.get().counts.code=String(seed).padStart(4,"0");
      State.setFlags({entered:true,returnDelivery:true,dispatchDestination:"sleeve",returnDocketFiled:true,returnFrameFiled:true,returnGate16:true,returnGate18:true});
      Dialogue.clear();Rooms.render();Game.refreshHUD();
    },seed);
    await hit("mat");await work.waitFor();a.equal(await tags.count(),2);
    a.equal(await pending(),2);
    const vectors=(await tags.evaluateAll(ns=>ns.map(n=>n.getAttribute("aria-label")))).map(math);
    const sum=vectors[0].map((v,i)=>v+vectors[1][i]).join(", ");
    a.doesNotMatch(await work.locator(".work-prompt").textContent(),/3 \/ 3|2 \/ 0|1 \/ 3/);
    await use(check);a.match(await work.locator("[role=status]").textContent(),/Set one/);
    await use(sample(new RegExp("Marks: "+sum+". Dark impressions")).first());
    await use(check);a.match(await work.locator("[role=status]").textContent(),/look at the back/);
    await use(flip);a.equal(await flip.getAttribute("aria-pressed"),"true");
    a.equal(await work.locator('[data-return-seal][aria-pressed="true"]').count(),1);
    await use(sample(new RegExp("Marks: "+sum+". Smooth ink")));
    await use(check);a.match(await work.locator("[role=status]").textContent(),/smooth marks are printed/);
    const wrong=(await work.locator("[data-return-seal]").evaluateAll(ns=>ns.map(n=>n.getAttribute("aria-label")))).find(label=>!label.includes("Marks: "+sum));
    a.ok(wrong);await use(sample(wrong));await use(check);a.match(await work.locator("[role=status]").textContent(),/do not match/);
    a.equal(await pending(),2);
    // Closing and reopening never consumes the gate readings.
    await p.keyboard.press("Escape");await work.waitFor({state:"hidden"});await hit("mat");await work.waitFor();
    await use(flip);
    const good=sample(new RegExp("Marks: "+sum+". Raised fibres"));await use(good);
    if(out){fs.mkdirSync(out,{recursive:true});const panel=work.locator("..");const dims=await panel.evaluate(el=>[el.clientWidth,el.scrollWidth]);a.equal(dims[0],dims[1]);await p.screenshot({path:out+"/"+mode+"-seal.png"});}
    await use(check);await p.getByRole("button",{name:"Take the sealed sleeve"}).waitFor();
    a.equal(await pending(),3);
    a.equal(await p.evaluate(()=>State.flag("returnDeliveryProof")),"sleeve");
    await use(p.getByRole("button",{name:"Take the sealed sleeve"}));
    a.equal(await p.evaluate(()=>WindowCustody.carried()),true);
    a.deepEqual(errors,[]);
    console.log("PASS",mode,seed,"old report flags, visible tags, correct-depth rejection and real sleeve");
  }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [seed,mode] of [[8,"keyboard"],[9,"touch"],[10,"keyboard"]])await run(b,seed,mode);console.log("FOCUSED_PASS");}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
