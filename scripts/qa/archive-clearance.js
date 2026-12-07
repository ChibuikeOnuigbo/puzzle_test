"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const out=process.env.HOUSE17_CLEARANCE_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function test(browser,width,mode){
 const touch=width<450,quality=touch?"low":mode==="keyboard"?"medium":"high",p=await browser.newPage({viewport:{width,height:touch?660:850},isMobile:touch,hasTouch:touch,reducedMotion:mode==="desktop"?"no-preference":"reduce"}),bad=[];
 const open=p.locator('#hotspots [data-hs="intakeledger"]'),bench=p.locator('[data-workbench="archive"]'),board=bench.locator(".clearance-plate");
 const story=bench.getByRole("status"),stamp=board.getByRole("button",{name:"Stamp the clearance record"});
 const gauge=(i)=>board.locator(`[data-clear-slide="${i}"]`),push=i=>go(board.locator(`[data-slide-gauge="${i}"]`));
 const felt=board.locator("[data-fit-spacer]");
 const go=e=>touch?e.tap():mode==="keyboard"?e.press("Enter"):e.click();
 p.on("pageerror",e=>bad.push(e.message));p.on("response",r=>{if(r.status()>=400)bad.push(r.url()+" "+r.status());});
 const wait=id=>p.waitForFunction(n=>State.get().room===n&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const filled=()=>p.evaluate(()=>!!State.flag("survey-case-archive-0"));
 async function raise(n,v){
   const knob=board.locator(`input[name="${n}"]`);
   if(touch){
     const r=await knob.boundingBox();let x=r.x+7+(r.width-14)*(v-24)/30;
     for(let i=0;i<9;i++){
       await p.touchscreen.tap(x,r.y+r.height/2);
       const at=Number(await knob.inputValue());
       if(at===v)break;
       x=Math.max(r.x+2,Math.min(r.x+r.width-2,x+(v-at)*(r.width-14)/30));
     }
   }else{
     await knob.press("Home");
     for(let i=24;i<v;i++)await knob.press("ArrowRight");
   }
   a.equal(Number(await knob.inputValue()),v,"reachable slider height on "+width+" "+mode);
 }
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await go(p.locator("#btn-full-survey"));await wait("porch");
   await p.evaluate(q=>{
     Settings.set("quality",q); Settings.set("master",0); Settings.set("fog",false);
     State.setFlags({entered:true,roomDeleted_child:true,
       "survey-source-childroom-cdrawings":true,"survey-source-diningroom-shelves":true,"survey-source-servicepassage-board":true});
     State.setRoom("diningroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },quality);
   await go(open);await board.waitFor();
   a.equal(await board.locator("#clear-wood").count(),touch?0:1);
   const dims=await board.evaluate(n=>{
      const root=n.getBoundingClientRect(),bounds=[...n.querySelectorAll("input,button")].map(b=>b.getBoundingClientRect());
      return bounds.every((r,i)=>r.left>=root.left-1&&r.right<=root.right+1&&r.top>=root.top-1&&r.bottom<=root.bottom+1&&
          bounds.slice(i+1).every(o=>Math.min(o.right,r.right)-Math.max(o.left,r.left)<=1||Math.min(o.bottom,r.bottom)-Math.max(o.top,r.top)<=1));
   });
   a.ok(dims,"the rack and knuckles are full-size distinct touch/keyboard targets");
   await go(stamp);a.match(await story.textContent(),/Find the lowest contact/);a.equal(await filled(),false);
   await raise("rail",54);await push(0);a.match(await story.textContent(),/caught/);
   a.equal(await gauge(0).getAttribute("data-clear-at"),"0");
   await raise("rail",37);await push(0);await push(0);
   a.equal(await gauge(0).getAttribute("data-clear-contact"),"false");
   await raise("rail",38);await push(0);await push(0);
   a.equal(await gauge(0).getAttribute("data-clear-contact"),"true");
   await go(stamp);a.match(await story.textContent(),/felt spacer/);
   await raise("equipment",36);await go(felt);await push(1);await push(1);
   a.match(await story.textContent(),/caught/);
   await raise("equipment",33);await push(1);await push(1);
   a.equal(await gauge(1).getAttribute("data-clear-contact"),"true");
   if(out)await bench.screenshot({path:out+"/archive-gauge-"+width+"-"+mode+".png"});
   await go(felt);await go(stamp);a.match(await story.textContent(),/felt spacer/);
   a.equal(await filled(),false);await go(felt);await push(1);await push(1);
   await go(stamp);await go(bench.locator("[data-work-next]"));
   await bench.locator("[data-leaf]").first().waitFor();a.equal(await filled(),true);
   await p.reload();await go(p.locator("#btn-continue"));await wait("diningroom");
   await go(open);await bench.locator("[data-leaf]").first().waitFor();
   a.equal(await filled(),true);a.deepEqual(bad,[]);
   console.log("PASS archive tracks",width,mode,"steel jams, both physical contacts, felt effect and retained result");
 }catch(e){console.error(bad);throw e;}finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await test(b,1280,"desktop");await test(b,1280,"keyboard");await test(b,360,"touch");await test(b,320,"touch");}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
