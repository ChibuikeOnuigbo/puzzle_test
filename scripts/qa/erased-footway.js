"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const F=require("../../src/engine/ErasedFootway"),U=require("../../src/engine/SurveyUnderprint"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_FOOTWAY_PROOF;
const waitRoom=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
async function run(b,quality,seed,mode){
  const mobile=mode==="touch",active=mode==="mouse",standard=mode==="standard";
  const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:active?"no-preference":"reduce"});
  p.setDefaultTimeout(14000);
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const use=l=>mobile?l.tap():mode==="key"?l.press("Enter"):l.click();
  const h=id=>p.locator('#scene-holder>svg > #hotspots [data-hs="'+id+'"]');
  const svg=p.locator("#scene-holder>svg[data-erased-footway]");
  const go=async(id,to)=>{await use(h(id));await waitRoom(p,to);};
  const shots=async n=>{if(out&&active){await p.mouse.move(8,789);await p.screenshot({path:out+"/"+n+".png",animations:"disabled"});}};
  const sides=()=>svg.locator("#ef-props [data-ef-slit]").evaluateAll(nodes=>nodes.filter(q=>!q.closest("[data-doorway-projection]")).map(n=>n.dataset.efClear==="true"));
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
    await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await waitRoom(p,"porch");
    const positions=(()=>{const t=U.session(seed);return [1,2].flatMap(l=>[1,2].flatMap(m=>[1,2].map(r=>[l,m,r]))).find(x=>U.read({...t,s:{positions:x}}).miss<0);})();
    await p.evaluate(({quality,seed,active,positions,standard})=>{
      for(const [k,v] of Object.entries({quality,master:0,reducedMotion:!active,tiredness:false,fog:false}))Settings.set(k,v);
      State.get().counts.code=String(seed);State.setFlag("entered");State.setFlag(SurveyUnderprint.key,{positions,opened:true,filed:standard});
      State.setRoom("surveyunderprint");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{quality,seed,active,positions,standard});
    a.equal(await h("ef-entry").count(),0);
    if(standard){console.log("PASS Standard isolated even with a planted proof");return;}
    await use(h("up-take"));await go("ef-entry",F.room);
    a.equal(await h("ef-in").count(),0);
    if(quality!=="low"){
      const src=await svg.locator('#ef-grain image').getAttribute("href");
      a.equal(await p.evaluate(async s=>{const i=new Image();i.src=s;await i.decode();return i.naturalWidth;},src),quality==="high"?608:304);
    }else a.equal(await svg.locator("#ef-grain").count(),0);
    await use(h("ef-pull0"));a.match(await p.locator("#room-feedback").textContent(),/holds/);
    const back=svg.locator('#v-ef-out [data-receiving-room="surveyunderprint"]');
    a.equal(await back.count(),1);
    const left=await sides();
    await use(h("ef-right"));const right=await sides();
    a.equal(left.filter((s,i)=>s!==right[i]).length,1);
    a.equal(await svg.getAttribute("data-ef-views"),"3");
    a.equal(await back.count(),1);
    await shots("chalk-position");
    const candidates=left.map((x,i)=>x&&right[i]?i:null).filter(x=>x!==null);
    a.equal(candidates.length,2);
    let correct;
    for(const i of candidates){
      await use(h("ef-knock"+i));
      const rings=Number(await svg.getAttribute("data-ef-rings"));
      a.ok([1,2].includes(rings));
      if(rings===2){correct=i;
        if(active){
          await p.waitForFunction(i=>{
            const q=document.querySelector(`#scene-holder>svg [data-ef-chain="${i}"]`);
            return q&&!q.getAttribute("transform").startsWith("rotate(0.00")&&
              Number(document.querySelector("#scene-holder>svg")?.dataset.efPulse)>.47;
          },i);
        }else a.match(await svg.locator(`#ef-props [data-ef-chain="${i}"]`).getAttribute("transform"),/^rotate\(0\.00/);
        a.match(await p.locator("#room-feedback").textContent(),/Two returns/);
        await shots("yard-reply");
      }else{
        await use(h("ef-pull"+i));
        a.equal(await h("ef-in").count(),0);
      }
    }
    a.ok(Number.isInteger(correct));
    await p.reload();await use(p.locator("#btn-continue"));await waitRoom(p,F.room);
    a.equal(await svg.getAttribute("data-ef-views"),"3");
    a.equal(await svg.getAttribute("data-ef-rings"),null);
    await use(h("ef-pull"+correct));
    const frame=Object.fromEntries((await svg.locator("#v-ef-in[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map((n,i)=>[["x","y","width","height"][i],Number(n)]));
    a.deepEqual(verify(frame,{left:91,top:71,right:1189,floor:510}),[]);
    a.equal(await svg.locator('[data-receiving-room="underprintstep"]').count(),1);
    await go("ef-in",F.yard);
    a.equal(await svg.getAttribute("data-erased-footway"),"step");
    await shots("yard-step");
    await use(h("ef-file"));a.equal(await svg.getAttribute("data-ef-filed"),"true");
    a.equal(await svg.locator('#v-ef-back [data-receiving-room="erasedfootway"]').count(),1);
    await p.reload();await use(p.locator("#btn-continue"));await waitRoom(p,F.yard);
    a.equal(await svg.getAttribute("data-ef-filed"),"true");
    a.match(await p.evaluate(()=>ErasedFootwayRoom.journal()),/yard was waiting/);
    await go("ef-back",F.room);await go("ef-out",F.home);await go("up-out","falsemeridian");
    console.log("PASS",quality,mode,"parallax occlusion, visible return pulses, impossible early pulls, saved evidence, traversable porch and ordinary exits");
  }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [q,s,m] of [["high",5211,"mouse"],["medium",5217,"key"],["low",5218,"touch"],["low",5212,"standard"]])await run(b,q,s,m);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
