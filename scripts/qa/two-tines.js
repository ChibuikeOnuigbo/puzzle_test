"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs/promises");
const {twoTines}=require("../walk/two-tines");
const url=process.env.HOUSE17_QA_URL||"http://localhost:7947",out=process.env.HOUSE17_TINES_PROOF;
async function check(b,mode,seed){
 const mobile=mode==="touch",width=mobile?360:1280;
 const p=await b.newPage({viewport:{width,height:mobile?790:800},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",e=>{if(e.type()==="error")errs.push(e.text());});
 const target=id=>p.locator(`#scene-holder>svg>#hotspots [data-hs="${id}"]`),press=l=>mobile?l.tap():mode==="keyboard"?l.press("Enter"):l.click();
 const at=id=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const take=()=>p.evaluate(()=>State.flag(TwoTines.key));
 const paper=p.locator("#scene-holder>svg>#layer-front [data-tine-paper]");
 const shot=async key=>{if(out)await p.screenshot({path:`${out}/${key}-${mode}.png`});};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await press(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,seed})=>{
   if(mode==="legacy")delete State.get().flags.twoTinesRequired;
   State.get().counts.code=String(seed);State.setFlags({entered:true});
   Settings.set("quality",mode==="touch"?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",mode==="touch");
   State.setRoom("conservatory");Dialogue.clear();Rooms.render();
  },{mode,seed});
  const hit=async id=>press(target("tines-"+id));
  if(mode==="standard"){
   a.equal(await target("tines-entry").count(),0);
   a.ok(await p.evaluate(()=>!TwoTinesRoom.linked("conservatory","tinesbay")&&!TwoTinesRoom.pending()));
  }else if(mode==="visual-guide"){
   await twoTines(p,(_p,id)=>press(id==="tines-entry"?p.locator("#nav-right"):target(id)),(_p,name)=>shot(name));
   a.ok((await take()).filed);
  }else{
   a.equal(await p.evaluate(()=>TwoTinesRoom.pending()),mode!=="legacy");
   const e=await p.evaluate(()=>TwoTines.edition(State.get().counts.code));
   await press(p.locator("#nav-right"));await at("tinesbay");
   await hit("strike");a.equal(await target("tines-take").count(),0);
   await hit("material-"+e.material);await hit("slide-"+((e.slot+1)%8));await hit("strike");
   a.ok(Number(await paper.getAttribute("data-tine-paper"))>=2);await shot("beating");
   await hit("slide-"+e.slot);
   for(let k=0;k<e.phase;k++)await hit("turn");
   await hit("strike");a.equal(await paper.getAttribute("data-tine-paper"),"0");
   a.equal(await target("tines-take").count(),0,"Same tone cannot be filed without the two environment witnesses");
   await hit("open-ledger");await at("tinesledger");await shot("old-impression");
   a.equal((await take()).seen,3,"Visiting the evidence room is enough; inspecting clues is optional");
   if(mobile){await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await press(p.locator("#btn-continue"));await at("tinesledger");a.equal((await take()).seen,3);}
   await hit("close-ledger");await at("tinesbay");await hit("turn");await hit("strike");
   a.equal(await paper.getAttribute("data-tine-paper"),"1");a.equal(await target("tines-take").count(),0);
   for(let i=0;i<3;i++)await hit("turn");
   await hit("strike");a.equal(await paper.getAttribute("data-tine-paper"),"0");await shot("in-sync");
   await hit("take");a.ok((await take()).filed);a.ok(await p.evaluate(()=>TwoTinesRoom.receipt()&&!TwoTinesRoom.pending()));
   await hit("back");await at("conservatory");
  }
  await press(target("cback"));await at("gallery");a.deepEqual(errs,[]);
  console.log("PASS Two Tines",mode,width,seed);
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,tines:State.flag(TwoTines.key)})).catch(()=>null),errs);throw e;}
 finally{await p.close();}
}
(async()=>{
 if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{for(const [m,s] of [["desktop",3030],["keyboard",3047],["touch",3010],["legacy",3106],["standard",3011],["visual-guide",3107]])await check(b,m,s);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
