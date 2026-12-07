"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const {washReceiptRoute}=require("../walk/wash-receipt-route");
async function play(b,mode){
 const touch=mode==="touch", keys=mode==="keys";
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=e=>touch?e.tap():keys?e.press("Enter"):e.click();
 const hs=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+id+'"]');
 const hit=id=>use(hs(id));
 const close=()=>use(p.getByRole("button",{name:"Close",exact:true}));
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await hit(id);await at(r);};
 const stock=()=>p.evaluate(()=>({opened:!!State.flag("lockboxOpen"),key:State.hasItem("studyKey"),
  filed:!!WashReceipt.get("filed"),spent:!!State.flag("studyUnlocked"),counted:["bread","apples"].map(x=>!!State.flag("clue_"+x))}));
 const wheel=(i,d)=>p.locator(`[data-stock-wheel="${i}"][aria-valuenow="${d}"]`);
 async function combination(code){
  for(let i=0;i<code.length;i++){
   const roller=p.getByRole("spinbutton",{name:"Wheel "+(i+1)});
   let old=Number(await roller.getAttribute("aria-valuenow"));
   while (old!==code[i]){
    if(keys)await roller.press("ArrowUp");else await use(roller);
    old=(old+1)%10;await wheel(i,old).waitFor();
   }
  }
  await use(p.getByRole("button",{name:"Try the combination"}));
 }
 try{
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await at("porch");await hit("pot2");await go("door","hallway");
  await go("gokitchen","kitchen");
  a.equal(await p.evaluate(()=>WashReceipt.required()),false);
  a.equal(await p.evaluate(()=>WashReceipt.objective()),null);
  if(mode==="mouse"){
   await washReceiptRoute(p);
   a.deepEqual(await stock(),{opened:false,key:false,filed:true,spent:false,counted:[false,false]});
  }
  await hit("list");
  const order=await p.locator(".shopping-list li").allTextContents();
  a.deepEqual(order,["milk","bread","apples","batteries"]);
  await close();await hit("fridge");await hit("drawer");
  const token={milk:"milk",bread:"loaf",apples:"apple",batteries:"battery"};
  const answer=await Promise.all(order.map(label=>p.locator(`#scene-holder>svg [data-count-item="${token[label]}"]`).count()));
  a.ok(answer.every(n=>n>0&&n<10));
  a.deepEqual((await stock()).counted,[false,false],"visible stock silhouettes require no receipt or click");
  await hit("lockbox");
  await combination([1,...answer.slice(1)]);
  a.match(await p.locator(".keypad-lock [role=status]").innerText(),/code did not fit/);
  a.equal((await stock()).opened,false);
  await combination(answer);await p.locator('[data-key-in-lockbox]').waitFor();await hit("lockbox");
  a.deepEqual(await stock(),{opened:true,key:true,filed:mode==="mouse",spent:false,counted:[false,false]});
  if(touch){
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));
   await at("kitchen");a.equal((await stock()).key,true);
  }
  await go("goback","hallway");await go("goup","landing");await go("gostudy","study");
  a.deepEqual(await stock(),{opened:true,key:false,filed:mode==="mouse",spent:true,counted:[false,false]});
  if(keys){
   await go("sback","landing");await go("godown","hallway");await go("gokitchen","kitchen");
   await hs("stock-entry").waitFor();a.equal(await p.evaluate(()=>WashReceipt.pending()),true);
   await washReceiptRoute(p);
   a.deepEqual(await stock(),{opened:true,key:false,filed:true,spent:true,counted:[false,false]});
  }
  a.deepEqual(errors,[]);
  console.log("PASS",mode,"actual four visible stock counts, retry, ordinary Study key; Washhouse does not gate it");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const m of ["mouse","keys","touch"])await play(b,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
