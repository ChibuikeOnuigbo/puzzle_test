"use strict";
const a=require("node:assert/strict"),sharp=require("sharp"),{chromium}=require("playwright-core");
const out=process.env.HOUSE17_PRACTICAL_PROOF,base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function main(){
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try {
   const p=await b.newPage({viewport:{width:960,height:540},reducedMotion:"reduce"}),errors=[];
   p.on("pageerror",e=>errors.push(e.message));
   async function capture(mode,quality,off){
     await p.goto(base+"/src/preview/?hunt=1&"+mode+"=1&edition=3600&qa=1&still=1&quality="+quality+(off?"&practicalOff=1":""));
     await p.waitForFunction(()=>window.getVaultPreviewState?.().frame>6);
     const state=await p.evaluate(()=>getVaultPreviewState());a.equal(state.error,0);
     // The flashlight is not a substitute for the ceiling lights.
     const canvas=p.locator("#scene");
     await p.mouse.move(477,236);await p.mouse.down({button:"right"});
     await p.mouse.move(477,332,{steps:7});await p.mouse.up({button:"right"});
     if(await p.evaluate(()=>getDeletedWingState().huntLight))await canvas.press("f");
     await p.waitForFunction(()=>!getDeletedWingState().huntLight);
     if(mode==="etta"&&quality!=="low")await p.waitForFunction(()=>Object.values(getDeletedWingState().etta.maps).every(Boolean));
     const png=await canvas.screenshot({path:out&&out+"/"+mode+"-"+quality+(off?"-off":"-on")+".png"});
     return sharp(png).removeAlpha().raw().toBuffer();
   }
   for(const [mode,quality] of [["ward","high"],["etta","high"],["etta","medium"],["listening","low"]]){
     const off=await capture(mode,quality,true),on=await capture(mode,quality,false);
     let warmed=0,strong=0;
     for(let i=0;i<on.length;i+=3){
       if(on[i]>off[i]+3)warmed++;
       if(on[i]>off[i]+15)strong++;
     }
     a.ok(warmed>1200&&strong>200,JSON.stringify({mode,quality,warmed,strong}));
     console.log("PASS",mode,quality,warmed,strong,"pixels illuminated with flashlight off");
   }
   a.deepEqual(errors,[]);
 }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
