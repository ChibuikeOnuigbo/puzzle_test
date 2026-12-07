"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core");
const Fit=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_SHELF_PROOF;
async function run(b,mode,seed){
 const touch=mode==="touch",standard=mode==="standard";
 const p=await b.newPage({viewport:touch?{width:360,height:760}:{width:1280,height:760},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=el=>touch?el.tap():el.press("Enter");
 const hs=id=>p.locator(`#scene-holder #hotspots [data-hs="${id}"]`),hit=id=>use(hs(id));
 const at=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const shot=async name=>{if(out&&!touch){await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.04);await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+name+".png"});}};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,touch})=>{
    Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",true);
    State.get().counts.code=String(seed).padStart(4,"0");
    State.setFlags({entered:true,hangingDocketRequired:true,"sluice-escaped":true,"hanging-docket":{filed:true,safe:true},playerFieldNotes:"Only my words"});
    State.setRoom("hdproof");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,touch});
  if(standard){a.equal(await hs("ls-enter").count(),0);await p.evaluate(()=>Rooms.goto("sightloft"));await at("hdproof");return;}
  await hit("ls-enter");await at("sightloft");
  const room=p.locator("#scene-holder > [data-low-shelf]");
  const [left,top,right,floor]=(await room.getAttribute("data-door-wall")).split(",").map(Number);
  for(const node of await room.locator(":scope > #layer-mid > [data-wall-frame]").all()){
    const [x,y,width,height]=(await node.getAttribute("data-wall-frame")).split(",").map(Number);
    a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
  }
  const witness=p.locator('#scene-holder > [data-low-shelf] > #layer-mid > [role="img"]').and(p.getByRole("img",{name:/clerk is silhouetted/}));
  const shape=(await witness.getAttribute("aria-label")).split(" ")[0];
  await shot("watch-loft");
  await hit("ls-next");await at("lowshelf");
  const rail=p.getByRole("button",{name:new RegExp("^"+shape+" rail")});
  await hit("ls-reach");a.match(await p.locator("#room-feedback").textContent(),/taps the glass/);
  await use(rail);await hit("ls-reach");a.match(await p.locator("#room-feedback").textContent(),/hem meets my arm/);
  await hit("ls-back");await at("sightloft");await hit("ls-back");await at("hdproof");
  a.equal(await hs("hd-go-press").count(),1);
  await hit("ls-enter");await at("sightloft");await hit("ls-next");await at("lowshelf");
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("lowshelf");
  a.match(await rail.getAttribute("aria-label"),/screen here/);
  await hit("ls-crouch");
  a.match(await hs("ls-crouch").getAttribute("aria-label"),/Stand up/);
  await shot("below-the-hem");
  await hit("ls-reach");await p.getByRole("dialog",{name:"THE REQUEST UNDER THE WOOL"}).waitFor();
  a.ok(await p.evaluate(()=>State.flag("low-shelf").kept));
  a.deepEqual(await p.evaluate(()=>State.flag("playerBookPassages")||[]),[]);
  await use(p.getByRole("button",{name:"Add passage to notebook"}));
  a.equal(await p.evaluate(()=>State.flag("playerFieldNotes")),"Only my words");
  await p.keyboard.press("Escape");await p.getByRole("dialog").waitFor({state:"hidden"});
  await hit("ls-back");await at("sightloft");await hit("ls-back");await at("hdproof");await hit("hd-go-press");await at("hdpress");
  a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"visual clue, both safe wrong reaches, Continue, note, old exit");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed] of [["keyboard",20],["touch",32],["standard",48]])await run(b,mode,seed);console.log("FOCUSED_PASS");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
