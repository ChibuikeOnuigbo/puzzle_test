"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),Fit=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_HALL_PROOF;
async function run(b,tier,touch){
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const hit=n=>p.locator('#hotspots [data-hs="'+n+'"]');
 const activate=l=>touch?l.tap():tier==="medium"?l.press("Enter"):l.click();
 const ready=r=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(n,r)=>{await activate(hit(n));await ready(r);};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await activate(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning());
   await p.evaluate(t=>{
     Settings.set("quality",t);Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("master",0);
     State.setFlag("entered");State.setFlag("hallLampOn");State.setRoom("hallway");Dialogue.clear();Rooms.render();
   },tier);
   await ready("hallway");
   const root=p.locator("#scene-holder > svg"),stairs=root.locator("#v_stairs"),k=root.locator("#v_kdoor");
   const [left,top,right,floor]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
   const [x,y,width,height]=(await k.getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
   a.equal(await k.locator("[data-hall-sill]").getAttribute("data-hall-sill"),String(floor));
   a.equal(await k.locator('[data-doorway-projection="kitchen"] [id$="-v_stove"]').count(),1);
   a.equal(await k.locator('[data-doorway-projection] [data-hs]').count(),0);
   a.equal(await stairs.locator('[data-doorway-projection="landing"] [id$="-v_lwin"]').count(),1);
   a.equal(await stairs.locator('[data-doorway-projection="landing"] [data-hs]').count(),0);
   a.equal(await stairs.locator("[data-hall-step]").count(),12);
   a.equal(await stairs.locator("[data-hall-rail]").count(),2);
   a.equal(await stairs.locator("[data-stair-grain]").count(),tier==="high"?61:tier==="medium"?24:0);
   const stairGeometry=await stairs.locator("[data-hall-step]").evaluateAll(elements=>{
     const points=n=>n.getAttribute("points").split(/[ ,]+/).filter(Boolean).map(Number);
     return elements.map(el=>[points(el.children[0]),points(el.children[1])]).reverse();
   });
   for(let i=0;i<stairGeometry.length-1;i++){
     const [riser,tread]=stairGeometry[i],[nextRiser]=stairGeometry[i+1];
     a.deepEqual(tread.slice(0,4),[...riser.slice(6,8),...riser.slice(4,6)],"nosing and riser align");
     a.deepEqual(tread.slice(4),[...nextRiser.slice(2,4),...nextRiser.slice(0,2)],"back of one tread meets bottom of the next riser");
     a.ok(Math.abs(riser[2]-riser[0])>Math.abs(nextRiser[2]-nextRiser[0]),"treads contract with distance");
   }
   a.equal(await p.locator('#v_stairs [data-hall-step] polygon').evaluateAll(xs=>xs.every(x=>{const r=x.getBBox();return r.x>0&&r.x+r.width<1280;})),true);
   if(out)await p.screenshot({path:out+"/"+tier+"-"+(touch?"phone":"desktop")+"-hall.png",animations:"disabled"});
   await go("gokitchen","kitchen");await go("goback","hallway");
   await go("goup","landing");
   await go("godown","hallway");
   await p.evaluate(()=>{State.setFlag("act2");State.addItem("ironKey");Rooms.render();});
   await go("udoor","basement");
   a.equal(await p.evaluate(()=>State.flag("basementUnlocked")),true);
   a.deepEqual(errors,[]);
   console.log("PASS "+tier+(touch?" phone":" desktop")+" fitted kitchen frame, 12 real tread/riser seams, landing return and immediate iron key");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const t of ["high","medium","low"])for(const touch of [false,true])await run(b,t,touch);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
