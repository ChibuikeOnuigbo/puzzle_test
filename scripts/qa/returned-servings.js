"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs/promises");
const {returnedServings}=require("../walk/returned-servings");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_SERVINGS_PROOF;
async function test(b,mode,seed){
 const touch=mode==="touch",width=touch?360:1280;
 const p=await b.newPage({viewport:{width,height:touch?790:800},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const ready=id=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const target=id=>p.locator(`#scene-holder>svg>.hotspots [data-hs="${id}"], #scene-holder>svg>#hotspots [data-hs="${id}"]`);
 const press=async l=>touch?l.tap():mode==="keyboard"?l.press("Enter"):l.click();
 const hit=(_p,id)=>press(target(id));
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await press(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await ready("porch");
  await p.evaluate(({mode,seed})=>{
    if(mode==="legacy")delete State.get().flags.returnedServingsRequired;
    State.get().counts.code=String(seed);State.setFlags({entered:true,"lockboxOpen":true,"wash-receipt-filed":true});
    Settings.set("quality",mode==="touch"?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",mode==="touch");
    State.setRoom(mode==="standard"?"kitchen":"stockpantry");Dialogue.clear();Rooms.render();
  },{mode,seed});
  if(mode==="standard"){
   a.equal(await target("stock-entry").count(),0);a.equal(await p.evaluate(()=>ReturnedServingsRoom.pending()),false);
  }else{
   if(mode==="legacy")a.equal(await p.evaluate(()=>ReturnedServingsRoom.pending()),false);
   const shot=async(_,s)=>{if(out)await p.screenshot({path:out+"/"+s+"-"+mode+".png"});};
   const reload=async(room)=>{await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await press(p.locator("#btn-continue"));await ready(room);};
   const still=async(page,name)=>{
     if(name==="walk-servings-on-the-rail"){
       const meals=page.locator("#scene-holder>svg [data-serving-meal]");
       a.equal(await meals.count(),touch?0:3);
       if(!touch){
         const all=await meals.locator("image").evaluateAll(img=>img.map(n=>n.getAttribute("href")));
         a.deepEqual(all,["garden-greens","roll-a","glazed-roast"].map(f=>"art/tableware/"+f+"-high.webp"));
       }
     }
     await shot(page,name);
   };
   await returnedServings(p,hit,still,{wrong:mode!=="legacy",reload:touch?reload:null});
   a.equal(await p.evaluate(()=>ReturnedServingsRoom.pending()),false);
   await hit(p,"stock-wash");await ready("stockwash");
   await hit(p,"stock-pantry");await ready("stockpantry");
   await hit(p,"stock-kitchen");await ready("kitchen");
   if(touch){await reload("kitchen");a.ok(await p.evaluate(()=>ReturnedServingsRoom.receipt()));}
  }
  a.deepEqual(errors,[]);
  console.log("PASS Three Servings Returned",mode,width,"ordinary exits and original meal tally");
 }finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{for(const [m,s] of [["desktop",3000],["keyboard",3817],["touch",3010],["legacy",4021],["standard",3011]])await test(b,m,s);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
