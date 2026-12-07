"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver");
const F=require("../../src/engine/ApronCollider"),S=require("../../src/engine/PromptSignal");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_SCREENS_OUT;
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const counts=[];
 try{
  for(const quality of ["low","medium","high"]){
   const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"}),errors=[];
   p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
   const ready=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-full-survey").click();await ready("porch");
   await p.evaluate(({quality,e})=>{
    window.__QA__=true;const seed=7936;State.get().counts.code="7936";
    Settings.set("quality",quality);Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("fog",false);
    const l=GalleryPlan.create(seed);State.setFlag("audience-gallery",{subject:l.subject,moved:true,read:true});
    const seen=[0,0,0,0];seen[e.dry]=3;State.setFlag(PrompterPitSpace.key,{seed,covered:e.felt,seen,done:true,kept:true});
    State.setRoom("ghostapron");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{quality,e:S.edition(7936)});await ready("ghostapron");
   const mesh=await p.evaluate(quality=>{
    const w=ApronPlay.fresh(7936),b=GhostApronArt.mesh(quality).buildMesh(w);
    let tris=0,paint=0;ApronMesh.stage(w.case.t,quality,(_,v,k,p)=>{if(k==="registered obstacle"){tris+=v.length-2;if(p)paint+=v.length-2;}});
    return {geometry:b.pos.length/9,colors:b.color.length/9,tris,paint};
   },quality);
   a.equal(mesh.geometry,mesh.colors);
   if(quality==="low")a.equal(mesh.paint,0);else a.ok(mesh.paint>560);
   counts.push(mesh);
   await p.locator('#scene-holder>svg [data-hs="ga-world"]').click();
   const panel=p.locator(".bell-walk-popup"),driver=firstPerson(p,panel,"__apronScreen", {eye:1.54,pitchLimits:[-1.23,1.19]});
   await p.evaluate(()=>Object.defineProperty(window,"__apronScreen",{configurable:true,get:()=>window.__apron?.v}));
   await driver.canvas.waitFor();
   if(out){
    await driver.look(F.solids[5][0],-.57,1.15);
    await p.mouse.move(1,1);await p.screenshot({path:out+"/screen-aisle-"+quality+".png"});
   }
   await driver.advance("x",-1.65);await driver.advance("z",-.97);
   await driver.look(F.solids[5][0],-.57,1.15);
   const pos=await driver.state();
   a.ok(Math.abs(pos.x+1.65)<.115&&Math.abs(pos.z+.97)<.115);
   if(out){
    await p.mouse.move(1,1);await p.screenshot({path:out+"/screen-"+quality+".png"});
    await driver.look(-.7,-.40,.91);
    await p.screenshot({path:out+"/screen-side-"+quality+".png"});
   }
   a.ok(Number(await driver.canvas.getAttribute("data-held-torch"))>0);
   a.deepEqual(errors,[]);await p.close();
  }
  a.ok(counts[2].paint>counts[1].paint&&counts[1].geometry>counts[0].geometry);
  console.log("PASS actual native apron surfaces Low, Medium and High; mounted torch and modeled bounds",JSON.stringify(counts));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
