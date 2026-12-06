"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),S=require("../../src/engine/CreasedAddressSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_CREASE_PALLET_PROOF;
async function run(b,touch,native){
 const width=touch?360:native?1000:1280;
 const p=await b.newPage({viewport:{width,height:touch?790:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const view=p.locator(".bell-walk"),d=firstPerson(p,view,"__creasedAddressNative",{eye:1.59,timeout:35000,pitchLimits:[-1.31,.98]});
 const issues=[];p.on("pageerror",e=>issues.push(e.message));p.on("console",e=>{if(e.type()==="error")issues.push(e.text());});
 const use=o=>touch?o.tap():o.click(),hot=k=>use(p.locator(`#scene-holder>svg>#hotspots [data-hs="crease-${k}"]`));
 const ready=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const saved=()=>p.evaluate(()=>State.flag(CreasedAddress.key)||null);
 try{
  await p.addInitScript(()=>{window.__QA__=true;});
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await ready("porch");
  await p.evaluate(quality=>{
   State.get().counts.code="3047";State.setFlags({entered:true});
   Settings.set("quality",quality);Settings.set("master",0);Settings.set("reducedMotion",true);
   const e=TwoTines.edition(3047),s=TwoTines.fresh();s.seen=3;
   TwoTines.act(e,s,"material",e.material);TwoTines.act(e,s,"slide",e.slot);
   for(let i=0;i<e.phase;i++)TwoTines.act(e,s,"turn",1);
   TwoTines.act(e,s,"strike");TwoTines.act(e,s,"take");State.setFlag(TwoTines.key,s);
   State.setRoom("tinesledger");Dialogue.clear();Rooms.render();
  },touch?"low":"high");
  await hot("entry");await ready(S.press);
  const before=await saved();
  if(native){
   await hot("native");await d.canvas.waitFor();await d.wait(()=>window.__creasedAddressNative?.room==="creasedpress");
   await d.advance("x",-1.43);await d.advance("z",1.10);
   await d.look(S.reject.x,S.reject.z,S.reject.y);
   await d.wait(()=>window.__creasedAddressNative.focus?.id==="reject");
   if(out)await d.canvas.screenshot({path:out+"/crease-pallet-native.png"});
   await p.keyboard.press("KeyE");
   await d.wait(()=>document.querySelector("[data-bell-view-cue]")?.textContent.includes("came up through the floor"));
   await p.getByRole("button",{name:"Room view",exact:true}).click();await view.waitFor({state:"hidden"});await ready(S.press);
   if(before===null)a.equal((await saved())?.filed??false,false);
   else a.deepEqual(await saved(),before);
  }else{
   const art=p.locator("#scene-holder>svg>#layer-front [data-ca-rejections]");
   a.equal(await art.count(),1);
   if(out){if(!touch)await p.mouse.move(width-3,65);await p.screenshot({path:out+"/crease-pallet-fixed-"+width+".png"});}
   await hot("reject");a.match(await p.locator("#room-feedback").textContent(),/came up through the floor/);
   a.deepEqual(await saved(),before);
   await hot("to-stock");await ready(S.stock);a.equal(await art.count(),0);
   await hot("to-press");await ready(S.press);
  }
  a.deepEqual(issues,[]);console.log("PASS Stained pallet",native?"native walk and real examine":"illustrated direct interaction",width,"with no new progress gate");
 }catch(e){console.error(JSON.stringify({v:await d.state().catch(()=>null),issues}));throw e;}finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{if(process.argv.includes("--native"))await run(b,false,true);else{await run(b,false,false);await run(b,true,false);}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
