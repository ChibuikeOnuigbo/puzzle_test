"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",capture=process.env.HOUSE17_STILL_CAPTURE;
const normal=p=>p.trim().toLowerCase().replace(/ /g,"-");
const rotate=(row,dir,anchor="")=>{
 const open=row.map((p,i)=>p===anchor?-1:i).filter(i=>i>=0),out=row.slice();
 open.forEach((i,n)=>{out[open[(n+dir+open.length)%open.length]]=row[i];});
 return out;
};
async function run(b,w,edition,landscape=false){
 const mobile=w<500||landscape,p=await b.newPage({viewport:{width:w,height:landscape?375:mobile?693:810},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",x=>errors.push(x.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(9000);
 const click=l=>mobile?l.tap():l.press("Enter");
 const hit=id=>click(p.locator(`#scene-holder #hotspots [data-hs="${id}"]`));
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const travel=async(id,r)=>{await hit(id);await wait(r);};
 const close=()=>click(p.getByRole("button",{name:"Close",exact:true}).last());
 const s=()=>p.evaluate(()=>State.flag("still-life-workshop"));
 const row=()=>p.locator("#scene-holder > svg #v_still-table").getAttribute("data-scene").then(v=>v.split(","));
 const shot=async name=>{
  if(capture&&!mobile){mkdirSync(capture,{recursive:true});await p.screenshot({path:capture+"/"+name+".png",animations:"disabled"});}
 };
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"detached"});await click(p.locator("#btn-full-survey"));
  await p.evaluate(({edition,mobile})=>{
   for(const [k,v] of Object.entries({quality:mobile?"low":"high",master:0,reducedMotion:true,tiredness:false,fog:false}))Settings.set(k,v);
   State.get().counts.code=String(edition);
   ["entered","handoff-filed","roster-filed"].forEach(k=>State.setFlag(k));
   State.setFlag("office-gallery",{position:2,filed:true,held:false,parts:3,bank:0,pulse:false,attention:0,tool:true});
   State.setRoom("officegallery");Rooms.render();Game.refreshHUD();Dialogue.clear();
  },{edition,mobile});
  a.equal(await p.locator('[data-hs="still-collar"]').count(),0,"optional lead doesn't appear before the prior record");
  await p.evaluate(()=>{State.setFlag("pressure-archive",{filed:true});Rooms.render();}); // seed entrance only
  const ns=[];
  const clue=async id=>{
   await hit(id);const label=await p.locator(".still-proof").getAttribute("aria-label");
   const m=/cradle ([1-4]) bears a (.+) imprint/.exec(label);a.ok(m);ns.push([Number(m[1])-1,normal(m[2])]);await close();
  };
  await clue("still-scar");await hit("still-collar");
  await travel("pressure-entry","impressionarchive");
  a.equal(await p.locator('#scene-holder [data-receiving-room="stillworkshop"] [data-doorway-projection]').count(),1);
  a.equal(await p.evaluate(()=>{State.setFlag("fullSurvey",false);const yes=StillLifeWorkshop.available();State.setFlag("fullSurvey",true);return yes;}),false);
  await clue("still-paper");
  await travel("still-entry","stillworkshop");const start=await row();a.equal((await s()).demo,false);
  a.equal(await p.locator('[data-hs^="still-slot-"]').count(),0);
  a.equal(await p.locator('[data-hs="still-grip"]').count(),0,"one part does not fit");
  await hit("still-rail");await close();a.deepEqual(await row(),start,"reading doesn't move props");
  await shot("01-before");
  await travel("still-exit","impressionarchive");await hit("still-wedge");
  await travel("still-entry","stillworkshop");const shifted=await row();
  a.notDeepEqual(start,shifted);
  const dir=[-1,1].find(n=>rotate(start,n).join()===shifted.join());a.ok(dir);
  const solutions=start.filter(k=>ns.every(([i,v])=>rotate(start,dir,k)[i]===v));
  a.equal(solutions.length,1);
  for(const [i,v] of ns)a.ok(start.filter(k=>rotate(start,dir,k)[i]===v).length>1,"each record stays ambiguous");
  await hit("still-grip");a.equal((await s()).joined,true);
  await shot("02-shifted");
  const choose=async prop=>{
   const i=(await row()).indexOf(prop);await hit("still-slot-"+i);a.equal((await s()).anchor,prop);
   const visible=await p.locator("#v_still-table").getAttribute("data-anchor");a.equal(visible,prop);
   a.equal(await p.locator('[data-hs="still-proof"]').count(),0,"no same-room proof");
   await travel("still-exit","impressionarchive");await travel("still-entry","stillworkshop");
   a.deepEqual(await row(),rotate(start,dir,prop),"exact anchored visual arrangement");
  };
  const wrong=start.find(k=>k!==solutions[0]);
  for(let i=1;i<=3;i++){await choose(wrong);await hit("still-proof");a.equal((await s()).strikes,i);}
  a.equal((await s()).jammed,true);const jammed=await row();
  await travel("still-exit","impressionarchive");await travel("still-entry","stillworkshop");
  await p.reload();await p.locator("#loader").waitFor({state:"detached"});await click(p.locator("#btn-continue"));await wait("stillworkshop");
  a.deepEqual(await row(),jammed);a.equal((await s()).jammed,true);
  await hit("still-proof");a.equal((await s()).strikes,0);a.equal((await s()).parts.length,2);a.equal((await s()).seen.length,2);
  await choose(solutions[0]);await shot("03-anchored");await hit("still-proof");a.equal((await s()).proved,true);
  await hit("still-receipt");await p.getByRole("heading",{name:"The inspector's second impression"}).waitFor();await close();
  await travel("still-exit","impressionarchive");await travel("pressure-exit","officegallery");
  a.deepEqual(errors,[]);
  console.log(`PASS ${w}px ${mobile?"native touch":"keyboard"}: independently inferred anchor, restaged scene, jam survives reload, proof and return.`);
 }catch(e){console.error(await p.evaluate(()=>({r:State.get().room,s:State.flag("still-life-workshop"),errors:[...document.querySelectorAll(".popup-head")].map(el=>el.textContent)})));throw e;}
 finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,1280,4002);await run(b,320,4011);await run(b,667,4017,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
