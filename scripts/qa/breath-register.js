"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
async function run(b,width,edition,mode="new"){
  const touch=width<700,c=await b.newContext({viewport:{width,height:780},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const act=l=>touch?l.tap():l.press("Enter");
  const hit=id=>act(p.locator('#scene-holder .hotspot[data-hs="br-'+id+'"]'));
  const wait=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const go=async(id,room)=>{await hit(id);await wait(room);};
  const saved=()=>p.evaluate(()=>State.flag("breath-register"));
  try{
    await p.goto(url);await act(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({edition,width,mode})=>{
      Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("master",0);
      State.setFlag("entered");State.setFlag("office-gallery",{filed:true});
      State.setFlag("stone-hoist",{...StoneHoist.fresh(),parts:3,assembled:true,datumSeen:true,lipSeen:true,slot:1,moved:true,filed:true});
      State.get().counts.code=String(edition);
      if(mode==="legacy")delete State.get().flags.breathRegisterRequired;
      State.setRoom("hoistledger");Rooms.render();Game.refreshHUD();
      if(width===320)document.documentElement.style.setProperty("--tx","1.35");
    },{edition,width,mode});
    a.equal(await p.evaluate(()=>BreathRoom.pending()),mode==="new");
    if(mode==="standard"){
      a.equal(await p.locator('[data-hs="br-entry"]').count(),0);
      await p.evaluate(()=>Rooms.goto("breathhall"));await wait("hoistledger");
      return;
    }
    if(mode==="legacy"){
      await go("entry","breathhall");await go("home","hoistledger");
      a.equal(await p.evaluate(()=>BreathRoom.pending()),false);
      return;
    }
    await go("entry","breathhall");
    await hit("mouth");await hit("feeder");
    await go("ward","breathward");await hit("reed");await hit("trace");
    const wanted=(await p.getByRole("img",{name:/Return shaped like a/}).getAttribute("aria-label")).split(" ").at(-1);
    await act(p.getByRole("button",{name:"Close",exact:true}));
    await p.locator(".popup-overlay").waitFor({state:"hidden"});
    await go("floor","breathhall");await hit("join");await go("register","breathregister");
    const read=async i=>{
      await hit("pulse-"+i);
      return p.locator("#scene-holder [data-feeder-trace]").locator("../..").locator("title").textContent();
    };
    let truePort=-1,falsePort=-1;
    for(let sleeve=0;sleeve<2;sleeve++){
      await hit("turn-"+sleeve);
      for(let n=0;n<4;n++){
        const clue=await read(n);
        if(clue.includes("stays still")&&clue.includes("moves after")&&clue.includes("leaves a "+wanted))truePort=n;
        if(clue.includes("moves with")&&clue.includes("leaves a "+wanted))falsePort=n;
      }
      if(truePort!==-1)break;
    }
    a.ok(truePort>=0&&falsePort>=0&&truePort!==falsePort);
    await read(falsePort);
    for(let i=1;i<=3;i++){
      await hit("seal");a.equal((await saved()).faults,i);
    }
    a.equal(await p.locator("[data-copy-pressure]").getAttribute("data-copy-pressure"),"3");
    a.equal(await p.locator("[data-return-tether]").getAttribute("data-return-tether"),"together");
    await p.evaluate(()=>Rooms.goto("quietward"));await wait("breathregister");
    await p.reload();await act(p.locator("#btn-continue"));await wait("breathregister");
    a.equal((await saved()).faults,3);
    await go("floor","breathhall");await hit("bleed");
    await go("register","breathregister");await read(truePort);await hit("seal");
    await go("quietward","quietward");await hit("proof");
    a.match(await p.evaluate(()=>BreathRoom.receipt()),/two different witness impressions/);
    await go("register","breathregister");await go("floor","breathhall");await go("home","hoistledger");
    a.deepEqual(errors,[]);console.log("PASS Breath Register",width,edition,"actual route, mute signals, jammed reload, safe return and receipt");
  }finally{await c.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [w,n] of [[1280,2250],[320,2253],[360,2257]])await run(b,w,n);
    for(const mode of ["standard","legacy"])await run(b,1280,2250,mode);
    console.log("PASS Standard and pre-Breath legacy compatibility");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
