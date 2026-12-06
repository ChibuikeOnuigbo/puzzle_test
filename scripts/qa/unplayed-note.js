"use strict";
const assert=require("node:assert/strict"),{mkdirSync}=require("node:fs"),{chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_NOTE_PROOF;
const labels=["triangle","circle","diamond"],mod=x=>(x+5)%5;
async function test(b,mode){
 const phone=mode==="phone",key=mode==="key",standard=mode==="standard";
 const p=await b.newPage({viewport:phone?{width:360,height:800}:{width:1280,height:800},isMobile:phone,hasTouch:phone,reducedMotion:"reduce",
   ...(out&&mode==="mouse"&&process.env.HOUSE17_NOTE_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(String(e)));p.on("console",c=>{if(c.type()==="error")errors.push(c.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>phone?l.tap():key?l.press("Enter"):l.click();
 const spot=id=>p.locator('#hotspots [data-hs="un-'+id+'"]');
 const hit=id=>use(spot(id));
 const stage=p.locator("#scene-holder>svg");
 const where=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const attr=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector("#scene-holder>svg")?.getAttribute("data-un-"+k)===v,[k,String(v)]);
 const shot=async id=>{if(out&&mode!=="key")await p.screenshot({path:out+"/"+mode+"-"+id+".png"});};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await where("porch");
   await p.evaluate(({seed,mode})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="key"?"medium":"high");Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.get().counts.code=String(seed);
     State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:false});
     State.setRoom("dryingdrop");Rooms.render();Game.refreshHUD();
   },{seed:phone?4178:key?4511:4163,mode});
   await where("dryingdrop");assert.equal(await spot("enter").count(),0);
   await use(p.locator('[data-hs="drying-send"]'));
   if(standard){
     assert.equal(await spot("enter").count(),0);await p.evaluate(()=>Rooms.goto("unplayednote"));await where("dryingdrop");
     assert.deepEqual(errors,[]);return;
   }
   await p.evaluate(()=>Dialogue.clear());
   const descriptor=await p.locator("#un-original-strip").getAttribute("aria-label");
   const score=descriptor.split(": ")[1].split(", ").map(n=>labels.indexOf(n)),rest=score.indexOf(-1);
   assert.equal(score.length,5);assert.ok(rest>0&&rest<4);
   assert.equal(await p.locator("[data-doorway-projection=unplayednote]").count(),1);
   const [x,y,width,height]=(await p.locator("#un-forward-door").getAttribute("data-wall-frame")).split(",").map(Number);
   assert.deepEqual(verify({x,y,width,height},{left:96,top:68,right:1184,floor:418}),[]);
   await shot("original-strip");
   await hit("enter");await where("unplayednote");await attr("playing",false);
   assert.equal(await p.locator('#scene-holder #un-grain image').count(),phone?0:1);
   assert.equal(await spot("take").count(),0);
   await hit("exit");await where("dryingdrop");
   await hit("enter");await where("unplayednote");
   const drum=[];
   for(let i=0;i<5;i++){
     const n=(await spot("start-"+i).getAttribute("aria-label")).split(": ")[1];
     drum.push(labels.indexOf(n));
   }
   assert.ok(drum.every(n=>n>=0));
   const correct=[];
   for(let start=0;start<5;start++)for(const back of [false,true]){
     if(score.every((v,i)=>v===-1||v===drum[mod(start+(back?-i:i))]))correct.push({start,back});
   }
   assert.equal(correct.length,1);
   await p.evaluate(()=>{window.reeds=[];AudioM.barrelReed=n=>window.reeds.push(n);});
   if(!phone){
     await hit("crank");await attr("playing",true);await hit("stop");await attr("playing",false);
     await hit("crank");await attr("playing",false);
     assert.equal(await spot("take").count(),0);
     assert.match(await p.locator("#room-feedback").textContent(),/stays down/);
   }
   const {start,back}=correct[0];
   await hit("start-"+start);await attr("start",start);
   if(back)await hit("end");await attr("back",back);
   await hit("felt-"+rest);await attr("rest",rest);
   await p.evaluate(()=>window.reeds=[]);
   await hit("crank");await attr("beat",rest);await attr("note",-1);await shot("silent-beat");
   await attr("open",true);assert.deepEqual(await p.evaluate(()=>window.reeds),score.filter(n=>n!==-1));
   await hit("take");await attr("filed",true);
   assert.match(await p.evaluate(()=>UnplayedNoteRoom.journal()),/blank is a deliberate rest/);
   const ms=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Unplayed Note"];});
   assert.ok(ms>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));
   await where("unplayednote");await attr("filed",true);
   assert.ok(await p.evaluate(ms=>State.get().chapterMs["The Unplayed Note"]>=ms,ms));
   await hit("exit");await where("dryingdrop");await use(p.locator('[data-hs="drying-return"]'));await where("dryingservice");
   assert.deepEqual(errors,[]);
   console.log("PASS",mode,"visible strip and pins, deliberate silence, reed order, Continue and original exit");
 }finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["standard","mouse","phone","key"])await test(b,mode);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
