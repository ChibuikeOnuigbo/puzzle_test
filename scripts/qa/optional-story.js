"use strict";

const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const {visitWarm,visitUndelivered}=require("../walk/warm-and-letter");
const {visitEtta}=require("../walk/etta-rail");
const {visitWard}=require("../walk/hand-ward");
const {visitAshAnnex}=require("../walk/ash-annex");
const url=new URL(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
url.searchParams.set("wingQA","1");

async function main(){
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
    const here=(id)=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
    const hit=(p,id)=>p.locator('#scene-holder [data-hs="'+id+'"]').press("Enter");
    const go=async(id,to)=>{await hit(page,id);await here(to);};
    const marks=[];
    const shot=async(p,name)=>{a.equal(p,page);marks.push(name);console.log("checked:",name);};
    await page.goto(url.href);
    await page.locator("#loader").waitFor({state:"hidden"});
    await page.locator("#btn-full-survey").press("Enter");
    await here("porch");
    // Start from the two successful main-story ingress states. We do not
    // seed any puzzle steps, discoveries or receipts in these side rooms.
    await page.evaluate(()=>{
      for(const [k,v] of Object.entries({master:0,quality:"low",reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
      for(const id of ["entered","act2","annexVaultOpen","annexProof","signalRunComplete"])State.setFlag(id);
      State.setRoom("projection");Rooms.render();Game.refreshHUD();
    });
    await here("projection");
    if(process.argv.includes("--ash")){
      await page.evaluate(()=>{State.setFlag("signalReturnComplete");State.setFlag("studyUnlocked");Rooms.render();});
      await visitAshAnnex(page,hit,shot,true);
      await here("projection");
      a.ok(await page.evaluate(()=>CampaignWing.complete()&&CampaignWing.returnSeal()));
    }
    await visitWarm(page,hit,shot,visitEtta,process.argv.includes("--ward")?visitWard:undefined);
    await here("projection");
    a.ok(await page.evaluate(()=>State.flag("etta-rail-impression")&&State.get().chapterMs["Etta’s Service Rail"]>0));
    for(let edition=0;edition<4;edition++){
      await page.evaluate(edition=>{
        State.get().counts.code=String(3600+edition);
        delete State.get().flags.undeliveredLetter;
        for(const id of ["frontUnlocked","returnDelivery","returnFrameFiled","finalOpen"])State.setFlag(id);
        State.setFlag("dispatchDestination","register");
        State.setRoom("porch");Rooms.render();Game.refreshHUD();Dialogue.clear();
      },edition);
      await here("porch");
      await visitUndelivered(page,hit,shot,go);
      await here("porch");
      a.equal(await page.evaluate(()=>Undelivered.normalize(State.flag("undeliveredLetter")).paper),"read");
    }
    if(process.argv.includes("--ward"))a.ok(marks.includes("walk-ward-record"));
    a.equal(marks.filter(n=>n==="walk-undelivered-letter").length,4);
    a.ok(marks.includes("walk-warm-copy-witness")&&marks.includes("walk-etta-impression"));
    a.deepEqual(errors,[]);
    console.log("PASS: joined Warm Copy and Etta"+(process.argv.includes("--ward")?" and the Hand Signal Ward":"")+"; all four porch letter editions; normal player inputs, seeded ingress, not a campaign run.");
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
