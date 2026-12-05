"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const base=(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000").replace(/\/+$/,"");
async function visit(browser,side,mobile){
 const p=await browser.newPage({viewport:mobile?{width:380,height:800}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const read=()=>p.evaluate(()=>getDeletedWingState());
 const canvas=p.locator("#scene"), overlap=.75;
 const ctx=mobile?await p.context().newCDPSession(p):null;
 const key=async(key,run)=>{
  if(ctx){
   const b=await p.locator(`[data-key="${key}"]`).boundingBox();
   await ctx.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
   try{await run();}finally{await ctx.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
  }else{
   await canvas.focus();await p.keyboard.down(key);try{await run();}finally{await p.keyboard.up(key);}
  }
 };
 try{
  await p.goto(base+"/src/preview/?hunt=1&qa=1&quality="+(mobile?"low":"high"));
  await p.waitForFunction(()=>window.getDeletedWingState?.().frame>3);
  await p.evaluate(({side,overlap})=>stageAnnexOcclusionForTest({
    eye:{x:side*2.4,y:1.54,z:overlap,yaw:side*Math.PI/2,pitch:0},
    target:{x:6,z:0},face:0,hide:true
  }),{side,overlap});
  if(process.env.HOUSE17_JAMB_BASELINE){
   await key("w",()=>p.waitForFunction(sign=>getDeletedWingState().x*sign>3.3,side,{timeout:12000}));
   console.log("Reproduced the old shoulder clipping past the rendered jamb",side,mobile?"touch":"keyboard");return;
  }
  await key("w",async()=>{
   await p.waitForFunction(sign=>getDeletedWingState().x*sign>2.76,side);
   await p.waitForTimeout(550);
   assert.ok((await read()).x*side<2.9,"shoulder caught by the actual jamb");
  });
  if(process.env.HOUSE17_JAMB_SHOT&&!mobile)await p.screenshot({path:process.env.HOUSE17_JAMB_SHOT});
  await key(side===1?"d":"a",()=>p.waitForFunction(()=>Math.abs(getDeletedWingState().z)<.40));
  await key("w",()=>p.waitForFunction(sign=>getDeletedWingState().x*sign>3.55,side));
  assert.equal((await read()).error,0);assert.deepEqual(errors,[]);
  console.log("Jamb stops the shoulder, open approach passes",side,mobile?"native touch":"keyboard");
 }finally{if(ctx)await ctx.detach();await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",
  args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await visit(b,1,false);await visit(b,-1,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
