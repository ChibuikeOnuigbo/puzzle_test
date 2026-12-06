"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const E=require("../../src/engine/ErasedFootway"),U=require("../../src/engine/SurveyUnderprint"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_CHALK_FOOTWAY_PROOF;
const here=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
async function run(b,quality,seed,mode){
  const mobile=mode==="touch",active=mode==="mouse",standard=mode==="standard";
  const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:active?"no-preference":"reduce"});
  p.setDefaultTimeout(14000);
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const use=l=>mobile?l.tap():mode==="key"?l.press("Enter"):l.click();
  const h=id=>p.locator('#scene-holder>svg > #hotspots [data-hs="'+id+'"]');
  const go=async(id,to)=>{await use(h(id));await here(p,to);};
  const shots=async n=>{if(out&&active){await p.mouse.move(8,789);await p.screenshot({path:out+"/"+n+".png",animations:"disabled"});}};
  const f=E.session(seed);
  E.act(f,"right");E.act(f,"knock"+f.e.kind);a.equal(E.act(f,"pull"+f.e.kind),"open");
  const t=U.session(seed),positions=[1,2].flatMap(l=>[1,2].flatMap(m=>[1,2].map(r=>[l,m,r]))).find(x=>U.read({...t,s:{positions:x}}).miss<0);
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
    await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here(p,"porch");
    await p.evaluate(({quality,seed,active,positions,standard,initial})=>{
      for(const [k,v] of Object.entries({quality,master:0,reducedMotion:!active,tiredness:false,fog:false}))Settings.set(k,v);
      State.get().counts.code=String(seed);State.setFlag("entered");
      State.setFlag(SurveyUnderprint.key,{positions,opened:true,filed:true});
      State.setFlag(ErasedFootway.key,standard?initial:{...initial,open:false});
      State.setRoom("chalkyard");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{quality,seed,active,positions,standard,initial:f.s});
    a.equal(await h("ef-to-step").count(),0);
    a.equal(await h("chalk-home").count(),1);a.equal(await h("chalk-lift").count(),1);
    if(standard){console.log("PASS Standard isolated with a planted clearance");return;}
    await p.evaluate(initial=>{
      State.setFlag(ErasedFootway.key,initial);
      State.setRoom("underprintstep");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },f.s);
    a.equal(await h("ef-file").count(),1);
    const svg=p.locator("#scene-holder>svg");
    const frame=Object.fromEntries((await svg.locator("#v-ef-to-chalk[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map((n,i)=>[["x","y","width","height"][i],Number(n)]));
    a.deepEqual(verify(frame,{left:91,top:71,right:1189,floor:510}),[]);
    a.equal(await svg.locator('#v-ef-to-chalk [data-receiving-room="chalkyard"] [data-doorway-projection]').count(),1);
    a.equal(await svg.locator("[data-ef-yard-spill]").getAttribute("opacity"),quality==="high"?".98":quality==="medium"?".78":".48");
    await shots("threshold");
    // The new exit is immediate even when the optional tally is not collected.
    await go("ef-to-chalk","chalkyard");
    a.equal(await svg.locator('#v-ef-to-step [data-receiving-room="underprintstep"] [data-doorway-projection]').count(),1);
    const box=await svg.locator("#v-ef-to-step").evaluate(x=>({starts:x.getBBox().y,end:x.getBBox().y+x.getBBox().height}));
    a.ok(box.starts>538&&box.end<720,"new steps are on the solid near bank in front of the existing drain");
    a.equal(await h("chalk-cross").count(),0);
    await shots("near-bank");
    await p.reload();await use(p.locator("#btn-continue"));await here(p,"chalkyard");
    await go("ef-to-step","underprintstep");
    a.equal(await h("ef-file").count(),1);
    await use(h("ef-file"));a.equal(await h("ef-file").count(),0);
    a.equal(await svg.locator('#v-ef-to-chalk [data-receiving-room="chalkyard"] [data-doorway-projection]').count(),1);
    await p.evaluate(()=>State.setFlag("finalOpen",true));
    await go("ef-to-chalk","chalkyard");
    a.equal(await h("ef-to-step").count(),0);
    a.equal(await h("chalk-home").count(),1);
    await p.evaluate(()=>{State.setFlag("finalOpen",false);Rooms.render();});
    await use(h("chalk-lift"));
    a.equal(await h("chalk-place-0").count(),1);a.equal(await h("ef-to-step").count(),1);
    await go("ef-to-step","underprintstep");await go("ef-back","erasedfootway");await go("ef-out","surveyunderprint");
    a.equal(await p.evaluate(()=>State.flag("chalk-yard")?.carry),true);
    console.log("PASS",quality,mode,"two-way near bank, physical framed view, optional tally, normal board state and Continue");
  }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [q,s,m] of [["high",5211,"mouse"],["medium",5217,"key"],["low",5218,"touch"],["low",5212,"standard"]])await run(b,q,s,m);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
