"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver"),
 S=require("../../src/engine/CreasedAddressSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_CLEANUP_PROOF;
async function run(b){
 const p=await b.newPage({viewport:{width:1000,height:708},reducedMotion:"reduce"}),view=p.locator(".bell-walk"),
  d=firstPerson(p,view,"__creasedAddressNative",{eye:1.59,timeout:35000,pitchLimits:[-1.31,.98]});
 const issues=[];p.on("pageerror",e=>issues.push(e.message));p.on("console",e=>{if(e.type()==="error")issues.push(e.text());});
 const hot=k=>p.locator(`#scene-holder>svg>#hotspots [data-hs="crease-${k}"]`).press("Enter");
 const ready=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const time=ms=>p.evaluate(n=>window.creaseAdvancePlaytest(n),ms);
 const stool=S.bin[S.press];
 const shot=async name=>{if(out)await d.canvas.screenshot({path:out+"/housekeeping-native-"+name+".png"});};
 async function lane(){
  for(let i=0;i<5;i++){const {x}=await d.state();if(x>=1.365&&x<=1.725)return;await d.advance("x",x<1.365?1.44:1.60);}
  throw Error("Missing lower clearance beside the press");
 }
 try{
  await p.addInitScript(()=>{window.__QA__=true;let time=1550000000000;
   Date.now=()=>time;window.creaseAdvancePlaytest=ms=>{time+=ms;};});
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await ready("porch");
  await p.evaluate(()=>{
   State.get().counts.code="3047";State.setFlags({entered:true});
   Settings.set("quality","medium");Settings.set("master",0);Settings.set("reducedMotion",true);
   const e=TwoTines.edition(3047),s=TwoTines.fresh();s.seen=3;
   TwoTines.act(e,s,"material",e.material);TwoTines.act(e,s,"slide",e.slot);
   for(let i=0;i<e.phase;i++)TwoTines.act(e,s,"turn",1);
   TwoTines.act(e,s,"strike");TwoTines.act(e,s,"take");State.setFlag(TwoTines.key,s);
   State.setRoom("tinesledger");Dialogue.clear();Rooms.render();
  });
  await hot("entry");await ready("creasedpress");
  await hot("native");await d.canvas.waitFor();await d.wait(()=>window.__creasedAddressNative?.room==="creasedpress");
  await d.advance("x",1.224);await d.look(stool.x,stool.z,stool.y);
  await d.wait(()=>window.__creasedAddressNative.focus?.id==="scatter");await p.keyboard.press("KeyE");
  await d.wait(()=>window.__creasedAddressNative.dress.creasedpress==="loose");await shot("loose");
  await time(18000);a.equal((await d.state()).dress.creasedpress,"loose");
  await lane();await d.advance("z",4.08);a.equal((await d.state()).room,S.stock);
  await time(16999);await d.advance("z",2.34);a.equal((await d.state()).room,S.press);
  a.equal((await d.state()).dress.creasedpress,"loose");
  await d.advance("z",4.08);a.equal((await d.state()).room,S.stock);
  await time(17000);await d.advance("z",2.30);
  a.equal((await d.state()).dress.creasedpress,"clean");
  await d.advance("z",-.96);await d.look(stool.x,stool.z,stool.y);await shot("clean");
  a.equal(await p.evaluate(()=>State.flag(CreasedAddress.key).filed),false);
  await p.getByRole("button",{name:"Room view",exact:true}).click();await view.waitFor({state:"hidden"});await ready("creasedpress");
  a.equal(await p.locator("#scene-holder>svg>#layer-front [data-ca-cleanliness]").getAttribute("data-ca-cleanliness"),"clean");
  a.deepEqual(issues,[]);console.log("PASS Crease housekeeping native desktop, actual doorway and shared fixed-view state");
 }catch(e){console.error(JSON.stringify({v:await d.state().catch(()=>null),issues}));throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
