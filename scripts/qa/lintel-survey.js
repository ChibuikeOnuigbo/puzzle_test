"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),path=require("node:path");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
async function run(browser,width,edition,mode="full"){
  const mobile=width<=600,c=await browser.newContext({viewport:{width,height:780},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"});
  if(mobile)await c.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...options){
      return /webgl/i.test(type)?null:original.apply(this,[type,...options]);
    };
  });
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const act=l=>mobile?l.tap():l.press("Enter");
  const spot=id=>p.locator('#scene-holder .hotspot[data-hs="lintel-'+id+'"]');
  const hit=id=>act(spot(id));
  const scene=p.locator("[data-lintel]");
  const wait=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const go=async(id,room)=>{await hit(id);await wait(room);};
  const shot=async id=>{if(process.env.HOUSE17_LINTEL_SHOTS){
    await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
    await p.screenshot({path:path.join(process.env.HOUSE17_LINTEL_SHOTS,id+"-"+width+".png")});
  }};
  const state=()=>p.evaluate(()=>State.flag("lintel-survey"));
  try{
    await p.goto(url);await act(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({edition,mode,mobile})=>{
      for(const [k,v] of Object.entries({master:0,fog:false,tiredness:false,reducedMotion:mobile}))Settings.set(k,v);
      State.setFlag("entered");
      State.setFlag("breath-register",{...BreathRegister.fresh(),coupled:true,sealed:true,filed:true});
      const proof={...BlindLanding(HouseDirector).fresh(),plate:true,anchor:true,fitted:true,selected:true,filed:true};
      State.setFlag("blind-landing",proof);
      State.get().counts.code=String(edition);
      if(mode==="legacy")delete State.get().flags.lintelSurveyRequired;
      State.setRoom("blindlanding");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{edition,mode,mobile});
    if(mode==="standard"){
      a.equal(await spot("enter").count(),0);
      await p.evaluate(()=>Rooms.goto("lintelthreshold"));await wait("blindlanding");
      a.deepEqual(errors,[]);return;
    }
    a.equal(await p.evaluate(()=>LintelRoom.pending()),mode==="full");
    await go("enter","lintelthreshold");await go("bay","lintelbay");
    if(mode==="legacy"){
      await go("threshold","lintelthreshold");await go("home","blindlanding");
      a.deepEqual(errors,[]);return;
    }
    const frozen=p.locator('[data-lintel-actor][data-frozen="true"]');
    const moved=p.locator('[data-lintel-actor][data-frozen="false"]');
    await frozen.waitFor();await shot("lintel-attendant");
    const unchanged=await p.evaluate(async()=>{
      const actor=document.querySelector("[data-lintel-actor]");
      const grille=document.querySelector("[data-lintel-grille]");
      let writes=0;
      const observer=new MutationObserver(records=>{writes+=records.length;});
      observer.observe(actor,{attributes:true,subtree:true});
      observer.observe(grille,{attributes:true});
      await new Promise(resolve=>setTimeout(resolve,280));
      observer.disconnect();
      return {frozen:actor.dataset.frozen==="true",writes};
    });
    a.deepEqual(unchanged,{frozen:true,writes:0});
    a.equal(await spot("hall").count(),0);
    await p.evaluate(()=>Rooms.goto("lintelhall"));
    await wait("lintelbay");
    await hit("cap");await hit("wear");
    await hit("dark");await moved.waitFor();
    await wait("lintelthreshold");
    a.equal((await state()).cap,true);a.equal((await state()).wear,true);
    await go("bay","lintelbay");await frozen.waitFor();
    await go("recess","lintelrecess");await hit("mark");await hit("collar");
    await hit("hide");await hit("lure");
    a.equal(await scene.locator('[data-lintel-grille][data-position="aside"]').count(),0);
    await go("bay","lintelbay");await hit("inspect");await hit("fit");
    a.equal(await p.locator("[data-beam-notch]").count(),1);
    await hit("inspect");await go("recess","lintelrecess");await hit("hide");await hit("lure");
    await act(p.locator("#btn-menu"));
    const pause=p.getByRole("dialog",{name:"PAUSED"});
    await pause.waitFor();
    await p.waitForTimeout(1450);
    a.equal(await scene.locator('[data-lintel-grille][data-position="aside"]').count(),0,"pausing cannot complete the diversion");
    await act(pause.getByRole("button",{name:"Resume"}));
    await scene.locator('[data-lintel-grille][data-position="aside"]').waitFor({timeout:4000}).catch(async error=>{
      console.error("Grille did not move",await state(),await p.locator("[data-lintel-status]").textContent(),errors,await p.evaluate(()=>({hidden:document.hidden,popups:Popups.count(),transition:Rooms.transitioning()})));
      throw error;
    });
    a.match(await p.locator("[data-lintel-status]").textContent(),/far grille moves/);
    await shot("lintel-cover");await go("bay","lintelbay");await hit("inspect");
    const wear=await scene.locator("[data-wear-notch]").getAttribute("data-wear-notch");
    let good=-1,bad=-1;
    for(let i=0;i<4;i++){
      await hit("turn-"+i);
      if(wear===await scene.locator("[data-beam-notch]").getAttribute("data-beam-notch"))good=i;else bad=i;
    }
    a.ok(good>=0&&bad>=0);
    await hit("turn-"+bad);
    for(let n=0;n<3;n++)await hit("seal");
    a.equal((await state()).misses,3);
    await p.reload();await act(p.locator("#btn-continue"));await wait("lintelbay");
    await hit("turn-"+good);await hit("seal");
    a.equal((await state()).open,false);
    await hit("inspect");await go("recess","lintelrecess");await hit("hide");await hit("lure");
    a.equal((await state()).misses,0);
    await go("bay","lintelbay");await hit("inspect");await shot("lintel-gauge");await hit("seal");
    await go("hall","lintelhall");await go("plate","lintelplate");await hit("proof");
    a.equal(await p.evaluate(()=>LintelRoom.done()&&!LintelRoom.pending()),true);
    a.match(await p.evaluate(()=>LintelRoom.receipt()),/before the announcement/);
    await go("hall","lintelhall");await go("bay","lintelbay");await go("threshold","lintelthreshold");await go("home","blindlanding");
    a.deepEqual(errors,[]);
    console.log("PASS Lintel Survey",width,edition,"actual freeze, pursuit/retreat, cover, muted lure, alignment, jam/reload and proof");
  }finally{await c.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    for(const [w,n] of [[1280,1147],[360,1152],[320,1166]])await run(b,w,n);
    for(const mode of ["standard","legacy"])await run(b,1280,1147,mode);
    console.log("PASS Standard/legacy independently");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
