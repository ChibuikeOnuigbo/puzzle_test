"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_FOCUS_CAPTURE;
const selector="#hotspots [data-hs=bbathwater]";
async function run(b,mode){
 const touch=mode==="touch",key=mode==="key";
 const p=await b.newPage({viewport:{width:touch?360:1200,height:750},isMobile:touch,hasTouch:touch,
  reducedMotion:key?"reduce":"no-preference"}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-new")[touch?"tap":"click"]();
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await p.evaluate(({touch,key})=>{
    Settings.set("quality",touch?"low":"high");Settings.set("reducedMotion",key);Settings.set("fog",false);
    State.setFlag("entered");State.setRoom("bathroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{touch,key});
  const el=p.locator(selector),style=()=>el.evaluate(n=>{
    const css=getComputedStyle(n);
    return {focused:n===document.activeElement,visible:n.matches(":focus-visible"),
      outline:css.outlineStyle,stroke:css.stroke};
  });
  if(key){
   // Use Tab rather than assigning a fake keyboard class or forcing focus.
   for(let i=0;i<50;i++){
     await p.keyboard.press("Tab");if((await style()).focused)break;
   }
   a.deepEqual(await style(),{focused:true,visible:true,outline:"none",stroke:"rgb(230, 200, 148)"});
   if(out)await p.screenshot({path:out+"/bath-keyboard-focus.png"});
   await p.keyboard.press("Enter");
  }else{
   await el[touch?"tap":"click"]();if(!touch)await p.mouse.move(1171,665);
   const result=await style();
   a.equal(result.outline,"none");
   a.equal(result.stroke,"none");
   a.equal(result.visible,false);
  }
  await p.locator("#dialogue-text").filter({hasText:"Still warm"}).waitFor();
  if(out&&!key)await p.screenshot({path:out+"/bath-"+mode+"-no-border.png"});
  a.deepEqual(errors,[]);
  console.log("PASS",mode,"room hotspot focus and actual water activation");
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{for(const m of ["mouse","touch","key"])await run(b,m);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
