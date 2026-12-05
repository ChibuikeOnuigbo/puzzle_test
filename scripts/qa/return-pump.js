"use strict";
const a=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const shots=process.env.HOUSE17_PUMP_SHOTS;
async function run(b,seed,touch,save){
  const viewport=seed===19?{width:320,height:640}:seed===21?{width:740,height:360}:touch?{width:360,height:780}:{width:1280,height:800};
  const c=await b.newContext({viewport,isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const p=await c.newPage();
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  const doIt=x=>touch?x.tap():x.press("Enter");
  const hs=k=>p.locator(`#scene-holder .hotspot[data-hs="${k}"]`);
  const hit=k=>doIt(hs(k));
  const panel=()=>p.locator(".weight-panel");
  const close=async()=>{await doIt(p.getByRole("button",{name:"Close",exact:true}));await p.locator(".popup-overlay").waitFor({state:"hidden"});};
  const wait=k=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.querySelector("#fader")).opacity)===0,k);
  const go=async(k,r)=>{await hit(k);await wait(r);};
  const op=(k,v)=>p.locator(`[data-pump-op="${k}"]${v===undefined?"":`[data-pump-value="${v}"]`}`);
  const use=(k,v)=>doIt(op(k,v));
  const get=()=>p.evaluate(()=>State.flag("return-pump"));
  const shot=async k=>{
    if(!shots||seed!==17&&seed!==18)return;
    mkdirSync(shots,{recursive:true});await p.screenshot({path:`${shots}/${seed}-${k}.png`});
  };
  try{
    await p.goto(url);
    await p.locator("#loader").waitFor({state:"detached"});
    await doIt(p.locator(save==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({seed,save})=>{
      Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
      State.get().counts.code=String(seed).padStart(4,"0");
      for(const k of ["borrowed-installed","annexProof","signalReturnComplete","report-letter","report-impression","report-carbon","report-line","entered"])State.setFlag(k,true);
      State.get().investigation.encounter="restored";
      if(save==="legacy")delete State.get().flags.returnPumpRequired;
      if(save!=="standard"){
        const s=WeightJunction.fresh();
        s.filed=s.returnedProof=save!=="early";
        s.parts=3;s.fitted=s.calibrated=s.trace=true;
        s.watcher.room="weightbell";
        State.setFlag("weight-junction",s);
        State.setRoom("weightledger");
      }
      Rooms.render();Game.refreshHUD();
    },{seed,save});
    if(save){
      a.equal(await hs("pump-entry").count(),0);
      a.equal(await p.evaluate(()=>PumpRoom.pending()),false);
      if(save!=="standard"){
        await p.evaluate(()=>Rooms.goto("returnpump"));
        await wait("weightledger");
      }
      a.deepEqual(errors,[]);return;
    }
    await wait("weightledger");
    await go("weight-return","weightjunction");await go("weight-bell","weightbell");
    a.equal(await hs("pump-shortcut").count(),0);
    await hit("pump-stamp");
    const stamp=await p.locator("[data-pump-feed]").textContent();
    await close();
    await go("weight-return","weightjunction");await go("weight-ledger","weightledger");
    await go("pump-entry","returnpump");await shot("before");
    a.equal(await hs("pump-cross").count(),0);
    await p.evaluate(()=>Rooms.goto("weightbell"));await wait("returnpump");
    await hit("pump-handle");await hit("pump-gasket");await hit("pump-work");
    a.equal(await panel().getByRole("group",{name:"Inlet stamps",exact:true}).count(),1);
    if(seed===19||seed===21)await p.evaluate(()=>document.documentElement.style.setProperty("--tx","1.35"));
    const portLayout=await p.locator(".pump-glass").evaluate(el=>{
      const svg=el.querySelector("svg.pump-pipes").getBoundingClientRect();
      const center=r=>r.y+r.height/2;
      const box=el.getBoundingClientRect();
      const buttons=[...el.querySelectorAll(".pump-port")].map(b=>b.getBoundingClientRect());
      return {good:buttons.every((b,i)=>b.width>=44&&b.height>=44&&b.left>=box.left&&b.right<=box.right&&
        Math.abs(center(b)-(svg.top+((i%3)*32+16)/96*svg.height))<1.2),
        noOverflow:box.x>=0&&box.right<=innerWidth};
    });
    a.deepEqual(portLayout,{good:true,noOverflow:true});
    a.equal(await p.locator('button.pump-port').count(),6);
    const skin=await p.request.get(new URL("art/pump/return-pump-iron.webp",url).href);
    a.ok(skin.ok()&&skin.headers()["content-type"].includes("image/webp"));
    const pipe=await p.locator("[data-pump-route]").allTextContents();
    const feed=pipe.findIndex(x=>x.startsWith(stamp+" "));
    const end=["low","middle","high"].findIndex(w=>pipe[feed].endsWith(w+"."));
    a.ok(feed>=0&&end>=0);
    const help=panel().getByText("Read each pipe",{exact:true});
    if(touch)await help.tap();else await help.press("Enter");
    a.equal((await get()).strikes,0);
    await use("fit");await use("inlet",feed);await use("outlet",(end+1)%3);
    if(!touch) a.equal(await op("outlet",(end+1)%3).evaluate(el=>el===document.activeElement),true);
    await shot("pipe");
    if(touch)await help.tap();else await help.press("Enter");
    await shot("face");
    if(touch)a.ok(await panel().evaluate(el=>el.scrollWidth<=el.clientWidth+1),"mobile dialog does not cut off its controls");
    for(let j=0;j<3;j++)await use("stroke");
    await p.locator(".popup-overlay").waitFor({state:"hidden"});
    a.equal((await get()).strikes,3);
    await go("pump-back","weightledger");await go("pump-entry","returnpump");
    if(seed===17){
      await p.reload();await p.locator("#loader").waitFor({state:"detached"});
      await doIt(p.locator("#btn-continue"));await wait("returnpump");
    }
    a.equal(await hs("pump-work").count(),0);
    await hit("pump-bleed");a.equal((await get()).strikes,0);
    await hit("pump-work");
    a.equal(await op("inlet",feed).getAttribute("aria-pressed"),"true");
    await use("outlet",end);
    await use("stroke");
    await p.locator(".popup-overlay").waitFor({state:"hidden"});
    a.equal((await get()).primed,true);
    a.equal(await p.evaluate(()=>PumpRoom.pending()),true);
    await shot("after");
    await go("pump-cross","weightbell");
    a.equal(await p.evaluate(()=>PumpRoom.pending()),false);
    a.match(await p.evaluate(()=>PumpRoom.receipt()),/boot marks/);
    await go("pump-shortcut","returnpump");await go("pump-back","weightledger");
    a.deepEqual(errors,[]);
    console.log("PASS",seed,touch?`real ${viewport.width} px touch`:"keyboard","evidence, closed hatch, pressure recovery, crossing and receipt");
  }finally{await c.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    for(const seed of [16,17,18,19,20,21]) await run(b,seed,!!(seed%2),null);
    for(const old of ["legacy","standard","early"])await run(b,17,false,old);
    console.log("PASS: absent in older Full Survey and Standard; inaccessible until restored strip.");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
