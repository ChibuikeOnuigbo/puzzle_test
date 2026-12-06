"use strict";
const assert=require("node:assert/strict"),{mkdirSync}=require("node:fs"),{chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_CISTERN_PROOF;
function path(a,b,target){
 const queue=[[0,0,[]]],seen=new Set(["0,0"]);
 while(queue.length){
   const [x,y,steps]=queue.shift();
   if(x===0&&y===target)return steps;
   const ab=Math.min(x,b-y),ba=Math.min(y,a-x);
   const actions=[["fill-a",a,y],["fill-b",x,b],["drain-a",0,y],["drain-b",x,0],["pour-ab",x-ab,y+ab],["pour-ba",x+ba,y-ba]];
   for(const [id,u,v] of actions){const key=[u,v].join(",");if(!seen.has(key)){seen.add(key);queue.push([u,v,[...steps,[id,u,v]]]);}}
 }
 throw new Error("No physical route to target");
}
async function test(browser,mode){
 const mobile=mode==="phone",keyboard=mode==="key",standard=mode==="standard";
 const page=await browser.newPage({
   viewport:mobile?{width:360,height:800}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce",
   ...(out&&mode==="mouse"&&process.env.HOUSE17_CISTERN_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})
 });
 const errors=[];page.on("pageerror",e=>errors.push(String(e)));page.on("console",c=>{if(c.type()==="error")errors.push(c.text());});page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const spot=id=>page.locator('#hotspots [data-hs="lc-'+id+'"]');
 const use=l=>mobile?l.tap():keyboard?l.press("Enter"):l.click();
 const hit=id=>use(spot(id));
 const where=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const stage=page.locator("#scene-holder>svg");
 const attr=(k,v)=>page.waitForFunction(([k,v])=>document.querySelector("#scene-holder>svg")?.getAttribute("data-lc-"+k)===v,[k,String(v)]);
 const shot=async id=>{if(out&&mode!=="key")await page.screenshot({path:out+"/"+mode+"-"+id+".png"});};
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   await use(page.locator(standard?"#btn-new":"#btn-full-survey"));await where("porch");
   await page.evaluate(({seed,mode})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="key"?"medium":"high");Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.get().counts.code=String(seed);
     State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:false});
     State.setRoom("dryingservice");Rooms.render();Game.refreshHUD();
   },{seed:mobile?4181:keyboard?4178:4163,mode});
   await where("dryingservice");assert.equal(await spot("enter").count(),0);
   await page.evaluate(()=>{State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});Rooms.render();});
   if(standard){
     assert.equal(await spot("enter").count(),0);await page.evaluate(()=>Rooms.goto("lowercistern"));await where("dryingservice");
     assert.deepEqual(errors,[]);return;
   }
   const entrance=page.locator("#lc-forward-door");
   const [x,y,width,height]=(await entrance.getAttribute("data-wall-frame")).split(",").map(Number);
   assert.deepEqual(verify({x,y,width,height},{left:96,top:68,right:1184,floor:418}),[]);
   assert.equal(await page.locator("[data-doorway-projection=lowercistern]").count(),1);
   await hit("enter");await where("lowercistern");await attr("a",0);await attr("b",0);
   assert.equal(await page.locator('#scene-holder #lc-concrete image').count(),mobile?0:1);
   assert.equal(await spot("take").getAttribute("aria-disabled"),"true");
   const read=key=>page.locator('[data-lc-tank="'+key+'"]').getAttribute("aria-label");
   const a=Number((await read("a")).match(/of (\d+)/)[1]);
   const [,b,target]=(await read("b")).match(/of (\d+).*at (\d+)/).map(Number);
   const route=path(a,b,target);assert.ok(route.length>=7&&route.length<=9);
   if(!mobile){
     await hit("fill-b");await attr("flow","fill-b");
     assert.equal(await stage.getAttribute("data-lc-b"),"0");
     await page.waitForFunction(()=>{const el=document.querySelector('[data-lc-water="b"]');const h=Number(el?.getAttribute("height"));return h>0&&h<212;});
     await hit("exit");await where("dryingservice");
     await hit("enter");await where("lowercistern");await attr("b",0);await attr("flow","");
   }
   await shot("dry");
   for(const [id,u,v] of route){
     await hit(id);await attr("flow",id);
     if((id==="pour-ab"||id==="pour-ba")&&!mobile&&u===0&&v===target)await shot("flow");
     await attr("flow","");await attr("a",u);await attr("b",v);
   }
   await attr("ready",true);await shot("matched");
   assert.equal(await spot("take").getAttribute("aria-disabled"),"false");
   await hit("take");await attr("filed",true);
   assert.match(await page.evaluate(()=>LowerCisternRoom.journal()),/counted as water damage/);
   const ms=await page.evaluate(()=>{State.save();return State.get().chapterMs["The Lower Cistern"];});
   assert.ok(ms>0);
   await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator("#btn-continue"));
   await where("lowercistern");await attr("filed",true);await attr("a",0);await attr("b",target);
   assert.ok(await page.evaluate(ms=>State.get().chapterMs["The Lower Cistern"]>=ms,ms));
   await hit("exit");await where("dryingservice");await use(page.locator('[data-hs="drying-back"]'));await where("dryinggallery");
   assert.deepEqual(errors,[]);
   console.log("PASS",mode,"physical marks and real valves, "+route.length+" moves, saved roster, existing return");
 }finally{const v=page.video();await page.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["standard","mouse","phone","key"])await test(b,mode);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
