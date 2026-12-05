"use strict";
// Check the structural model's exact scope in a fresh browser save without
// entering the subsequent Borrowed Wall or Collector acts.
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {referenceReplay,paintedWitness}=require("../walk/routes");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
async function run(browser,mobile,edition){
 const viewport=mobile?{width:320,height:760}:{width:1280,height:830};
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 await context.addInitScript(()=>{window.__QA__=true;});
 const p=await context.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(12000);
 const select=l=>mobile?l.tap():l.press("Enter");
 const wait=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const hit=async(tab,id)=>{
  const arrow=tab.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
  const clicked=await arrow.count()?arrow:tab.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
  if(!mobile)return clicked.click();
  const xy=await clicked.evaluate(el=>{
   const r=el.getBoundingClientRect();
   for(const x of [.5,.25,.75])for(const y of [.5,.25,.75]){
    const at=[r.left+r.width*x,r.top+r.height*y];
    if(document.elementFromPoint(...at)===el)return at;
   }
   return null;
  });
  assert.ok(xy,"reachable touch control "+id);
  return tab.touchscreen.tap(...xy);
 };
 const travel=async(id,room)=>{await hit(p,id);await wait(room);};
 const close=async()=>{await p.keyboard.press("Escape");await p.locator(".popup-overlay").last().waitFor({state:"hidden"});};
 const resume=async room=>{await p.reload();await p.locator("#loader").waitFor({state:"detached"});await select(p.locator("#btn-continue"));await wait(room);};
 const painted=()=>p.evaluate(()=>!!State.flag("portraitSorted"));
 const strikes=()=>p.evaluate(()=>State.flag("paint-strikes"));
 const board=p.locator("[data-painted-witness]");
 const action=id=>select(board.locator(`button[data-paint-act="${id}"]`));
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"detached"});await select(p.locator("#btn-full-survey"));
  await p.evaluate(({edition,mobile})=>{
   // Explicit starting checkpoint: the normal keys and initial reference
   // cases were played before this slice. Do not seed either modeled outcome.
   for(const k of ["entered","act2","studyUnlocked","basementUnlocked","basementPower","visitedKitchen","visitedUp",
     "service-wing-filed","cage-filed","gate-negative-filed","sluice-escaped","demo-filed","counterfoil-filed"])State.setFlag(k);
   for(let i=0;i<3;i++)State.setFlag("survey-case-reference-"+i);
   State.get().investigation.cases={hallway:"confirmed",kitchen:"confirmed",study:"confirmed"};
    State.setFlag("hanging-docket", {filed:true}); // The earlier physical receiver gate is already complete.
   State.get().counts.code=edition;
   for(const [k,v] of Object.entries({textSize:mobile?1.2:1,master:0,fog:false,tiredness:false,reducedMotion:true,quality:mobile?"low":"high"}))Settings.set(k,v);
   State.setRoom("basement");State.save();Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{edition,mobile});
  assert.ok(await p.evaluate(()=>ReferenceReplay.pending()&&PaintedWitness.pending()));
  await referenceReplay(p,hit,async()=>{},async room=>{
   await resume(room);assert.equal(await p.evaluate(()=>ReferenceReplay.checks()),1);
  });
  assert.equal(await p.evaluate(()=>ReferenceReplay.checks()),4);
  await travel("goup","hallway");await travel("goup","landing");await travel("gogallery","gallery");
  switch(mobile){
   case false:await travel("gowest","frontbedroom");await travel("roomreturn","gallery");break;
   default:break;
  }
  await travel("linenentry","linenroom");await hit(p,"paint-pad");await close();await travel("backlanding","gallery");
  await travel("gowest","frontbedroom");await hit(p,"paint-grip");await close();await hit(p,"witnesses");
  await action("fit");await action("light");
  const clues=(await board.locator("[data-paint-shadows]").textContent()).split(". ");
  const correct=clues.findIndex(x=>x.includes("no cast shadow"));
  assert.ok(correct>=0);const wrong="lift-"+((correct+1)%3);
  for(let i=1;i<=3;i++){await action(wrong);assert.equal(await strikes(),i);}
  assert.equal(await painted(),false);await close();
  await travel("roomreturn","gallery");await resume("gallery");
  assert.equal(await strikes(),3);assert.equal(await p.evaluate(()=>ReferenceReplay.checks()),4);
  await travel("gowest","frontbedroom");await hit(p,"witnesses");
  await action("rinse");
  const pocket=await p.evaluate(()=>["pad","grip","tool"].map(k=>State.flag("paint-"+k)));
  assert.deepEqual(pocket,[true,true,true]);
  await close();
  await paintedWitness(p,hit);
  assert.equal(await painted(),true);
  await travel("roomreturn","landing");await travel("gogallery","gallery");await travel("gowest","westbedroom");
  await hit(p,"register");await p.getByRole("heading",{name:"THE VACANCY REGISTER"}).waitFor();
  assert.deepEqual(errors,[]);
  console.log(`PASS ${mobile?"320px touch":"desktop"}: real second pass, then trapped lens survives leave/reload, preserved tools, restored West Door and working return.`);
 }catch(error){
  console.error(await p.evaluate(async()=>{
   const button=document.querySelector('[data-intake-align]');
   if(!button)return {room:State.get().room,titles:[...document.querySelectorAll(".popup-head")].map(n=>n.textContent)};
   const rows=[];
   for(let i=0;i<8;i++){
    await new Promise(resolve=>requestAnimationFrame(resolve));
    const r=button.getBoundingClientRect(),scroll=button.closest(".popup-body");
    rows.push([r.x,r.y,r.width,r.height,scroll.scrollTop,scroll.scrollHeight,scroll.clientHeight]);
   }
   return {room:State.get().room,rows,animation:[...document.getAnimations()].map(a=>a.animationName||a.constructor.name)};
  }));
  throw error;
 }finally{await context.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false,"3123");await run(b,true,"3124");}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
