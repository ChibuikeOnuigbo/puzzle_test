"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync,copyFileSync}=require("node:fs"),{join}=require("node:path");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",path=process.env.HOUSE17_VAULT_DOLL_PROOF;
if(!path)throw Error("Set HOUSE17_VAULT_DOLL_PROOF");
(async()=>{
 mkdirSync(path,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const size={width:1000,height:700},ctx=await b.newContext({viewport:size,recordVideo:{dir:path,size},reducedMotion:"no-preference"}),p=await ctx.newPage();
 const errors=[],start=Date.now();p.on("pageerror",e=>errors.push(String(e)));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const t=()=>((Date.now()-start)/1000).toFixed(3),snapshot=()=>p.evaluate(()=>getVaultPreviewState());
 try{
   await p.goto(url+"/src/preview/?qa");
   await p.getByRole("button",{name:"Controls and options"}).click();
   await p.getByRole("button",{name:"Start at 0 Pardon"}).click();
   await p.getByRole("button",{name:"YES",exact:true}).first().click();
   await p.waitForFunction(()=>getVaultPreviewState()?.rehearsal?.phase==="escape"&&getVaultPreviewState().rehearsal.doll.frozen);
   // Let the in-game brace expire at normal speed, and actually turn the lamp off.
   await p.waitForFunction(()=>document.querySelector("#trap-caption")?.textContent.includes("brace gives"));
   const before=(await snapshot()).rehearsal.doll.position.z;
   await p.locator("canvas").focus();console.log("lamp off",t());await p.keyboard.press("f");
   await p.waitForFunction(z=>getVaultPreviewState().rehearsal?.doll.position.z<z-.45,before);
   a.ok((await snapshot()).rehearsal.art.distance>.39);
   await p.keyboard.press("f");await p.waitForFunction(()=>getVaultPreviewState().rehearsal?.doll.frozen);
   const first=(await snapshot()).rehearsal.art;
   await p.waitForTimeout(800);
   const next=(await snapshot()).rehearsal.art;
   a.equal(first.frame,next.frame);a.equal(first.distance,next.distance);
   await p.screenshot({path:join(path,"Vault doll freezes in the flashlight.png")});
   await p.waitForTimeout(800);
   console.log("freeze collected",t());
   a.deepEqual(errors,[]);
 }finally{await ctx.close();copyFileSync(await p.video().path(),join(path,"vault-doll-live.webm"));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
