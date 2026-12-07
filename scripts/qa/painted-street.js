"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),{verify}=require("../../src/engine/DoorwayFit");
async function run(b,mode,code){
 const portrait=mode==="portrait",touch=mode==="touch"||portrait,key=mode==="key",std=mode==="standard";
 const viewport=portrait?{width:360,height:780}:touch?{width:850,height:408}:{width:1280,height:720};
 const p=await b.newPage({viewport,hasTouch:touch,isMobile:touch,reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const failures=[];
 p.on("pageerror",e=>failures.push(e.message));
 p.on("console",m=>{if(m.type()==="error")failures.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)failures.push(r.url());});
 const use=el=>touch?el.tap():key?el.press("Enter"):el.click();
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const base=p.locator("#scene-holder>svg"),hs=id=>base.locator(':scope > #hotspots [data-hs="'+id+'"]');
 const click=id=>use(hs("ps-"+id)),feedback=p.locator("#room-feedback");
 const out=process.env.HOUSE17_PAINTED_STREET_OUT;
 const snap=async n=>{if(out){await p.mouse.move(0,0);await p.screenshot({path:out+"/"+mode+"-"+n+".png",animations:"disabled"});}};
 const pos=()=>base.locator(":scope > #layer-mid > #ps-live [data-ps-window]").evaluateAll(nodes=>nodes.map(n=>{
  const left=kind=>n.querySelector("[data-ps-"+kind+"]").firstElementChild.transform.baseVal.getItem(0).matrix.e;
  return {near:left("near"),far:left("far"),say:n.getAttribute("aria-label")};
 }));
 const frame=async id=>{
  const [left,top,right,floor]=(await base.getAttribute("data-door-wall")).split(",").map(Number);
  const [x,y,width,height]=(await base.locator("#v_ps-"+id+">[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(verify({x,y,width,height},{left,top,right,floor}),[]);
 };
 try{
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(std?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,code})=>{
   State.get().counts.code=code;State.setFlag("entered",true);
   Settings.set("quality",mode==="touch"||mode==="portrait"?"low":mode==="key"?"medium":"high");
   Settings.set("reducedMotion",mode!=="mouse");Settings.set("fog",false);Settings.set("master",0);Dialogue.clear();
   State.setRoom("releasecage");Rooms.render();
  },{mode,code});
  await at("releasecage");
  if(std){a.equal(await hs("ps-entry").count(),0);a.deepEqual(failures,[]);return console.log("PASS Standard sees no new passage");}
  await frame("entry");await click("entry");await at("paintedstreet");await frame("back");
  await click("back");await at("releasecage");
  a.equal(await p.evaluate(()=>!!State.flag(ReleaseCage.key)),false);
  await click("entry");await at("paintedstreet");
  if(portrait)await p.locator("#btn-room-zoom").tap();
  a.ok((await pos()).every(o=>o.near===o.far&&o.say.includes("in line")));
  await click("test-0");a.match(await feedback.textContent(),/other end/);
  await p.evaluate(()=>{window.originalStreetDoor=document.querySelector("#scene-holder>svg #v_ps-back");});
  await click("drift-0");const left=await pos();await snap("left");
  await click("test-1");a.match(await feedback.textContent(),/other end/);
  await click("drift-2");const right=await pos();
  a.equal(await p.evaluate(()=>window.originalStreetDoor.isConnected),true);
  const candidate=left.flatMap((l,i)=>l.near-l.far>15&&right[i].near-right[i].far< -15?[i]:[]);
  a.equal(candidate.length,1);const [n]=candidate;
  a.match(left[n].say,/right of the arch/);a.match(right[n].say,/left of the arch/);
  a.ok(left.every((o,i)=>i===n||o.near===o.far));
  a.ok(right.every((o,i)=>i===n||o.near===o.far));
  a.ok(left.every((o,i)=>o.near!==right[i].near));
  await snap("right");await click("test-"+((n+1)%3));a.match(await feedback.textContent(),/painted on one sheet/);
  await click("test-"+n);await p.waitForFunction(()=>State.flag("painted-street")?.kept===true);
  await snap("found");
  await p.evaluate(()=>{State.logTime();State.save();});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("paintedstreet");
  a.ok(await p.evaluate(()=>State.flag("painted-street").kept&&State.get().chapterMs["Outside the Painted Street"]>0));
  await click("back");await at("releasecage");await use(hs("rc-back"));await at("cylinderroom");
  a.deepEqual(failures,[]);
  console.log("PASS",mode,"swept visible parallax, two convincing flat copies, signed order optional and ordinary return; opening",n);
 }catch(err){console.error(mode,failures,await p.evaluate(()=>({room:State.get().room,street:State.flag("painted-street")})).catch(()=>null));throw err;}
 finally{await p.close();}
}
(async()=>{
 const out=process.env.HOUSE17_PAINTED_STREET_OUT;if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const [m,c] of [["mouse","4138"],["touch","5634"],["key","5610"],["portrait","5634"],["standard","4138"]])if(!process.argv[2]||process.argv[2]===m)await run(b,m,c);}
 finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
