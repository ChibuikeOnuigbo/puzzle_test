"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const key="aperture-ward";
async function run(browser,w,edition){
 const touch=w<600,ctx=await browser.newContext({viewport:{width:w,height:790},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const p=await ctx.newPage(),err=[];p.on("pageerror",e=>err.push(e.message));p.on("console",e=>{if(e.type()==="error")err.push(e.text());});
 p.setDefaultTimeout(10000);
 const use=x=>touch?x.tap():x.press("Enter"),hs=id=>p.locator('#scene-holder .hotspot[data-hs="'+id+'"]'),hit=id=>use(hs(id));
 const go=async(id,room)=>{await hit(id);await wait(room);};
 const wait=r=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const panel=p.locator("[data-ap-bench]");
 const lens=()=>use(panel.locator("[data-ap-show]"));
 const setPin=async(i,x,y)=>{await use(panel.locator('[data-ap-pin="'+i+'"]'));await use(panel.locator('[data-ap-cell="'+(x+5*y)+'"]'));};
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
  await use(p.locator("#btn-full-survey"));
  await p.evaluate(e=>{
   Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}).forEach(([k,v])=>Settings.set(k,v));
   State.setFlag("entered");State.setFlag("act2");State.setFlag("witness-quarters",{filed:true});State.setFlag("echo-joint",{proof:true,secured:true});
   State.get().counts.code=String(e);State.setRoom("ejarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },edition);
  await go("ap-enter","apland");
  await go("ap-to-store","apstore");await hit("ap-wedge");await go("ap-to-landing","apland");
  await go("ap-to-inspection","apinspect");await hit("ap-card");
  const flip=await p.locator("[data-ap-face]").getAttribute("data-ap-face")==="mirror";
  const outlines=await p.locator("[data-ap-face] svg").getAttribute("aria-label");
  const corners=[...outlines.matchAll(/row (\d), column (\d)/g)].map(m=>[Number(m[2])-1,Number(m[1])-1]);
  a.equal(corners.length,3);await p.keyboard.press("Escape");
  await go("ap-to-landingwell","apwell");await hit("ap-shoe");await hit("ap-carrier");
  const turns=Number(await p.locator("[data-ap-clocking]").getAttribute("data-ap-clocking"));await p.keyboard.press("Escape");
  await go("ap-to-gantry","apgantry");await hit("ap-join");await hit("ap-bench");
  await lens();a.match(await panel.locator("[role=status]").innerText(),/place all three/);
  const cells=[...Array(3)].map((_,i)=>[i,0]);for(let i=0;i<3;i++)await setPin(i,...cells[i]);
  for(let i=0;i<3;i++)await lens();
  a.match(await panel.locator("[role=status]").innerText(),/too hot/);
  a.equal(await panel.locator('[data-ap-cell="0"]').isDisabled(),true);
  await p.reload();await use(p.locator("#btn-continue"));await wait("apgantry");
  a.equal(await hs("ap-to-recess").count(),0);
  await go("ap-to-landingwell","apwell");await hit("ap-rest");await go("ap-to-gantry","apgantry");await hit("ap-bench");
  if(!touch){
   const middle=panel.locator('[data-ap-cell="12"]');
   await middle.press("ArrowRight");a.equal(await panel.locator('[data-ap-cell="13"]').evaluate(e=>document.activeElement===e),true);
  }
  for(let i=0;i<3;i++){await use(panel.locator('[data-ap-pin="'+i+'"]'));await use(panel.locator("[data-ap-lift]"));}
  for(let i=0;i<3;i++){
   let [x,y]=corners[i].map(n=>n-2);for(let t=0;t<turns;t++)[x,y]=[y,-x];
   if(flip)x=-x;await setPin(i,x+2,y+2);
  }
  a.equal(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth),true);
  if(w===360&&process.env.HOUSE17_APERTURE_OUT)await p.screenshot({path:process.env.HOUSE17_APERTURE_OUT+"-grille.png"});
  await lens();await panel.waitFor({state:"hidden"});
  await go("ap-to-recess","aprecess");
  if(w===1280&&process.env.HOUSE17_APERTURE_OUT)await p.screenshot({path:process.env.HOUSE17_APERTURE_OUT+"-recess.png"});
  await go("ap-to-record","aprecord");await hit("ap-file");
  a.equal(await p.evaluate(k=>State.flag(k).filed,key),true);
  for(const [id,r] of [["ap-to-recess","aprecess"],["ap-to-gantry","apgantry"],["ap-to-landing","apland"],["ap-to-home","ejarchive"]])await go(id,r);
  console.log("PASS aperture ward",w,edition,"physical evidence, ordered transform, three strikes, reload, recovery, return");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,text:document.body.innerText.slice(-380)})),err);throw e;}
 finally{await ctx.close();a.deepEqual(err,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 for(const row of [[1280,7321],[360,4972],[320,1783]])await run(b,...row);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
