"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const key="printmaker-survey";
async function run(b,width,seed){
 const touch=width<600,p=await b.newPage({viewport:{width,height:790},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"}),err=[];
 p.setDefaultTimeout(12000);
 p.on("pageerror",x=>err.push(x.message));p.on("console",x=>{if(x.type()==="error")err.push(x.text());});
 const use=x=>touch?x.tap():x.press("Enter");
 const hs=x=>p.locator('#scene-holder .hotspot[data-hs="pm-'+x+'"]'),hit=x=>use(hs(x));
 const wait=r=>p.waitForFunction(expected=>State.get().room===expected&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async r=>{await hit("to-"+r);await wait(r==="home"?"absump":"pm"+r);};
 const close=()=>p.keyboard.press("Escape");
 const bench=p.locator("[data-pm-bench]");
 const bands=["dry","wet","hold"],names=["notched square","double arch","split circle"];
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await use(p.locator("#btn-full-survey"));
  await p.evaluate(seed=>{
   Object.entries({master:0,reducedMotion:true,tiredness:false,fog:false}).forEach(([k,v])=>Settings.set(k,v));
   State.setFlag("entered");State.setFlag("act2");State.setFlag("echo-joint",{proof:true,secured:true});
   State.setFlag("aperture-ward",{filed:true,opened:true});State.setFlag("absent-caller",{recorded:true,latched:true});
   State.get().counts.code=String(seed);State.setRoom("absump");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },seed);
  await hit("enter");await wait("pmstair");
  await go("ledger");await hit("pin");
  const upperClue=p.locator('[data-pm-clue="pin"]');
  await use(upperClue.locator("summary"));
  const q=await upperClue.locator("details").innerText();
  const start=names.findIndex(x=>q.includes(x)),rev=q.includes("Reverse direction");a.ok(start>=0);await close();
  await go("plate");await hit("drain");
  const lowerClue=p.locator('[data-pm-clue="drain"]');
  await use(lowerClue.locator("summary"));
  const m=(await lowerClue.locator("details").innerText()).match(/(\d+) drain cuts? for the upper press\. (\d+) round punch/);
  a.ok(m);await close();await hit("linen");
  await go("gantry");await go("atelier");await hit("roller");await hit("join");await go("gantry");
  const upper=(start+(rev?-1:1)*Number(m[1])+3)%3,lower=(upper+Number(m[2]))%3;
  const slot=i=>use(bench.locator('[data-pm-bank="'+bands[i]+'"]'));
  const tilt=()=>use(bench.locator("[data-pm-lamp]"));
  await hit("bench");await slot(upper);a.match(await bench.locator("[role=status]").innerText(),/tilt the lamp/);
  await tilt();for(let i=0;i<3;i++)await slot((upper+1)%3);
  a.match(await bench.locator("[role=status]").innerText(),/Release it/);
  await close();await p.reload();await use(p.locator("#btn-continue"));await wait("pmgantry");
  a.equal(await p.evaluate(k=>State.flag(k).held,key),true);
  await go("atelier");await hit("unjam");await go("gantry");await hit("bench");await tilt();await slot(upper);
  await go(bands[upper]);await hit("imprint");
  if(upper!==2)await go("hold");
  await go("gantry");await go("plate");a.equal(await hs("to-archive").count(),0);
  await hit("bench");await tilt();await slot(lower);await go(bands[lower]);await hit("imprint");
  if(lower!==2)await go("hold");
  await go("gantry");await go("plate");await go("archive");await hit("record");await hit("seal");
  a.equal(await p.evaluate(k=>State.flag(k).sealed,key),true);
  await go("plate");await go("ledger");await go("stair");await go("home");
  a.deepEqual(err,[]);
  console.log("PASS Printmaker",width,seed,"both forms, physical route changes, detour after jam, completed record");
 }catch(e){console.error(await p.evaluate(k=>({room:State.get().room,state:State.flag(k),text:document.body.innerText.slice(-300)}),key),err);throw e;}
 finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 for(const row of [[1280,4516],[360,5502],[320,1123]])await run(b,...row);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
