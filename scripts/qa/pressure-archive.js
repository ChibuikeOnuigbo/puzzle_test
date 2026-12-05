"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",capture=process.env.HOUSE17_PRESSURE_CAPTURE;
const perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const parts=["foil","shoe"],places=["reference","statements","letter"];
function solve(stops,observed){
 const matches=[];
 for(const is of perms)for(let mask=0;mask<8;mask++){
  let tip=stops[0],ok=true;
  for(let n=0;n<3;n++){
   const [left,right]=observed[places[is[n]]];
   const both=mask&(1<<n)?[right,left]:[left,right];
   if(both[0]!==tip){ok=false;break;}tip=both[1];
  }
  if(ok&&tip===stops[1])matches.push([is,mask]);
 }
 a.equal(matches.length,1,"in-room clues identify one physical assembly");
 return matches[0];
}
async function run(browser,touch,trace) {
 const p=await browser.newPage({isMobile:touch,hasTouch:touch,reducedMotion:"reduce",viewport:touch?{width:360,height:760}:{width:1280,height:820}});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const use=loc=>touch?loc.tap():loc.press("Enter"),s=()=>p.evaluate(()=>State.flag("pressure-archive"));
 const hit=id=>use(p.locator('#scene-holder [data-hs="'+id+'"]'));
 async function go(id,r){await hit(id);await p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning(),r);}
 const modal=p.locator('[role="dialog"]').filter({has:p.locator(".pressure-paper")});
 const press=(id,value="")=>use(modal.locator(`[data-pressure-action="${id}"][data-pressure-value="${value}"]`));
 const close=()=>use(p.getByRole("button",{name:"Close",exact:true}).last());
 const shot=async n=>{
  if(!capture||touch)return;
  await p.waitForFunction(()=>{
   const fade=document.querySelector("#fader");
   return !fade.classList.contains("on")&&+getComputedStyle(fade).opacity<.01;
  });
  await p.screenshot({path:capture+"/"+n+".png",animations:"disabled"});
 };
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"detached"});await use(p.locator("#btn-full-survey"));
  await p.evaluate(({touch,trace})=>{
   for(const [k,v] of Object.entries({quality:touch?"low":"high",master:0,reducedMotion:true,tiredness:false,fog:false}))Settings.set(k,v);
   State.get().counts.code=String(trace);State.setFlag("entered");State.setFlag("handoff-filed");State.setFlag("roster-filed");
   State.setFlag("office-gallery",{position:2,filed:false,held:false,parts:3,bank:0,pulse:false,attention:0,tool:true});
   State.setRoom("officegallery");Rooms.render();Game.refreshHUD();Dialogue.clear();
  },{touch,trace});
  a.equal(await p.locator('[data-hs="pressure-entry"]').count(),0,"optional room not exposed before attendance");
  await p.evaluate(()=>{const x=State.flag("office-gallery");State.setFlag("office-gallery",{...x,filed:true});Rooms.render();});
  // An old Standard profile still cannot enter by manipulating paper clues.
  a.equal(await p.evaluate(()=>{const full=State.flag("fullSurvey");State.setFlag("fullSurvey",false);const result=PressureArchive.available();State.setFlag("fullSurvey",full);return result;}),false);
  await shot("01-open-copy-store");
  const observed={};
  async function find(k){
   await hit("pressure-"+k);
   const text=await p.locator(".pressure-impression-art").getAttribute("aria-label");
   const match=/Left edge: (\w+)\. Right edge: (\w+)/.exec(text);
   a.ok(match);observed[k]=match.slice(1);
   await close();
  }
  await find("letter");
  await go("gallery-back","handoff");await find("statements");
  await go("handoff-back","nightroster");await find("reference");
  await go("handoff-entry","handoff");await go("office-gallery","officegallery");
  await go("pressure-entry","impressionarchive");
  a.equal(await p.locator('#scene-holder [data-receiving-room="officegallery"] [data-doorway-projection]').count(),1);
  a.ok(await p.locator('#scene-holder #v_pressure-exit').evaluate(el=>+el.dataset.doorWidth / +el.dataset.doorHeight >= RoomArt.doorRatio));
  // The optional room exit is safe before evidence and remains so after filing.
  await go("pressure-exit","officegallery");await go("pressure-entry","impressionarchive");
  await shot("02-impression-archive");
  await hit("pressure-index");
  const t=await p.locator(".pressure-impression-art").getAttribute("aria-label"),m=/first (\w+); last (\w+)/.exec(t);a.ok(m);await close();
  await hit("pressure-shoe");await hit("pressure-foil");await hit("pressure-press");
  a.deepEqual([...(await s()).held].sort(),parts);
  a.equal(await modal.locator('[data-pressure-action="clamp"]').isEnabled(),false);
  for(const k of parts)await press("fit",k);
  a.equal(await modal.locator("[data-pressure-installed]").count(),2);
  const [correct,mask]=solve(m.slice(1),observed);
  const wrong=[...correct].reverse();
  for(const i of wrong)await press("place",places[i]);await press("clamp");
  await press("press");
  a.equal((await s()).slips,0,"face-light inspection is not an attempt");
  await press("lamp");
  for(let i=0;i<3;i++)await press("press");
  a.equal((await s()).jammed,true);
  await close();
  await p.reload();await p.locator("#loader").waitFor({state:"detached"});await use(p.locator("#btn-continue"));
  await p.waitForFunction(()=>State.get().room==="impressionarchive"&&!Rooms.transitioning());
  await hit("pressure-press");a.equal((await s()).jammed,true);
  await press("release");
  for(const i of wrong)await press("remove",places[i]);
  for(const i of correct)await press("place",places[i]);
  for(const [j,i] of correct.entries())if(mask&(1<<j))await press("flip",places[i]);
  await press("clamp");await shot("03-physical-impression-bench");await press("press");
  a.equal((await s()).filed,true);
  a.match(await p.evaluate(()=>PressureArchive.journal()),/carried someone out/);
  await shot("04-original-impression");
  await close();await go("pressure-exit","officegallery");await go("gallery-back","handoff");
  a.equal(await p.evaluate(()=>OfficeGallery.done()&&SurveyHandoff.done()),true);
  a.deepEqual(errors,[]);
  console.log("PASS "+(touch?"touch":"keyboard")+": actual 4-room route, observed tears, fitted tools, three-strike/reload/recover, original exit and filed evidence");
 }finally{await p.close();}
}
(async()=>{if(capture)mkdirSync(capture,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false,4132);await run(b,true,5243);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
