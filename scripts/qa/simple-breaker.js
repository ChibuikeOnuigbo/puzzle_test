"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL,output=process.env.HOUSE17_SIMPLE_BREAKER_OUT;
async function trial(b,mode,seed,answers){
 const touch=mode==="touch",keys=mode==="keys";
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=e=>touch?e.tap():keys?e.press("Enter"):e.click();
 const spot=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+id+'"]');
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const panel=p.locator("[data-dead-feed-compact]"),throwSwitch=()=>use(panel.getByRole("button",{name:"Throw the breaker"}));
 const powered=()=>p.evaluate(()=>!!State.flag("basementPower"));
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await at("porch");
  // Isolate the earned-key state following the Study. Travel and breaker use are real inputs.
  await p.evaluate(n=>{
    State.get().counts.code=String(n);State.setFlags({entered:true,act2:true,notebookOpen:true});
    State.addItem("ironKey");State.setRoom("hallway");Rooms.render();
  },seed);
  await use(spot("udoor"));await at("basement");
  a.equal(await p.evaluate(()=>State.hasItem("ironKey")),false);
  a.equal(await spot("mon2").count(),0);
  await use(spot("breaker"));await panel.waitFor();a.equal(await panel.locator("select").count(),0);
  a.match(await panel.locator(".breaker-etch").innerText(),/rises once and holds/);
  if(output&&seed<1312)await p.screenshot({path:output+"/"+mode+".png",animations:"disabled"});
  const traces=await panel.locator("polyline").evaluateAll(nodes=>nodes.map(n=>
   n.getAttribute("points").split(" ").map(pair=>+pair.split(",")[1])));
  const live=traces.map(([x,y,z],i)=>x>y&&y===z?i:-1).filter(i=>i>=0);
  a.equal(live.length,1);
  const choose=i=>panel.locator(`[data-feed-select="${i}"]`);
  a.match(await choose(live[0]).getAttribute("aria-label"),/Low, High, High/);
  answers.add(live[0]);a.equal(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth),true);
  await throwSwitch();a.match(await panel.getByRole("status").innerText(),/Choose a line/);
  await use(choose((live[0]+1)%4));
  for(let i=0;i<4;i++){await throwSwitch();a.equal(await powered(),false);}
  a.match(await panel.getByRole("status").innerText(),/one rise/);
  if(touch){
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator("#btn-continue"));await at("basement");await use(spot("breaker"));
   a.equal(await panel.locator('[aria-pressed="true"]').count(),0);
  }
  await use(choose(live[0]));await throwSwitch();await at("basement");await spot("mon2").waitFor();
  a.equal(await powered(),true);
  a.deepEqual(await p.evaluate(()=>["manual","gauge","assembled","wrong-total"].map(t=>!!State.flag("dead-feed-"+t))),[false,false,false,false]);
  await use(spot("mon2"));await p.getByRole("dialog",{name:"BASEMENT RECORDER"}).waitFor();
  a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"real iron hatch and one live waveform; old checklist not needed");
 }finally{await p.close();}
}
(async()=>{
 if(output)await require("node:fs/promises").mkdir(output,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{const answers=new Set();
  for(const [i,m] of ["mouse","touch","keys","touch"].entries())await trial(b,m,1310+i,answers);
  a.equal(answers.size,4);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
