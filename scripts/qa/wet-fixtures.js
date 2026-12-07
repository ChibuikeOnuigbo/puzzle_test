"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",capture=process.env.HOUSE17_WET_CAPTURE;
async function assertBathGeometry(page){
 const geometry=await page.evaluate(()=>{
  const root=document.querySelector("[data-enamel-tub]");
  const shell=root.querySelector("[data-enamel-shell]");
  const water=root.querySelector("[data-wet-water] > path");
  const lip=root.querySelector("[data-enamel-near-lip] > path");
  const feet=[...root.querySelectorAll("[data-enamel-foot]")];
  const before=(first,last)=>Boolean(first.compareDocumentPosition(last)&Node.DOCUMENT_POSITION_FOLLOWING);
  const contact=feet.map(foot=>{
    const contact=[...document.querySelectorAll('[data-enamel-contact="'+foot.dataset.enamelFoot+'"]')];
    const footPath=foot.querySelector("path"), bounds=footPath.getBBox();
    const transform=root.getScreenCTM().inverse().multiply(foot.getScreenCTM());
    const toe=new DOMPoint(0,bounds.y+bounds.height).matrixTransform(transform);
    const shadow=contact.find(e=>Math.abs(e.cx.baseVal.value-toe.x)<1);
    return {kind:foot.dataset.enamelFoot,y:toe.y,delta:shadow?Math.abs(shadow.cy.baseVal.value-toe.y):null};
  });
  const point=(x,y)=>Object.assign(root.ownerSVGElement.createSVGPoint(),{x,y});
  return {contact,
    ordering:feet.every(foot=>foot.dataset.enamelFoot==="rear"?before(foot,shell):before(shell,foot))
      &&before(water,lip)&&before(lip,root.querySelector("[data-bath-stopper]")),
    nearEdgeCover:water.isPointInFill(point(660,482))&&lip.isPointInFill(point(660,482)),
    visibleSurface:water.isPointInFill(point(660,470))&&!lip.isPointInFill(point(660,470))};
 });
 a.equal(geometry.ordering,true,"Rear feet behind shell, near lip in front of the water");
 for(const side of ["rear","front"]){
   a.equal(geometry.contact.filter(foot=>foot.kind===side).length,2);
 }
 a.ok(geometry.contact.every(foot=>foot.delta!==null&&foot.delta<.1),"Painted feet meet their own shadows");
 a.ok(geometry.contact.filter(foot=>foot.kind==="front").every(front=>
   geometry.contact.filter(foot=>foot.kind==="rear").every(rear=>front.y-rear.y>5)),
   "Rear feet contact the farther floor plane");
 a.equal(geometry.nearEdgeCover,true,"Near enamel conceals the extreme front of the water");
 a.equal(geometry.visibleSurface,true,"The visible surface remains open inside the lip");
}
async function run(b,profile){
 const {width,height,mobile,reduce}=profile;
 const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:reduce?"reduce":"no-preference"});
 const errors=[],fails=[];p.on("pageerror",e=>errors.push(e.message));
 p.on("response",r=>{if(r.url().includes("/wet-fixtures/")&&!r.ok())fails.push(r.url()+":"+r.status());});
 const use=loc=>mobile?loc.tap():loc.click();
 const tap=id=>use(p.locator('#hotspots [data-hs="'+id+'"]'));
 try{
  await p.goto(url);await use(p.locator("#btn-new"));
  await p.evaluate(()=>{
    Settings.set("quality","high");Settings.set("reducedMotion",false);
    Settings.set("fog",false);Settings.set("tiredness",false);
    State.setRoom("bathroom");Rooms.render();Dialogue.clear();
  });
  const wall=p.locator('[data-wet-material="bath-glaze"]'), floor=p.locator('[data-wet-material="bath-floor"]');
  const tub=p.locator('[data-wet-water="warm-tub"]');
  a.equal(await wall.count(),1);a.equal(await floor.count(),1);
  a.match(await wall.locator("image").getAttribute("href"),/bath-glazed-high\.webp$/);
  a.match(await floor.locator("image").getAttribute("href"),/bath-floor-high\.webp$/);
  a.equal(await tub.getAttribute("data-moving"),String(!reduce));
  a.equal(await tub.locator('g[clip-path="url(#warm-tub-surface)"]').count(),1);
  a.equal(await tub.locator("animateTransform").count(),reduce?0:1);
  a.equal(await p.locator("[data-wet-tub-shadow] ellipse").count(),4);
  await assertBathGeometry(p);
  a.equal(await p.locator('[data-wet-water="still-washbasin"]').count(),1);
  if(!mobile&&capture)await p.screenshot({path:capture+"/01-cast-shadow-and-warm-bath.png",animations:"disabled"});
  await p.evaluate(()=>{Settings.set("quality","medium");Rooms.render();});
  a.match(await floor.locator("image").getAttribute("href"),/bath-floor-medium\.webp$/);
  a.equal(await tub.locator("animateTransform").count(),0);
  await p.evaluate(()=>{Settings.set("quality","low");Rooms.render();});
  a.equal(await wall.count(),0);a.equal(await floor.count(),0);
  await assertBathGeometry(p);
  a.equal(await tub.locator("animateTransform").count(),0);
  a.equal(await p.locator('[data-hs="bflush"]').count(),1);
  await p.evaluate(()=>{
    Settings.set("quality","high");State.setRoom("kitchen");Rooms.render();Dialogue.clear();
  });
  const pool=p.locator('[data-wet-water="kitchen-basin"]');
  a.equal(await pool.count(),0);
  await tap("tap");
  a.equal(await p.evaluate(()=>State.flag("tapOn")),true);
  a.equal(await pool.locator('g[clip-path="url(#sink-live-water)"]').count(),1);
  a.equal(await pool.locator("animate").count(),reduce?0:2);
  if(!mobile&&capture)await p.screenshot({path:capture+"/02-running-kitchen-sink.png",animations:"disabled"});
  await tap("tap");
  a.equal(await pool.count(),0);
  a.equal(await p.evaluate(()=>State.flag("tapOn")),false);
  a.deepEqual(fails,[]);a.deepEqual(errors,[]);
  console.log("PASS "+width+"x"+height+": real wet-wall/floor tier, tub floor contacts, lip depth and source-clipped water, native tap preserved");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 await Promise.all([run(b,{width:1280,height:720,mobile:false,reduce:false}),run(b,{width:360,height:700,mobile:true,reduce:true})]);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
