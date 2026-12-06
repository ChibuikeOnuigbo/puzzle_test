"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs"),{verify}=require("../../src/engine/DoorwayFit");
const U=require("../../src/engine/UnplayedNote");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_DUTY_PROOF;
async function test(b,mode){
 const mobile=mode==="phone",key=mode==="key",standard=mode==="standard";
 const p=await b.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce",
   ...(out&&mode==="mouse"&&process.env.HOUSE17_DUTY_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(String(e)));p.on("console",c=>{if(c.type()==="error")errors.push(c.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>mobile?l.tap():key?l.press("Enter"):l.click(),spot=id=>p.locator('#hotspots [data-hs="dg-'+id+'"]'),hit=id=>use(spot(id));
 const where=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const attr=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector("#scene-holder>svg")?.getAttribute("data-dg-"+k)===v,[k,String(v)]);
 const shot=async n=>{if(out&&!key)await p.screenshot({path:out+"/"+mode+"-"+n+".png"});};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await where("porch");
   const seed=mobile?4203:key?4314:4121,e=U.edition(seed);
   await p.evaluate(({seed,mode})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="key"?"medium":"high");Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.get().counts.code=String(seed);State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
     State.setRoom("unplayednote");Rooms.render();Game.refreshHUD();
   },{seed,mode});
   await where("unplayednote");a.equal(await spot("in").count(),0);
   await p.evaluate(s=>{State.setFlag("unplayed-note",s); Rooms.render();},{start:e.start,back:e.back,rest:e.rest,open:true,filed:true});
   if(standard){a.equal(await spot("in").count(),0);await p.evaluate(()=>Rooms.goto("dutygear"));await where("unplayednote");a.deepEqual(errors,[]);return;}
   await use(p.locator("#nav-right"));await where("dutygear");
   const [x,y,width,height]=(await p.locator("#v_dg-out").getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(verify({x,y,width,height},{left:106,top:81,right:1174,floor:511}),[]);
   a.equal(await p.locator('[data-doorway-projection="unplayednote"]').count(),1);
   a.equal(await p.locator("#dg-wood image").count(),mobile?0:1);
   await hit("crank");a.match(await p.locator("#room-feedback").textContent(),/Both axles need a wheel/);
   const gauge=await p.locator("[data-dg-gauge]").getAttribute("aria-label");
   const target=Number(gauge.match(/target is (-?\d+)/)[1]);
   const choices=[];
   for(const input of [8,12,16])for(const output of [8,12,16])
     if(input!==output&&Math.abs(target)===24*input/output)choices.push({input,output});
   a.equal(choices.length,1);
   const {input,output}=choices[0];
   await hit("gear-"+input);await attr("hand",input);await hit("driver");await attr("driver",input);
   await hit("gear-"+output);await attr("hand",output);await hit("output");await attr("output",output);
   if(target<0)await hit("idler");
   await hit("crank");await attr("moving",true);await attr("moving",false);await attr("value",-target);
   a.equal(await spot("take").count(),0);
   a.match(await p.locator("#room-feedback").textContent(),/didn’t carry the mark/);
   await hit("idler");await attr("idler",target>0);
   if(!mobile){
     await hit("crank");await attr("moving",true);
     await hit("out");await where("unplayednote");await use(p.locator("#nav-right"));await where("dutygear");
     await attr("value",0);await attr("latch",false);await attr("driver",input);await attr("output",output);
   }
   await hit("crank");await attr("moving",true);
   await p.waitForFunction(()=>{
     const item=document.querySelector("[data-dg-pointer]"),x=Number(/translate\(([-.\d]+)/.exec(item?.getAttribute("transform"))?.[1]);
     return Math.abs(x-650)>23;
   });
   await shot("gears-in-motion");await attr("latch",true);await attr("value",target);
   await hit("take");await attr("filed",true);
   const ms=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Duty Gear"];});a.ok(ms>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await where("dutygear");
   await attr("filed",true);a.ok(await p.evaluate(ms=>State.get().chapterMs["The Duty Gear"]>=ms,ms));
   await hit("out");await where("unplayednote");await use(p.locator('[data-hs="un-exit"]'));await where("dryingdrop");
   a.deepEqual(errors,[]);console.log("PASS",mode,"real gear and pointer motion, wrong direction, open return and shared save");
 }finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["standard","mouse","phone","key"])await test(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
