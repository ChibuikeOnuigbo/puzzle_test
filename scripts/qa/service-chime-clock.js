"use strict";
/* Actual Acts I service route from a fresh fixture, not a model-only pass. */
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
async function run(b,w,code){
 const touch=w<600,c=await b.newContext({viewport:{width:w,height:790},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const p=await c.newPage(),err=[];p.on("pageerror",x=>err.push(x.message));p.on("console",x=>{if(x.type()==="error")err.push(x.text());});
 p.setDefaultTimeout(10000);
 const use=x=>touch?x.tap():x.press("Enter");
 const hit=x=>use(p.locator('#scene-holder .hotspot[data-hs="'+x+'"]'));
 const wait=r=>p.waitForFunction(n=>State.get().room===n&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const panel=p.locator("[data-service-routes]");
 const chime=()=>use(p.getByRole("button",{name:"Ring the service chime",exact:true}));
 const clock=()=>panel.locator("progress").evaluate(e=>e.value);
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await use(p.locator("#btn-full-survey"));await p.evaluate(()=>State.setFlag("serviceChimePhysicalRequired",false));
  await p.evaluate(code=>{
   Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}).forEach(([k,v])=>Settings.set(k,v));
   for(const key of ["entered","act2","service-wing-started","service-wing-rubbing","service-wing-mask","service-wing-joined"])State.setFlag(key);
   State.setFlag("service-wing-pardon",0);State.get().counts.code=String(code);
   State.setRoom("servicepassage");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },code);
  await hit("service-proof");await chime();
  a.ok(await clock()>83);a.ok(await clock()<=85);
  await use(panel.locator("summary"));
  const held=await clock();await p.waitForTimeout(700);
  a.ok(Math.abs(await clock()-held)<.065,"reading the card pauses the actual pressure timer");
  await use(panel.locator("summary"));
  await p.waitForFunction(v=>document.querySelector("[data-service-routes] progress").value<v-.09,held);
  await p.keyboard.press("Escape");
  // Continue can reopen a fixture at its actual remaining time. A small
  // retained clock exercises the real timeout and recovery rather than
  // forcing an 85-second idle period in this test profile.
  await p.evaluate(()=>{
   const saved=State.flag("service-wing-chime");State.setFlag("service-wing-chime",{...saved,remaining:.65});
  });
  await p.reload();await use(p.locator("#btn-continue"));await wait("servicepassage");
  await hit("service-proof");await chime();await p.locator("[data-service-void]").waitFor();
  a.equal(await p.evaluate(()=>State.flag("service-wing-void-reason")),"time");
  a.equal(await p.evaluate(()=>State.flag("service-wing-joined")),true);
  await use(p.locator("[data-service-retreat]"));await chime();
  a.ok(await clock()>83);
  const wear=await panel.locator("[data-card-wear]").textContent(),knock=await panel.locator("[data-card-knock]").textContent();
  let live=-1,voids=0;
  for(let i=0;i<3;i++){
   await use(panel.locator('[data-service-door="'+i+'"]'));
   await use(panel.locator("[data-service-sill]"));await use(panel.locator("[data-service-knock]"));
   const clue=await panel.locator("[data-service-evidence]").innerText();
   if(clue.includes(wear+" side")&&clue.includes(knock)){
     a.match(clue,/casts a shadow/);a.match(clue,/cord pulls/);live=i;
   }else{voids++;a.match(clue,/No threshold shadow/);a.match(clue,/cord stays slack/);}
  }
  a.equal(voids,2);a.ok(live>=0);
  await use(panel.locator('[data-service-door="'+live+'"]'));await use(panel.locator("[data-service-cross]"));
  a.equal(await p.evaluate(()=>State.get().room),"servicepassage");
  a.equal(await panel.locator("[data-service-take-cover]").isVisible(),false);
  await use(panel.locator("[data-service-close-latch]"));
  const retreatTime=await clock();
  await p.waitForFunction(v=>document.querySelector("[data-service-routes] progress").value<v-.15,retreatTime);
  await p.reload();await use(p.locator("#btn-continue"));await wait("servicepassage");
  await hit("service-proof");await chime();
  a.equal(await panel.locator("[data-service-close-latch]").isVisible(),false);
  await use(panel.locator("[data-service-take-cover]"));await wait("linenroom");
  a.equal(await p.evaluate(()=>State.flag("service-wing-pardon")),0);
  await hit("service-receipt");a.equal(await p.evaluate(()=>State.flag("service-wing-filed")),true);
  console.log("PASS service chime",w,code,"85s zero Pardon, paused clues, real timeout/reload, two void tells, correct recovery");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,popups:Popups.count(),timer:State.flag("service-wing-chime"),part:document.body.innerText.slice(-360)})),err);throw e;}
 finally{await c.close();a.deepEqual(err,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,1280,7100);await run(b,360,7101);await run(b,320,7102);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
