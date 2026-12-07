"use strict";
// The fixture starts at a reachable chapter entrance, not at the porch.
// After that single setup it performs all actions through actual hotspots
// and obtains answers from the visible plates, never from saved flags.
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),D=require("../../src/engine/StitchedPlan"),W=require("../../src/engine/WaitingPlatform");
async function visit(p,mode){
 const native=mode==="native",touch=mode==="touch",key=mode==="key";
 const use=h=>touch?h.tap():key?h.press("Enter"):h.click();
 const base=p.locator("#scene-holder>svg"),hs=id=>base.locator(':scope > #hotspots [data-hs="'+id+'"]');
 const click=id=>use(hs(id)),w=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:15000,polling:35});
 const at=r=>w(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const travel=async(id,r)=>{await click(id);await at(r);};
 const flag=k=>p.evaluate(k=>State.flag(k),k);
 const close=()=>touch?p.getByRole("button",{name:"Close",exact:true}).tap():p.keyboard.press("Escape");
 const book=[];
 async function mark(label) {
  book.push({label,room:await p.evaluate(()=>State.get().room),ms:await p.evaluate(()=>State.get().playMs)});
 }
 const eq=(x,y)=>String(x)===String(y);
 await at("casefreight");
 a.equal(await flag("third-landing"),undefined);
 await travel("sp-entry","plancloset");
 await travel("sp-forward","stitchtable");
 const pegs=await base.locator(":scope > #layer-mid #v_sp-bed [data-plan-peg]").evaluateAll(ns=>ns.map(n=>n.dataset.cell.split(",").map(Number)));
 a.equal(pegs.length,6);
 // Try the visible marked placements and turn to match. The model here
 // only maps strip holes in the authored local coordinate frame.
 for(let i=0;i<3;i++){
  await click("sp-piece-"+i);
  const candidates=[];
  for(let r=0;r<4;r++)for(let x=0;x<D.W;x++)for(let y=0;y<D.H;y++){
   const pose={x,y,r};if(D.stamp(i,pose).marks.every((v,k)=>eq(v,pegs[i*2+k])))candidates.push(pose);
  }
  a.equal(candidates.length,1);
  const want=candidates[0];
  const actual=await base.locator(":scope > #layer-mid #v_sp-piece-"+i+" > rect").evaluateAll((nodes,i)=>
   nodes.filter(el=>el.getAttribute("width")==="20"&&el.getAttribute("height")==="20").map(el=>[(+el.getAttribute("x")-821)/22,(+el.getAttribute("y")-210-i*99)/22]),i);
  const shape=cells=>cells.map(String).sort().join(";");
  const rot=D.shapes[i].findIndex(f=>shape(f.cells)===shape(actual));
  a.ok(rot>=0,"the visible strip shows one of four real poses");
  for(let j=0;j<(want.r-rot+4)%4;j++)await click("sp-turn");
  await click("sp-put-"+want.x+"-"+want.y);
 }
 await click("sp-press");
 await click("sp-take");await close();
 a.equal((await flag("stitched-plan")).kept,true);
 await click("bp-open");await travel("bp-entry","behindreturns");
 await click("bp-fold");await travel("bp-clock","northclock");
 a.equal(await hs("wp-entry").count(),0);
 await travel("bp-from-clock","behindreturns");await travel("ot-entry","returnbench");await mark("Stitched Plan and recorder shortcut");
 const browns=ns=>ns.map(e=>e.getAttribute("fill")==="#3b3229"),
   golds=ns=>ns.map(e=>e.getAttribute("fill")==="#ffdc84");
 const die=await base.locator(":scope > #layer-mid [data-real-die] ellipse").evaluateAll(browns);
 a.equal(die.filter(Boolean).length,3);
 await click("ot-lamp");
 let pick=-1;
 for(let i=0;i<3;i++){
  await click("ot-seat-"+i);
  const stamp=await base.locator(":scope > #layer-mid [data-ticket-cut] ellipse").evaluateAll(golds);
  if(stamp.length===die.length&&eq(stamp,die)){pick=i;break;}
 }
 a.ok(pick>=0);await click("ot-recover");await p.getByText("ONE RETURN",{exact:true}).waitFor();await close();
 await travel("ot-back","behindreturns");await travel("bp-clock","northclock");
 await click("wp-turn");await travel("wp-entry","waitplatform");
 await w(()=>window.__waitingPlatform?.x!==undefined);
 const get=()=>p.evaluate(()=>window.__waitingPlatform);
 if(native){
  await click("wp-world");
  const pane=p.locator(".bell-walk"),d=firstPerson(p,pane,"__waitingPlatform",{eye:1.56});
  await d.canvas.waitFor();await d.look(1.42,2.99,1.05);
  await w(()=>window.__waitingPlatform?.frozen===true);
  await d.advance("z",-.62);
  await d.interact({...W.latch(W.fresh({})),label:"Slide the iron privacy screen"});
  await w(()=>window.__waitingPlatform?.stops===1);
  // The conductor runs in real time. Avoid taking benchmark photos here.
  for(const [axis,value] of [["x",1.40],["z",1.98],["x",2.35]])await d.advance(axis,value,{sprint:true});
  await d.look(2.56,2.82,1.22);
  await w(()=>window.__waitingPlatform?.focus==="take");
  await p.keyboard.press("KeyE");
  await w(()=>window.__waitingPlatform?.kept);
  const prior=(await get()).catchCount;
  await d.look(2.55,3.73,1.56);
  await w(prior=>window.__waitingPlatform?.catchCount>prior&&window.__waitingPlatform?.kept,prior);
  await p.getByRole("button",{name:"Room view",exact:true}).click();
 }else{
  const hop=async i=>{await click("wp-pad-"+i);await w(({x,z})=>Math.hypot(x-window.__waitingPlatform?.x,z-window.__waitingPlatform?.z)<.072,W.pads[i]);};
  await hop(5);await click("wp-slide");await w(()=>window.__waitingPlatform?.stops===1);
  await hop(4);await click("wp-take");await w(()=>window.__waitingPlatform?.kept);
  await hop(5);await hop(0);
 }
 await mark("Original ticket and waiting platform");
 await travel("wp-back","northclock");
 await travel("bp-from-clock","behindreturns");await travel("ot-entry","returnbench");
 await travel("wx-entry","cylinderroom");
 await click("wx-thread");
 const groove=await base.locator('[data-wax-grooves]').getAttribute("aria-label");
 const feed=["close","middle","wide"].findIndex(c=>groove.includes(c));
 a.ok(feed>=0);await click("wx-gear-"+feed);
 const tip=await hs("wx-tip").getAttribute("aria-label");
 if(tip.startsWith("Fine")!==groove.includes("fine"))await click("wx-tip");
 await click("wx-play");
 const traces=async place=>base.locator(":scope > #layer-mid [data-wax-"+place+"]").evaluateAll(ns=>ns.map(n=>!!n.querySelector("path")));
 const [carbon,original]=await Promise.all([traces("copy"),traces("original")]);
 const insertion=carbon.flatMap((n,i)=>n&&!original[i]?[i]:[]);
 a.equal(insertion.length,1);
 await click("wx-cut-"+insertion[0]);await p.getByText("THE UNCUT RECORDING",{exact:true}).waitFor();await close();
 await travel("rc-entry","releasecage");
 const label=await base.locator(":scope > #hotspots .rc-evidence").getAttribute("aria-label");
 const [,load,height]=label.match(/in the cage: (\d)\..+ is (\d+) marks above/).map(Number);
 await click("rc-route-"+load);await click("rc-wind");
 await w(y=>document.querySelector("#scene-holder>svg [data-rc-cage]")?.getAttribute("transform")==="translate(0 "+(-y)+")",height);
 await click("rc-tray");await p.getByText("THE RELEASE ORDER",{exact:true}).waitFor();await close();
 await mark("Uncut recording and release order");
 await travel("rc-back","cylinderroom");await travel("wx-back","returnbench");await travel("ot-back","behindreturns");
 await travel("bp-back","stitchtable");await travel("sp-back","plancloset");await travel("sp-back","casefreight");
 a.ok((await flag("release-cage")).kept);a.equal(await flag("third-landing"),undefined);
 await mark("Original freight return");
 return book;
}
async function run(b,mode){
 const touch=mode==="touch",key=mode==="key",p=await b.newPage({viewport:touch?{width:840,height:404}:{width:1280,height:760},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("response",e=>{if(e.status()>=400)errors.push(e.url());});
 p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 try{
  await p.addInitScript(()=>{window.__QA__=true;});
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});
  const btn=p.locator("#btn-full-survey");await (key?btn.press("Enter"):touch?btn.tap():btn.click());
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await p.evaluate(touch=>{
   State.get().counts.code="4112";State.setFlag("entered",true);
   State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
   const {start,back,rest}=UnplayedNote.edition("4112");
   State.setFlag("unplayed-note",{start,back,rest,open:true,filed:true});
   State.setRoom("casefreight");Settings.set("quality",touch?"low":"high");
   Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   Dialogue.clear();Rooms.render();
  },touch);
  const book=await visit(p,mode);
  a.deepEqual(errors,[]);
  console.log("PASS rail continuity",mode,"scoped seeded entrance, known answers, no completion flags granted",JSON.stringify(book));
 }catch(e){console.error("rail failure",mode,errors,await p.evaluate(()=>({room:State.get().room,platform:window.__waitingPlatform,cue:document.querySelector("[data-bell-view-cue]")?.textContent})).catch(()=>null));throw e;}
 finally{await p.close();}
}
if(require.main===module)(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const m of ["native","touch","key"])if(!process.argv[2]||process.argv[2]===m)await run(b,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={visit};
