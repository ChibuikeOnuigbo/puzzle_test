"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),fs=require("node:fs"),{verify}=require("../../src/engine/DoorwayFit");
async function run(b,mode,code){
 const portrait=mode==="portrait",touch=portrait||mode==="touch",key=mode==="key",std=mode==="standard";
 const p=await b.newPage({viewport:portrait?{width:360,height:790}:touch?{width:848,height:407}:{width:1280,height:720},
  isMobile:touch,hasTouch:touch,reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const failures=[];
 p.on("response",r=>{if(r.status()>=400)failures.push(r.url());});p.on("pageerror",e=>failures.push(e.message));
 p.on("console",m=>{if(m.type()==="error")failures.push(m.text());});
 const use=e=>touch?e.tap():key?e.press("Enter"):e.click();
 const root=p.locator("#scene-holder>svg"),hot=id=>root.locator(':scope > #hotspots [data-hs="'+id+'"]');
 const tap=id=>use(hot("rl-"+id)),feedback=p.locator("#room-feedback");
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const pose=n=>p.waitForFunction(n=>document.querySelector("#scene-holder>svg [data-rl-pawn]")?.dataset.rlPawn===String(n),n);
 const emitted=async()=>Number(await root.locator(":scope > #layer-mid > #rl-live [data-rl-rain]").getAttribute("data-rl-rain"));
 const frame=async n=>{
  const [left,top,right,floor]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
  const [x,y,width,height]=(await root.locator("#v_rl-"+n+">[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(verify({x,y,width,height},{left,top,right,floor}),[]);
 };
 const scope=process.env.HOUSE17_RAIN_LANE_OUT;
 const shot=async n=>{if(scope){await p.mouse.move(0,0);await p.screenshot({path:scope+"/"+mode+"-"+n+".png",animations:"disabled"});}};
 try{
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(std?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,code})=>{
   State.get().counts.code=code;State.setFlag("entered",true);
   Settings.set("quality",mode==="touch"||mode==="portrait"?"low":mode==="key"?"medium":"high");
   Settings.set("reducedMotion",mode!=="mouse");Settings.set("master",0);Settings.set("fog",false);Dialogue.clear();
   State.setRoom("paintedstreet");Rooms.render();
  },{mode,code});await at("paintedstreet");
  if(std){a.equal(await hot("rl-entry").count(),0);a.deepEqual(failures,[]);return console.log("PASS Standard field stays separate");}
  await frame("entry");await tap("entry");await at("rainlane");await frame("back");
  await tap("back");await at("paintedstreet");a.equal(await p.evaluate(()=>!!State.flag("painted-street")),false);
  await tap("entry");await at("rainlane");await pose(0);
  if(portrait)await p.locator("#btn-room-zoom").tap();
  const initial=await emitted();a.ok([0,1].includes(initial));await shot("initial");
  const wrong=initial===0?[2,4]:[1,3];
  await tap("step-"+wrong[0]);await pose(wrong[0]);a.match(await feedback.textContent(),/grate rings/);
  a.equal(await root.locator(":scope > #layer-mid > #rl-shadow [data-rl-listener]").getAttribute("data-rl-listener"),"1");await shot("listener-turns");
  await tap("step-0");await pose(0);a.equal(await root.locator(":scope > #layer-mid > #rl-shadow [data-rl-listener]").getAttribute("data-rl-listener"),"0");
  await tap("step-"+wrong[0]);await pose(wrong[0]);await tap("step-"+wrong[1]);await pose(0);
  a.match(await feedback.textContent(),/back under the awning/);
  a.equal(await hot("rl-letter").count(),0);
  await p.evaluate(()=>{window.rainDoor=document.querySelector("#scene-holder>svg #v_rl-back");});
  if(mode!=="touch"){await tap("spout");a.equal(await emitted(),1-initial);}
  const lane=await emitted(),near=lane===0?1:2,far=lane===0?3:4;
  a.match(await hot("rl-step-"+near).getAttribute("aria-label"),/rushing water/);
  await tap("step-"+near);await pose(near);await tap("step-"+far);await pose(far);
  a.equal(await root.locator(":scope > #layer-mid > #rl-shadow [data-rl-listener]").getAttribute("data-rl-listener"),"0");
  await tap("step-5");await pose(5);await tap("letter");a.match(await feedback.textContent(),/slip is dry/);
  a.equal(await p.evaluate(()=>window.rainDoor.isConnected),true);
  await shot("letter-kept");await p.evaluate(()=>{State.logTime();State.save();});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("rainlane");await pose(5);
  a.ok(await p.evaluate(()=>State.flag("rain-lane").kept&&State.get().chapterMs["The Lane Under Rain"]>0));
  await tap("back");await at("paintedstreet");await use(hot("ps-back"));await at("releasecage");
  a.deepEqual(failures,[]);console.log("PASS",mode,"visible splash masking, warned failure, original slip and ordinary return; wet",lane);
 }catch(err){console.error(mode,failures,await p.evaluate(()=>({room:State.get().room,alley:State.flag("rain-lane")})).catch(()=>null));throw err;}
 finally{await p.close();}
}
(async()=>{
 const dir=process.env.HOUSE17_RAIN_LANE_OUT;if(dir)fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const [mode,c] of [["mouse","4358"],["touch","4120"],["key","1240"],["portrait","2153"],["standard","4358"]])if(!process.argv[2]||process.argv[2]===mode)await run(b,mode,c);}
 finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
