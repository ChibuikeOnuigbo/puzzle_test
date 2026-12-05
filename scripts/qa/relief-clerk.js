"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const URL=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const state=()=>State.flag("relief-clerk-v1");
async function run(browser,width,height,mobile,withLetter){
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  const spot=id=>p.locator('#hotspots [data-hs="rel-'+id+'"]');
  const press=loc=>mobile?loc.tap():loc.click();
  const wait=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.getElementById("fader").classList.contains("on"),room);
  const go=async room=>{await press(spot("go-"+room));await wait(room);};
  const close=async()=>{await press(p.getByRole("button",{name:"Close",exact:true}).last());await p.waitForFunction(()=>!Popups.count());};
  const snap=async name=>{
    if(withLetter&&process.env.HOUSE17_RELIEF_CAPTURE)await p.screenshot({path:process.env.HOUSE17_RELIEF_CAPTURE+"/"+name+".png",animations:"disabled"});
  };
  try{
    await p.goto(URL);
    if(withLetter){
      await press(p.locator("#btn-new"));
      await p.evaluate(()=>{State.setFlag("portraitSorted");State.setRoom("linenroom");Rooms.render();});
      assert.equal(await spot("enter").count(),0);await p.reload();
    }
    await press(p.locator("#btn-full-survey"));
    if(withLetter)await press(p.getByRole("button",{name:"New game",exact:true}));
    await p.evaluate(letter=>{
      Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("tiredness",false);
      State.setRoom("linenroom");
      if(letter)State.setFlag("repair-joinery-v1",RepairRoom.restore({
        left:true,right:true,jaw:true,imprint:true,lip:true,fitted:true,pad:true,opened:true,filed:true
      }));
      Rooms.render();Dialogue.clear();
    },withLetter);
    assert.equal(await spot("enter").count(),0);
    await p.evaluate(()=>{State.setFlag("portraitSorted");Rooms.render();});
    assert.equal(await p.locator('#hotspots [data-hs="service"]').count(),1);
    assert.equal(await p.locator('#hotspots [data-hs="backlanding"]').count(),1);
    await press(spot("enter"));await wait("reliefentry");await snap("01-clerk");
    await press(spot("meet"));
    assert.equal(await spot("letter").count(),withLetter?1:0);
    if(withLetter)await press(spot("letter"));
    await go("reliefstock");await press(spot("clips"));await press(spot("cloth"));
    await go("reliefentry");await go("reliefrub");await press(spot("rub"));await snap("02-traces");
    const desc=await p.getByRole("img",{name:/First bay: (Left|Middle|Right) rail/}).getAttribute("aria-label");
    const labels=["Left","Middle","Right"];
    const rails=[...desc.matchAll(/(Left|Middle|Right) rail/g)].map(v=>2-labels.indexOf(v[1]));
    assert.equal(rails.length,2);
    await close();await go("reliefentry");await go("reliefwalk");
    assert.equal(await spot("go-reliefexit").count(),0);
    await press(spot("assemble"));
    async function safe(index){
      await press(spot("mount-"+index));
      const signal=await spot("signal").getAttribute("aria-label");
      const adj=labels.find(l=>signal.includes(l+" rail"));
      assert.equal(adj,index===2?"Middle":labels[index+1]);
      for(let i=0;i<4;i++){
        const watch=await spot("observe").getAttribute("aria-label");
        if(!watch.includes(adj+" rail"))return;
        await press(spot("observe"));
      }
      assert.fail("the next sweeps never cleared the footstep rail");
    }
    await safe(rails[0]);await snap("03-crossing");
    await press(spot("signal"));
    assert.equal(await p.evaluate(state).then(s=>s.clerk),1);
    if(withLetter){
      await press(spot("mount-"+((rails[1]+1)%3)));
      for(let i=0;i<3;i++)await press(spot("signal"));
      assert.equal(await p.evaluate(state).then(s=>s.alarm),3);
      await snap("04-inspector");
      await p.reload();await press(p.locator("#btn-continue"));await wait("reliefwalk");
      assert.equal(await p.evaluate(state).then(s=>s.clerk),1);
      await go("reliefshelter");await press(spot("hide"));await go("reliefwalk");
      assert.equal(await p.evaluate(state).then(s=>s.alarm),0);
    }
    await safe(rails[1]);await press(spot("signal"));
    await go("reliefexit");await snap("05-night-pass");await press(spot("file"));
    const saved=await p.evaluate(state);
    assert.equal(saved.rescued,true);assert.equal(saved.letter,withLetter);
    await go("linenroom");assert.deepEqual(errors,[]);
    console.log("PASS "+width+"x"+height+": six rooms, mirrored traces, actual beams and safe return "+(withLetter?"with letter and jam reload":"without letter")+".");
  }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{await run(b,1280,720,false,true);await run(b,320,568,true,false);await run(b,568,320,true,false);}
finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
