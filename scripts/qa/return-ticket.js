"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_TICKET_OUT;
async function run(b,mode,seed){
 const touch=mode==="touch",key=mode==="key",standard=mode==="standard",portrait=mode==="portrait";
 const size=touch?{width:840,height:380}:portrait?{width:360,height:790}:{width:1280,height:720};
 const p=await b.newPage({viewport:size,isMobile:touch||portrait,hasTouch:touch||portrait,reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>touch||portrait?l.tap():key?l.press("Enter"):l.click();
 const root=p.locator("#scene-holder > svg");
 const hs=(id)=>root.locator(':scope > #hotspots [data-hs="'+id+'"]');
 const click=id=>use(hs(id));
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const shot=async n=>{if(out){await p.mouse.move(1,1);await p.screenshot({path:out+"/"+mode+"-"+n+".png"});}};
 const status=()=>p.evaluate(()=>ReturnTicketRoom.state());
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,mode})=>{
   State.get().counts.code=String(seed);
   State.setFlag("entered",true);
   const ed=StitchedPlan.edition(seed),s=StitchedPlan.state({},ed);
   s.poses=ed.target.map(x=>({...x}));s.rot=s.poses.map(x=>x.r);s.ink=true;s.kept=true;
   State.setFlag(StitchedPlan.key,s);
   State.setFlag(BlindPassage.key,{open:true,swing:false,witness:false});
   Settings.set("quality",["touch","portrait"].includes(mode)?"low":mode==="key"?"medium":"high");
   Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   State.setRoom(mode==="standard"?"northclock":"behindreturns");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,mode});
  if(standard){
   await at("northclock");a.equal(await hs("bp-from-clock").count(),0);
   a.equal(await p.evaluate(()=>BlindPassageRoom.linked("behindreturns","returnbench")),false);
   a.deepEqual(errors,[]);return console.log("PASS Standard offers no checking bench");
  }
  await at("behindreturns");
  a.equal(await p.evaluate(()=>!!State.flag(BlindPassage.key).witness),false);
  const [pl,pt,pr,pf]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
  const [px,py,pw,ph]=(await root.locator("#v_ot-entry > [data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(verify({x:px,y:py,width:pw,height:ph},{left:pl,top:pt,right:pr,floor:pf}),[]);
  a.equal(await hs("bp-clock").count(),0);
  await click("ot-entry");await at("returnbench");
  const [left,top,right,floor]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
  const [x,y,width,height]=(await root.locator("#v_ot-back > [data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(verify({x,y,width,height},{left,top,right,floor}),[]);
  await p.evaluate(()=>window.fixedReturnDoor=document.querySelector("#scene-holder>svg #v_ot-back"));
  await click("ot-recover");a.match(await p.locator("#room-feedback").textContent(),/Nothing is seated/);
  if(portrait){await p.locator("#btn-room-zoom").tap();await p.locator("#stage.room-zoomed").waitFor();}
  const forward=await root.locator(":scope > #layer-mid [data-real-die] ellipse").evaluateAll(ns=>ns.map(n=>n.getAttribute("fill")==="#3b3229"));
  a.equal(forward.filter(Boolean).length,3);
  for(let index=0;index<3;index++){
   const printed=await root.locator('#v_ot-seat-'+index+' [data-printed-dot] ellipse').evaluateAll(es=>es.map(n=>n.getAttribute("fill")+n.getAttribute("stroke")));
   a.equal(new Set(printed).size,1,"all six printed marks hide the holes in unlit stock");
  }
  await shot("unlit");
  await click("ot-seat-0");await click("ot-recover");a.match(await p.locator("#room-feedback").textContent(),/can’t see/);
  await click("ot-lamp");
  if(key) a.equal(await p.evaluate(()=>document.activeElement.dataset.hs),"ot-lamp");
  let good=-1,bad=-1;
  for(let i=0;i<3;i++){
   if(i)await click("ot-seat-"+i);
   const lit=await root.locator(":scope > #layer-mid [data-ticket-cut] ellipse").evaluateAll(ns=>ns.map(n=>n.getAttribute("fill")==="#ffdc84"));
   a.equal(lit.filter(Boolean).length,3);
   if(lit.every((x,j)=>x===forward[j]))good=i;else bad=i;
   a.match(await root.getByRole("img",{name:/Die openings/}).getAttribute("aria-label"),/Light through/);
  }
  a.notEqual(good,-1);a.notEqual(bad,-1);
  if((await status()).card!==bad)await click("ot-seat-"+bad);
  await click("ot-recover");a.match(await p.locator("#room-feedback").textContent(),/Ink where/);
  a.deepEqual(await status(),{lit:true,card:bad,filed:false});
  await click("ot-seat-"+bad);a.equal((await status()).card,null);
  await click("ot-seat-"+good);await shot("under-lamp");
  a.equal(await p.evaluate(()=>window.fixedReturnDoor.isConnected),true);
  if(portrait)await p.locator("#btn-room-zoom").tap();
  await click("ot-back");await at("behindreturns");
  await click("bp-fold");await click("bp-clock");await at("northclock");
  await click("bp-from-clock");await at("behindreturns");
  await click("ot-entry");await at("returnbench");
  a.deepEqual(await status(),{lit:true,card:good,filed:false});
  if(portrait)await p.locator("#btn-room-zoom").tap();
  await click("ot-recover");await p.getByText("ONE RETURN",{exact:true}).waitFor();
  await p.keyboard.press("Escape");await p.evaluate(()=>{State.logTime();State.save();});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("returnbench");
  a.equal((await status()).filed,true);
  a.ok(await p.evaluate(()=>State.get().chapterMs["The Original Return"]>0));
  await click("ot-back");await at("behindreturns");await click("bp-back");await at("stitchtable");
  a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"physical openings and original ticket; both passage exits, save and Continue");
 }catch(e){console.error({mode,errors,room:await p.evaluate(()=>State.get().room).catch(()=>null)});throw e;}
 finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const [m,i] of [["mouse",1222],["touch",6417],["key",8227],["portrait",4219],["standard",6]])
  if(!process.argv[2]||process.argv[2]===m)await run(b,m,i);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
