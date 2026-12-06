"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_RECEIVER_RETURN;

async function play(browser, mode){
 const key=mode==="keyboard", touch=mode==="touch",quality=touch?"low":key?"medium":"high";
 const page=await browser.newPage({viewport:{width:touch?360:1280,height:touch?720:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>key?l.press("Enter"):touch?l.tap():l.click();
 try{
  await page.goto(url);
  await page.locator("#loader").waitFor({state:"hidden"});
  await use(page.locator("#btn-full-survey"));
  await page.evaluate(q=>{
    Settings.set("quality",q);
    Settings.set("master",0);
    Settings.set("reducedMotion",true);
    for(const [k,v] of Object.entries({entered:true,basementPower:true,gateNegativeRequired:false,sluiceEscapeRequired:false,hangingDocketRequired:false,
     "survey-case-reference-0":true})) State.setFlag(k,v);
    for(const [room,id] of SURVEY_FILES.find(e=>e.id==="reference").sources)State.setFlag("survey-source-"+room+"-"+id,true);
    State.setRoom("basement");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },quality);
  await page.waitForFunction(()=>State.get().room==="basement"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await use(page.locator('#scene-holder>svg > #hotspots [data-hs="receiver"]'));
  const bench=page.locator('[data-workbench="receiver"]'),board=bench.locator(".receiver-return"),take=board.locator("[data-take-return]");
  const slot=n=>board.locator('[data-file-return="'+n+'"]');
  const response=bench.locator(".work-response");
  await board.waitFor();
  assert.equal(await bench.locator("select").count(),0);
  assert.equal(await board.locator("#ret-grain").count(),touch?0:1);
  if(touch) assert.ok(await board.evaluate(n=>{
    const root=n.closest("[data-workbench]"),area=root.getBoundingClientRect();
    const inside=el=>{
      const r=el.getBoundingClientRect();
      return r.left>=area.left-1&&r.right<=area.right+1;
    };
    if(!inside(n)||![...root.querySelectorAll("input")].every(inside)||
      ![...n.querySelectorAll("button")].every(inside))return false;
    const a=n.querySelector("[data-take-return]").getBoundingClientRect();
    const slots=[...n.querySelectorAll("[data-file-return]")].map(el=>el.getBoundingClientRect());
    return slots.every((b,i)=>b.width>=43&&b.height>=43&&b.top>=a.bottom-1&&(!i||slots[i-1].right<b.left));
  }),"Touch targets must be at least 44px and nonoverlapping");
  await use(slot("sleeve")); assert.match(await response.textContent(),/Pick up/);
  await use(take); assert.match(await response.textContent(),/two minutes later/);
  const study=bench.getByRole("slider",{name:"Study correction"}),backup=bench.getByRole("slider",{name:"Backup print minute"});
  await study.press("ArrowRight");for(let i=0;i<3;i++)await backup.press("ArrowRight");
  assert.equal(await study.inputValue(),"1");assert.equal(await backup.inputValue(),"19");
  await use(take);assert.equal(await take.getAttribute("aria-pressed"),"true");
  await use(slot("proofs"));assert.match(await response.textContent(),/return is a copy/);
  assert.equal(await take.getAttribute("aria-pressed"),"true");
  await backup.press("ArrowLeft"); assert.equal(await take.getAttribute("aria-pressed"),"false");
  await backup.press("ArrowRight"); await use(take);
  if(out){await page.mouse.move(4,4);await bench.screenshot({path:out+"/return-tray-"+mode+".png"});}
  await use(slot("sleeve")); await use(bench.locator("[data-work-next]")); await bench.locator("[data-glass]").waitFor();
  assert.equal(await page.evaluate(()=>State.flag("survey-case-reference-1")),true);
  await page.reload();await use(page.locator("#btn-continue"));
  await page.waitForFunction(()=>State.get().room==="basement"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await use(page.locator('#scene-holder>svg > #hotspots [data-hs="receiver"]'));
  await bench.locator("[data-glass]").waitFor();
  console.log("PASS "+mode+": timing, physical copy, wrong pocket retry, edit resets copy, same inspection gate after reload");
 }finally{await page.close();assert.deepEqual(errors,[]);}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of ["mouse","keyboard","touch"])await play(browser,mode);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
