"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
async function play(b,mode){
 const touch=mode==="touch",key=mode==="keys";
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=e=>touch?e.tap():key?e.press("Enter"):e.click();
 const hs=n=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+n+'"]');
 const hit=n=>use(hs(n));
 const close=async()=>{if(touch)await p.getByRole("button",{name:"Close",exact:true}).tap();else await p.keyboard.press("Escape");};
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const findings=()=>p.evaluate(()=>({key:State.hasItem("houseKey"),entered:!!State.flag("entered"),
  checks:[0,1,2].map(i=>!!State.flag("survey-case-delivery-"+i))}));
 try{
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await at("porch");
  await hit("door");a.equal(await p.locator('[data-survey-file="delivery"]').count(),0);a.equal((await findings()).entered,false);
  await hit("note");await p.getByText(/key is where the light doesn/).waitFor();await close();
  await hit("mat");await p.getByText(/left the key where the lamp doesn/).waitFor();
  a.equal(await p.locator("[data-check-route]").count(),0);await close();
  await hit("pot0");await hit("pot1");
  a.equal((await findings()).key,false);await hit("pot2");
  a.deepEqual(await findings(),{key:true,entered:false,checks:[false,false,false]});
  a.equal(await p.locator("[data-porch-retainer]").count(),0);
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-continue"));await at("porch");
  await hit("door");await at("hallway");
  a.deepEqual(await findings(),{key:false,entered:true,checks:[false,false,false]});
  await hit("leave");await at("porch");await hit("plate");await hit("mat");
  await p.locator("[data-check-route]").waitFor();a.deepEqual(errors,[]);
  console.log("PASS",mode,"one lamp clue, ordinary key on first use, route paperwork optional after entry");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const m of ["mouse","keys","touch"])await play(b,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
