"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs"),{firstPerson}=require("./first-person-driver"),B=require("../../src/engine/BorrowedOutline");
const uri=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_OUTLINE3D_OUT;
const options=seed=>{
 const e=B.edition(seed),all=[];
 for(const i of [0,1])for(let j=0;j<B.slabs.length;j++)for(const low of [false,true])
  if(B.match(B.restore({slot:j,mask:1<<i,low},e),e))all.push({i,j,low});
 a.equal(all.length,1);return all[0];
};
async function play(browser,mode){
 const phone=mode==="phone",fallback=mode==="fallback",seed=phone?23:14,sol=options(seed);
 const p=await browser.newPage({viewport:phone?{width:800,height:400}:{width:1280,height:760},isMobile:phone,hasTouch:phone,reducedMotion:"reduce"});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
 if(fallback)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...args){return /webgl/i.test(n)?null:get.call(this,n,...args);};});
 const use=n=>phone?n.tap():n.click(),hs=id=>p.locator(`#hotspots [data-hs="${id}"]`);
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:18000,polling:30});
 const at=id=>wait(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 try{
  await p.goto(uri+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,phone})=>{
   window.__QA__=true;State.setFlag("entered",true);State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});Settings.set("quality",phone?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   State.setRoom("unplayednote");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,phone});
  await at("unplayednote");await use(p.locator("#nav-left"));await at("outlineward");
  await use(hs("ol-world"));
  if(fallback){
   await wait(()=>document.querySelector("#room-feedback")?.textContent.includes("illustrated"));
   a.equal(await p.locator(".bell-walk-popup").count(),0);
   a.equal(await hs("ol-step-0").count(),1);await use(hs("ol-out"));await at("unplayednote");
   a.deepEqual(errs,[]);console.log("PASS no WebGL: original screen and return");return;
  }
  const b=p.locator(".bell-walk-popup"), f=firstPerson(p,b,"__outlineWalk",{eye:1.59,variableEye:true,pitchLimits:[-1.04,1.04],touch:phone,directTap:phone,timeout:25000});
  await f.canvas.waitFor();await wait(()=>window.__outlineWalk?.mask===3);
  a.equal(await b.locator("[data-bell-toggle]").count(),0);
  a.doesNotMatch(await f.canvas.getAttribute("aria-label"),/Press F/);
  await p.keyboard.press("KeyF");
  a.equal((await f.state()).lamp,false);
  if(phone){
   await wait(()=>{
    const walk=document.querySelector(".bell-walk-popup [data-bell-move=up]");
    const pic=document.querySelector(".bell-walk-popup canvas");
    if(!walk||!pic)return false;
    const r=walk.getBoundingClientRect(),v=pic.getBoundingClientRect();
    return document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)?.closest("button")===walk&&
      Math.abs(v.width/v.height-pic.width/pic.height)<.035&&r.bottom<innerHeight;
   });
  }
  const shot=async n=>{if(out)await p.screenshot({path:out+"/"+mode+"-"+n+".png"});};
  await shot("both-lanterns");
  const other=1-sol.i,l=B.lamps[other];
  await f.advance("z",1.31);
  await f.advance("x",Math.sign(l.x)*.36);
  await f.interact({x:l.x-Math.sign(l.x)*.16,y:.92,z:l.z+.17,label:"Close the "+(other?"right":"left")+" lantern"});
  await wait(m=>window.__outlineWalk?.mask===m,1<<sol.i);
  if(sol.low){
    await f.advance("z",1.37);await f.advance("x",-2.15);
    await f.interact({x:-2.63,y:.76,z:1.36,label:"Duck below the low rail"});
    await wait(()=>window.__outlineWalk?.low===true);
  }
  const tile=B.slabs[sol.j];
  // Approach the front row from the aisle. From the lantern side,
  // a straight line can hit a solid lantern foot before the target.
  const approach=tile.z===B.slabs[0].z?tile.z+.57:tile.z-.57;
  if(approach>tile.z)await f.advance("z",approach);
  await f.advance("x",tile.x);
  await f.advance("z",approach);
  await f.interact({x:tile.x,y:.31,z:tile.z,label:"Set my feet on this slab"});
  await wait(()=>window.__outlineWalk?.open===true);
  const act=await f.state();
  a.ok(Math.hypot(act.x-tile.x,act.z-tile.z)<.13);
  await f.look(0,4.42,1.4);
  a.ok(await f.canvas.evaluate(n=>+n.dataset.dynamicUploaded>5));
  await shot("shadow-and-tray");
  await f.advance("x",.11);await f.advance("z",3.55);
  await f.interact({x:.12,y:.86,z:4.10,label:"Take the paper from the released tray"});
  await wait(()=>window.__outlineWalk?.filed===true);
  a.ok(await p.evaluate(()=>State.flag("borrowed-outline")?.filed));
  await f.advance("z",3.45);
  await f.advance("x",3.09);
  await f.advance("z",3.65);
  await f.interact({x:3.35,y:1.11,z:3.67,label:"Enter the stencil bay"});
  await at("outlinemount");
  await use(hs("ol-back"));await at("outlineward");
  a.equal(await hs("ol-ticket").count(),0);
  a.deepEqual(errs,[]);console.log("PASS",mode,"native projection, walkable tiles, real tray, ordinary door and shared receipt");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const x of process.argv[2]?[process.argv[2]]:["desktop","phone","fallback"])await play(b,x);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
