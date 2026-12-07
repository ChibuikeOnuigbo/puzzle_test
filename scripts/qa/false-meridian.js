"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const F=require("../../src/engine/FalseMeridian"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_MERIDIAN_PROOF;
const waitRoom=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
async function run(b,quality,seed,mode){
 const mobile=mode==="touch",standard=mode==="standard",active=mode==="mouse";
 const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:active?"no-preference":"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>mobile?l.tap():mode==="key"?l.press("Enter"):l.click();
 const h=id=>p.locator('#scene-holder [data-hs="fm-'+id+'"]');
 const svg=p.locator("#scene-holder>svg[data-false-meridian]");
 const go=async(id,to)=>{await use(h(id));await waitRoom(p,to);};
 const settled=()=>p.waitForFunction(()=>document.querySelector("#scene-holder>svg")?.dataset.fmMoving==="false");
 const bits=()=>svg.evaluate(n=>[Number(n.dataset.fmLeft),Number(n.dataset.fmRight),n.dataset.fmPole==="true"]);
 const dial=async(id)=>{await use(h(id));await settled();};
 const needleAngles=data=>data.map(x=>Number(/rotate\(([-0-9.]+)/.exec(x)[1])*Math.PI/180);
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await waitRoom(p,"porch");
   await p.evaluate(({quality,seed,active})=>{
     for(const [k,v] of Object.entries({quality,master:0,reducedMotion:!active,tiredness:false,fog:false}))Settings.set(k,v);
     State.setFlag("entered");State.get().counts.code=String(seed);
     State.setRoom("sillwitness");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{quality,seed,active});
   a.equal(await h("in").count(),0);
   await p.evaluate(()=>{State.setFlag(GreenSill.key,{shifted:true,braced:true,filed:true});Rooms.render();});
   if(standard){a.equal(await h("in").count(),0);return;}
   await go("in",F.room);
   const roomFrame=(await svg.locator("[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
   const [x,y,width,height]=roomFrame;
   a.deepEqual(verify({x,y,width,height},{left:105,top:77,right:1174,floor:505}),[]);
   a.equal(await svg.locator('[data-receiving-room="sillwitness"]').count(),1);
   a.equal(await svg.locator("[data-fm-wood-grain]").count(),quality==="low"?0:1);
   a.deepEqual(await bits(),[0,0,false]);await use(h("press"));
   a.match(await p.locator("#room-feedback").textContent(),/pointing off/);
   if(active){
     const needles=svg.locator("[data-fm-needle]");
     const transforms=()=>needles.evaluateAll(list=>list.map(n=>n.getAttribute("transform")));
     const initial=await transforms();
     await use(h("left"));
     await p.waitForFunction(initial=>document.querySelector("#scene-holder>svg").dataset.fmMoving==="true"&&
       [...document.querySelectorAll("#scene-holder [data-fm-needle]")].some((n,i)=>n.getAttribute("transform")!==initial[i]),initial);
     // Turn back with the ordinary key, before a partially translated magnet settles.
     await h("out").press("Enter");await waitRoom(p,F.home);await go("in",F.room);
     a.deepEqual(await bits(),[0,0,false],"an unfinished slide cannot save a partial position");
   }
   const target=needleAngles(await svg.locator("[data-fm-mark]").evaluateAll(list=>list.map(n=>n.getAttribute("transform"))));
   const candidates=F.rails.flatMap(l=>F.rails.flatMap(r=>[false,true].map(k=>[l,r,k])))
     .filter(guess=>F.angles(...guess).every((v,i)=>F.gap(v,target[i])<.009));
   a.equal(candidates.length,1,"the visible bezel scratches have one setting");
   const [l,r,k]=candidates[0];
   for(const [id,v]of [["left",l],["right",r]])for(let j=0;j<(v===1?1:2);j++)await dial(id);
   if(k)await dial("pole");
   a.deepEqual(await bits(),[l,r,k]);
   const seen=needleAngles(await svg.locator("[data-fm-needle]").evaluateAll(list=>list.map(n=>n.getAttribute("transform"))));
   a.ok(seen.every((v,i)=>F.gap(v,target[i])<.001));
   for(const [,n,m]of [...(await svg.locator("[data-fm-reading]").getAttribute("aria-label")).matchAll(/needle at (\d+) degrees, mark at (\d+)/g)])a.equal(n,m);
   if(out){await p.mouse.move(5,792);await p.screenshot({path:out+"/"+quality+"-needles.png",animations:"disabled"});}
   await use(h("press"));a.equal(await svg.getAttribute("data-fm-latch"),"true");
   await use(h("take"));a.equal(await svg.getAttribute("data-fm-filed"),"true");
   await p.reload();await use(p.locator("#btn-continue"));await waitRoom(p,F.room);
   a.equal(await svg.getAttribute("data-fm-filed"),"true");
   await go("out",F.home);await use(p.locator('#scene-holder [data-hs="sill-return"]'));await waitRoom(p,"greensill");
   console.log("PASS",quality,mode,"environmental scratches, live needles, safe retry, persistent receipt and old exits");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,"high",5206,"mouse");await run(b,"medium",5211,"key");await run(b,"low",5215,"touch");await run(b,"low",5216,"standard");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
