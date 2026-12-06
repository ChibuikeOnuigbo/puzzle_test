"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),sharp=require("sharp");
const B=require("../../src/engine/ButtonLedger"),T=require("../../src/engine/TideCabinet");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_UNHEARD_LIGHT_PROOF;
const seed=4120;
async function measure(browser,quality,debris=false){
 const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(()=>{window.__QA__=true;});
 const click=l=>l.press("Enter");
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning());
   await p.evaluate(({quality,seed,ed,tide,debris})=>{
     Settings.set("quality",quality);Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("mile-of-rain",{crossed:true,proof:true});State.get().counts.code=String(seed);
     State.setFlag("button-ledger",{sleeve:true,placed:true,dials:ed.order.map(q=>ed.buttons[q]),filed:true});
     State.setFlag("hem-exchange",{guide:true,strip:true,filed:true,at:"entry"});
     State.setFlag("tide-cabinet",{cup:true,bead:true,seated:true,tilt:tide,misses:0,filed:true});
     State.setFlag("unheard-floor",{view:debris?{x:1.50,z:-.55,yaw:.80,pitch:-.66,lamp:true}:{x:1.50,z:-.55,yaw:0,pitch:-.23,lamp:false},at:"entry"});
     State.setRoom("unheardfloor");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{quality,seed,ed:B.edition(seed),tide:T.edition(seed).target.tilt,debris});
   await click(p.locator('#hotspots [data-hs="unheard-world"]'));
   await p.waitForFunction(()=>window.__unheardView?.room==="entry");
   const box=p.locator(".bell-walk");
   a.equal(await box.locator("[data-bell-toggle]").getAttribute("aria-pressed"),String(debris),"measure the lamp-only case separately");
   const canvas=box.locator("canvas"),buffer=await canvas.screenshot({animations:"disabled",...(out?{path:out+"/"+(debris?"floor-debris-":"")+quality+".png"}:{})});
   a.deepEqual(errors,[]);
   if(debris){
     const counts=await p.evaluate(()=>{
       const s={closed:null}, rows={};
       for(const q of ["low","medium","high"]){
         rows[q]=0;
         UnheardFloorArt.surfaceWear(s,(_color,...pts)=>{
           rows[q]++;
           if(pts.some(([x,y,z])=>!UnheardFloor.roomAt(s,x,z)||y>.03||y<=0))throw Error("debris must stay on physical floor");
         },q);
       }
       return rows;
     });
     a.ok(counts.high>counts.medium&&counts.medium>counts.low&&counts.low>0);
     console.log("PASS decorative geometry stays on physical floor",counts);
     return;
   }
   const dim=await sharp(buffer).metadata();
   const sample=await sharp(buffer).extract({
     left:Math.round(dim.width*.41),top:Math.round(dim.height*.71),width:Math.round(dim.width*.18),height:Math.round(dim.height*.16)
   }).toBuffer();
   const {channels}=await sharp(sample).stats();
   return channels.slice(0,3).map(p=>p.mean);
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
   const low=await measure(b,"low"),mid=await measure(b,"medium"),high=await measure(b,"high");
   console.log({low,mid,high});
   a.ok(high[0]>mid[0]+.7,"high-quality lamp is visibly warmer than medium");
   a.ok(mid[0]>low[0]+2,"medium lighting is in actual composed canvas with the torch off");
   a.ok(high[0]-low[0]>2*(high[2]-low[2]),"detect the actual warm practical, not a global gain");
   console.log("PASS three real WebGL tiers with the torch off");
   await measure(b,"high",true);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
