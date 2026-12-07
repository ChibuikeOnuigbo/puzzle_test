"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const capture=process.env.HOUSE17_HANDOFF_CAPTURE;
async function run(b,width,height,mobile,code,adverse,standard=false){
 const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:adverse?"no-preference":"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 p.setDefaultTimeout(8000);
 const spot=id=>p.locator('#hotspots [data-hs="wh-'+id+'"]');
 const press=loc=>mobile?loc.tap():loc.click();
 const tap=id=>press(spot(id));
 const wait=r=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async r=>{await tap("go-"+r);await wait(r);};
 const pane=i=>p.locator('[data-handoff-pane="'+i+'"]');
 const vane=i=>pane(i).locator("[data-handoff-vane]").getAttribute("data-handoff-vane");
 const save=()=>p.evaluate(()=>State.flag("second-crossing-v1"));
 const snap=async name=>{if(adverse&&capture)await p.screenshot({path:capture+"/"+name+".png",animations:"disabled"});};
 try{
  await p.goto(url);await press(p.locator(standard?"#btn-new":"#btn-full-survey"));
  await p.evaluate(({code,adverse})=>{
    Settings.set("reducedMotion",!adverse);Settings.set("fog",false);Settings.set("tiredness",false);
    State.get().counts.code=String(code).padStart(4,"0");
    State.setFlag("long-ward",{filed:true});State.setFlag("witness-quarters",{record:true,opened:true});
    if(!adverse)State.setFlag("witnessHandoffRequired",false);
    State.setRoom("wqrecord");Rooms.render();Dialogue.clear();
  },{code,adverse});
  if(standard){assert.equal(await spot("enter").count(),0);assert.equal(await p.evaluate(()=>HandoffRoom.pending()),false);console.log("PASS Standard unaffected");return;}
  assert.equal(await p.evaluate(()=>HandoffRoom.pending()),adverse);
  assert.equal(await p.locator('#hotspots [data-hs="ej-enter"]').count(),1);
  await tap("enter");await wait("whjunction");await snap("01-stair-glasses");
  const first=[await vane(0),await vane(1)];
  await go("whcover");await tap("jaw");await go("whjunction");await go("whshop");await tap("paper");await tap("join");
  await go("whjunction");
  if(adverse){await spot("test").focus();await p.keyboard.press("Enter");}else await tap("test");
  const changes=[];
  for(let i=0;i<2;i++)if(await vane(i)!==first[i])changes.push(i);
  assert.equal(changes.length,1);
  const live=changes[0];
  if(adverse){assert.equal(await pane(live).locator("animateTransform").count(),1);assert.equal(await pane(1-live).locator("animateTransform").count(),0);}
  const depth=Number(await pane(live).locator("[data-handoff-groove]").getAttribute("data-handoff-groove"));
  assert.ok([0,1,2].includes(depth));
  await tap("pane"+live);await tap("pane"+(1-live));await tap("print"+(1-live));await snap("02-live-and-frozen");
  await go("whshop");
  const before=(await spot("flip").getAttribute("aria-label")).split("Glass face: ")[1];
  await tap("flip");
  const trace=(await spot("flip").getAttribute("aria-label")).split("Track face: ")[1];
  assert.ok(before&&trace&&before!==trace);await go("whjunction");
  const profiles={};
  for(const r of ["whwest","wheast"]){
    await go(r);profiles[r]=(await spot("sill").getAttribute("aria-label")).split("wheel scratches: ")[1];
    await tap("sill");await go("whjunction");
  }
  const routes=Object.keys(profiles).filter(r=>profiles[r]===trace);
  assert.equal(routes.length,1);
  const [route]=routes;
  await tap("fork-"+route);
  if(adverse){
    await tap("shoe-"+((depth+1)%3));
    for(let i=0;i<3;i++)await tap("send");
    await snap("03-porter");
    assert.equal((await save()).alarm,3);assert.equal(await p.locator("[data-handoff-porter]").count(),1);
    await p.reload();await press(p.locator("#btn-continue"));await wait("whjunction");
    await tap("shoe-"+depth);await tap("send");
    assert.equal((await save()).alarm,3);assert.equal((await save()).sent,null);
    await go("whcover");await tap("hide");await go("whjunction");
    assert.equal((await save()).alarm,0);assert.equal((await save()).read,3);
    assert.equal((await save()).railMask,3);
  }
  await tap("shoe-"+depth);await tap("send");
  assert.equal((await save()).sent,route);
  assert.equal(await p.locator("[data-handoff-motion=departing]").count(),adverse?1:0);
  await go(route);await snap("04-original-slip");await tap("file");await go("whjunction");await go("wqrecord");
  assert.equal(await p.evaluate(()=>HandoffRoom.done()&&!HandoffRoom.pending()),true);
  assert.equal(await p.locator('#hotspots [data-hs="ej-enter"]').count(),1);
  assert.deepEqual(errors,[]);
  console.log("PASS "+width+"x"+height+": live vane, reverse contact, exact groove, direct return "+(adverse?"with keyboard/jam/reload":"with touch/legacy save flag"));
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{await Promise.all([run(b,1280,720,false,5,true),run(b,320,568,true,16,false),run(b,568,320,true,23,false),run(b,1280,800,false,5,false,true)]);}
finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
