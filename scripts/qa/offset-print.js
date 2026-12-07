"use strict";
const a=require("node:assert/strict"), {mkdirSync}=require("node:fs"), {join}=require("node:path");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000", out=process.env.HOUSE17_OFFSET_PROOF;
const [home,bay,view]=["foldstair","offsetprint","offsetwindow"];
async function visit(browser,n,input,standard=false){
 const touch=input==="touch", capture=!!out&&n===0&&input==="mouse"&&!standard;
 const viewport=touch?{width:360,height:800}:{width:1280,height:800};
 const p=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,reducedMotion:capture?"no-preference":"reduce",
   ...(capture?{recordVideo:{dir:out,size:viewport}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(11000);
 const use=loc=>touch?loc.tap():input==="key"?loc.press("Enter"):loc.click();
 const spot=id=>p.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
 const hit=id=>use(spot(id));
 const here=id=>p.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await here(to);};
 const reload=async id=>{await p.reload();await use(p.locator("#btn-continue"));await here(id);};
 const progress=()=>p.evaluate(()=>OffsetPrint.state(State.flag(OffsetPrint.key)));
 const close=async()=>{await use(p.getByRole("button",{name:"Close",exact:true}));
   await p.locator(".popup-overlay").last().waitFor({state:"hidden"});};
 const shot=async tag=>{
   if(!capture)return;
   await p.evaluate(()=>document.activeElement?.blur?.());
   await p.mouse.move(10,798);
   await p.waitForTimeout(375);
   await p.screenshot({path:join(out,tag+".png")});
 };
 const candidates=()=>p.evaluate(()=>{
   const witness=Number(document.querySelector("[data-offset-witness-x]").dataset.offsetWitnessX);
   return [...document.querySelectorAll("[data-offset-pin]")].flatMap(node=>
     Math.abs(Number(node.dataset.offsetX)-witness)<1?[Number(node.dataset.offsetPin)]:[]);
 });
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
   await p.evaluate(({n,touch,capture})=>{
     for(const [k,v] of Object.entries({reducedMotion:!capture,fog:false,tiredness:false,master:0,quality:touch?"low":"high"}))Settings.set(k,v);
     State.get().counts.code=String(3600+n);
     State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
   },{n,touch,capture});
   await go("door","hallway");a.equal(await p.evaluate(()=>State.hasItem("houseKey")),false);
   await p.evaluate(()=>{
     for(const k of ["annexProof","blank-track-filed","signalReturnComplete","basementPower","basementUnlocked","annexVaultOpen"])State.setFlag(k);
     State.setFlag("blank-track-phase","accepted");State.setFlag("fold-stair-phase","open");
     State.setRoom("foldstair");Rooms.render();Game.refreshHUD();
   });
   await here(home);
   a.equal(await spot("offset-entry").count(),0);
   await p.evaluate(()=>Rooms.goto("offsetprint"));await here(home);
   if(standard){
     await p.evaluate(()=>{State.setFlag("fold-stair-filed");Rooms.render();Rooms.goto("offsetprint");});
     await here(home);a.equal(await spot("offset-entry").count(),0);
     a.deepEqual(errors,[]);return;
   }
   await hit("fold-banister");await p.getByRole("dialog",{name:"THE TENANTS’ STAIR"}).waitFor();
   await close();
   const opening=p.locator('[data-doorway-projection="offsetprint"]');
   a.equal(await opening.count(),1);
   a.equal(await opening.locator("[data-offset-pin]").count(),3);
   a.equal(await opening.locator(".hotspot").count(),0);
   await shot("stair-threshold");await go("offset-entry",bay);await shot("offset-left-view");
   await p.evaluate(()=>Rooms.goto("offsetwindow"));await here(bay);
   const left=await candidates();a.equal(left.length,2);
   await hit("offset-print");a.match(await p.locator("#room-feedback").innerText(),/platen is empty/);
   await hit("offset-right");await shot("offset-right-view");
   const right=await candidates();a.equal(right.length,2);
   const only=right.filter(i=>left.includes(i));a.equal(only.length,1);
   const decoy=right.find(i=>!left.includes(i));
   if(!capture){
     await reload(bay);a.equal((await progress()).side,1);
     await hit("offset-read");
     const detail=p.getByRole("dialog",{name:"THE WITNESS HAIRLINE"});
     const named=await p.evaluate(right=>right.map(i=>OffsetPrint.shapes[i]),right);
     for(const name of named)a.match(await detail.innerText(),new RegExp(name,"i"));
     await close();
   }
   await hit("offset-pin-"+decoy);await hit("offset-print");
   a.match(await p.locator("#room-feedback").innerText(),/carrier springs loose/);
   a.equal((await progress()).seat,null);
   if(!capture){await go("offset-out",home);await go("offset-entry",bay);}
   await hit("offset-pin-"+only[0]);if(!capture)await reload(bay);
   a.equal((await progress()).seat,only[0]);await hit("offset-print");a.equal((await progress()).filed,true);
   a.equal(await p.locator('[data-doorway-projection="offsetwindow"]').count(),1);
   await go("offset-view",view);await shot("offset-window");
   await hit("offset-record");a.equal((await progress()).met,true);
   if(!capture)await reload(view);
   a.equal((await progress()).met,true);
   if(!capture)a.equal(await p.locator("#v_offset-window animateTransform").count(),0);
   a.match(await p.evaluate(()=>OffsetRoom.journal()),/training copy/);
   a.ok(await p.evaluate(()=>State.get().chapterMs["The Offset Print"]>0));
   await go("offset-back",bay);await go("offset-out",home);await go("fold-court","foldcourt");
   a.deepEqual(errors,[]);
   console.log("PASS",n,input,"two sightlines, rejected decoy, recorded original, save and Fold Court return");
 }finally{
   await p.close();
   if(capture)console.log("RECORD",await p.video().path());
 }
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{
   for(const [n,input] of [[0,"mouse"],[1,"mouse"],[2,"touch"],[3,"touch"],[4,"key"],[5,"key"]])await visit(browser,n,input);
   await visit(browser,0,"mouse",true);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
