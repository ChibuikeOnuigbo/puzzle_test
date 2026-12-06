"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_CLEANUP_PROOF;
async function visit(b,touch){
 const w=touch?360:1280;
 const p=await b.newPage({viewport:{width:w,height:touch?790:800},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const use=ob=>touch?ob.tap():ob.click(),hot=id=>use(p.locator(`#scene-holder>svg>#hotspots [data-hs="${id}"]`));
 const room=r=>p.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const view=()=>p.locator("#scene-holder>svg>#layer-front [data-ca-cleanliness]").getAttribute("data-ca-cleanliness");
 const time=ms=>p.evaluate(ms=>{State.get().playMs+=ms;},ms);
 const photo=async k=>{if(out)await p.screenshot({path:out+"/crease-cleanup-"+k+"-"+w+".png"});};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await room("porch");
  await p.evaluate(touch=>{
   State.get().counts.code="3030";State.setFlags({entered:true});
   Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",touch);
   const e=TwoTines.edition(3030),s=TwoTines.fresh();s.seen=3;
   TwoTines.act(e,s,"material",e.material);TwoTines.act(e,s,"slide",e.slot);
   for(let i=0;i<e.phase;i++)TwoTines.act(e,s,"turn",1);
   TwoTines.act(e,s,"strike");TwoTines.act(e,s,"take");State.setFlag(TwoTines.key,s);
   State.setRoom("tinesledger");Dialogue.clear();Rooms.render();
  },touch);
  await hot("crease-entry");await room("creasedpress");
  await hot("crease-to-stock");await room("creasedstock");
  a.equal(await view(),"tray");await hot("crease-stock-1");
  await hot("crease-scatter");a.equal(await view(),"loose");await photo("loose");
  await time(20000);a.equal(await view(),"loose");
  await hot("crease-to-press");await room("creasedpress");
  await time(6500);await hot("crease-to-stock");await room("creasedstock");a.equal(await view(),"loose");
  await hot("crease-to-press");await room("creasedpress");
  await time(17000);await hot("crease-to-stock");await room("creasedstock");a.equal(await view(),"clean");await photo("wiped");
  const after=await p.evaluate(()=>State.flag(CreasedAddress.key));a.equal(after.stock,1);a.equal(after.noticed,true);a.equal(after.pressed,false);
  await hot("crease-scatter");a.equal(await view(),"loose");
  await hot("crease-to-press");await room("creasedpress");
  await hot("crease-back");await room("tinesledger");
  a.deepEqual(errors,[]);console.log("PASS Crease housekeeping",w,"scene remains unchanged while watched, wipes only after 17 active seconds away, keeps clues");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,s:State.get().flags[HouseCleanup.key]})).catch(()=>null),errors);throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--no-sandbox"]});
 try{await visit(b,false);await visit(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
