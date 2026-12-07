"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_WINDOW_CAPTURE;
async function run(b,mobile){
 const p=await b.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:360,height:720}:{width:1280,height:720}});
 const errors=[],hits=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("response",r=>{if(r.url().includes("/window-materials/"))hits.push([r.url(),r.status()]);});
 const use=x=>mobile?x.tap():x.click();
 const windowSel=id=>p.locator("#v_"+id);
 async function show(room,q){
   await p.evaluate(({room,q})=>{Settings.set("quality",q);Settings.set("fog",false);State.setRoom(room);Rooms.render();Dialogue.clear();},{room,q});
 }
 async function showAssets(){
   await p.evaluate(async()=>await Promise.all([...document.querySelectorAll("[data-window-finish] image,[data-pane-finish] image")].map(el=>new Promise((ok,fail)=>{
    const i=new Image();i.onload=ok;i.onerror=fail;i.src=el.getAttribute("href");
   }))));
 }
 try{
  await p.goto(url);await use(p.locator("#btn-new"));
  for(const [room,id] of [["kitchen","kwin"],["gallery","gwin"],["study","swin"],["bathroom","bwin"],["frontbedroom","roomwindow"],["westbedroom","roomwindow"]]){
    for(const q of ["high","medium","low"]){
      await show(room,q);
      const w=windowSel(id),outer=w.locator("[data-window-finish]"),pane=w.locator("[data-pane-finish]");
      a.equal(await outer.count(),q==="low"?0:1);
      a.equal(await pane.count(),q==="low"?0:(room==="kitchen"||room.endsWith("bedroom")?2:1));
      if(q!=="low"){
        a.match(await outer.locator("image").getAttribute("href"),new RegExp("grain-"+q+"\\.webp$"));
        await showAssets();
        if(room==="kitchen"||room.endsWith("bedroom"))a.equal(await w.locator("[data-door-leaf] [data-pane-finish]").count(),1);
      }
      if(q==="high"&&out&&!mobile&&["kitchen","bathroom","frontbedroom"].includes(room))
        await p.screenshot({path:out+"/"+room+"-window.png",animations:"disabled"});
    }
  }
  await show("kitchen","high");
  await use(p.locator('#hotspots [data-hs="kwin"]'));
  a.equal(await windowSel("kwin").getAttribute("data-prop-state"),"open");
  a.equal(await windowSel("kwin").locator("[data-door-leaf] [data-pane-finish]").count(),1);
  await use(p.locator('#hotspots [data-hs="kwin"]'));
  a.equal(await windowSel("kwin").getAttribute("data-prop-state"),"closed");
  a.ok(hits.some(([s])=>s.includes("grain-high")));
  a.ok(hits.some(([s])=>s.includes("glass-medium")));
  a.ok(hits.every(([,status])=>status<400));
  a.deepEqual(errors,[]);
  console.log("PASS "+(mobile?"phone":"desktop")+": six live windows, H/M/L and mounted pane with real sash");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false);await run(b,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
