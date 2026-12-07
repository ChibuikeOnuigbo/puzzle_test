"use strict";
const test=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver");
const out=process.env.HOUSE17_THRESHOLD_PROOF,touch=process.argv[2]==="phone";
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});p.setDefaultTimeout(18000);
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const ready=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const click=el=>touch?el.tap():el.click();
 const hs=k=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+k+'"]');
 const shot=async(k,loc=p)=>{if(out)await loc.screenshot({path:out+"/"+(touch?"mobile-":"")+k+".png",animations:"disabled"});};
 if(out)fs.mkdirSync(out,{recursive:true});
 await p.addInitScript(()=>{window.__QA__=true;});
 try{
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});
  await click(p.locator("#btn-full-survey"));await ready("porch");
  await p.evaluate(touch=>{
   Settings.set("quality",touch?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
   State.setFlag("entered");State.setFlag("scenery-dock",{x:1.02,lit:true,kept:true});
   State.setFlag("dressing-loft",{kept:true});State.setRoom("scenerydock");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },touch);
  await ready("scenerydock");
  const preview=p.locator('g[data-threshold-preview="dock"]');
  test.equal(await preview.getAttribute("clip-path"),"url(#through-view-dock)");
  test.ok(await preview.locator("polygon").count()>9);
  const n=await p.evaluate(()=>{
   const names=["dock","fly"],tiers=["low","medium","high"],s={};
   for(const name of names)for(const tier of tiers){
    const ps=FlyThresholdArt.faces(name,tier);
    s[name+tier]=[ps.length,ps.every(f=>f.distance>=.012-1e-7&&f.distance<=2.31+1e-7&&f.v.length>=3)];
   }return s;
  });
  for(const v of Object.values(n)){test.ok(v[0]>12,JSON.stringify(n));test.equal(v[1],true);}
  await shot("scenery-dock-physical-opening");
  const panel=p.locator(".bell-walk"),baseName="__sceneryDock";
  await click(hs("sd-world"));await panel.waitFor();
  const q=firstPerson(p,panel,baseName,{touch,directTap:true,variableEye:true,eye:1.58,touchSteps:5});
  await q.wait(()=>!!window.__sceneryDock);
  await q.advance("x",2.09);await q.advance("z",-1.29);
  await q.look(2.862,-1.34,1.27);
  await q.wait(()=>window.__sceneryDock?.control==="fly");
  await shot("dock-through-jamb",q.canvas);
  await q.advance("z",-.86);
  await q.look(2.862,-1.34,1.27);
  await shot("dock-through-jamb-oblique",q.canvas);
  if(touch)await q.use(p.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");await ready("flyloft");
  await click(hs("fly-world"));await panel.waitFor();
  const v=firstPerson(p,panel,"__flyLoftNative",{touch,directTap:true,variableEye:true,eye:1.54,touchSteps:5});
  await v.wait(()=>!!window.__flyLoftNative);
  await v.look(-2.07,-3.659,1.24);await v.wait(()=>window.__flyLoftNative?.control==="dock");
  await shot("fly-loft-looking-back-into-dock",v.canvas);
  if(touch)await v.use(p.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");await ready("scenerydock");
  test.deepEqual(errors,[]);console.log("PASS adjacent world geometry through both live frames, fixed mask, and actual traversal",JSON.stringify(n));
 }catch(e){
  console.error(errors,await p.evaluate(()=>({room:State.get().room,dock:window.__sceneryDock,fly:window.__flyLoftNative,feedback:document.querySelector("#room-feedback")?.innerText})));
  if(out)await shot("failed").catch(()=>{});throw e;
 }finally{await p.close();await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
