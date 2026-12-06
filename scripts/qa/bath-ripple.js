"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_BATH_RIPPLE_PROOF;
async function run(b,mode){
 const touch=mode==="touch",reduce=mode==="reduced";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:reduce?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=el=>touch?el.tap():reduce?el.press("Enter"):el.click();
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-new"));
   await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await p.evaluate(({touch,reduce})=>{
    Settings.set("quality",touch?"low":reduce?"medium":"high");Settings.set("master",0);Settings.set("reducedMotion",reduce);
    Settings.set("fog",false);State.setFlag("entered");State.setFlag("backAccess");
    State.setRoom("bathroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{touch,reduce});
   const hs=p.locator('#hotspots [data-hs="bbathwater"]'),pool=p.locator("#scene-holder [data-tub-touch-wave]");
   const rings=pool.locator("ellipse");
   a.equal(await rings.count(),touch?1:reduce?2:3);
   const before=await p.evaluate(()=>JSON.stringify([State.get().flags,State.get().counts,State.get().inventory]));
   if(!touch&&!reduce){
      const b=await hs.boundingBox();await p.mouse.click(b.x+b.width*.26,b.y+b.height*.46);
   }else await use(hs);
   const line=p.locator("#dialogue-text").filter({hasText:"Still warm"});await line.waitFor({timeout:3000});
   const after=await p.evaluate(()=>JSON.stringify([State.get().flags,State.get().counts,State.get().inventory]));
   a.equal(after,before,"water is cosmetic, not a clue or an awareness purchase");
   if(reduce)a.equal(await pool.getAttribute("data-tub-ripple"),"rest");
   else{
     a.equal(await pool.getAttribute("data-tub-ripple"),"active");
     a.equal(await pool.evaluate(n=>n.parentElement.getAttribute("clip-path")),"url(#warm-tub-surface)");
     const [x,y]=(await pool.getAttribute("data-ripple-origin")).split(",").map(Number);
     a.ok(x>450&&x<870&&y>448&&y<482);
     if(!touch)a.ok(x<610,"off-centre click ripples start off-centre");
     await p.waitForFunction(()=>Number(document.querySelector("[data-tub-touch-wave] ellipse").getAttribute("rx"))>24);
     if(out&&!touch)await p.screenshot({path:out+"/bath-touch-actual.png"});
     await p.waitForFunction(()=>document.querySelector("[data-tub-touch-wave]").dataset.tubRipple==="rest");
   }
   await use(p.locator('#hotspots [data-hs="bback"]'));await p.waitForFunction(()=>State.get().room==="gallery");
   a.deepEqual(errors,[]);console.log("PASS",mode,"water response, contact point, reduced motion and normal exit");
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{for(const m of ["mouse","touch","reduced"])await run(b,m);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
