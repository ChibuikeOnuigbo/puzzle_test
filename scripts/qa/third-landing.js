"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),D=require("../../src/engine/ThirdLanding");
const base=process.env.HOUSE17_QA_URL,output=process.env.HOUSE17_LANDING_OUT;
async function play(b,mode){
 const touch=mode==="phone",flat=mode==="fallback",std=mode==="standard",right=mode==="right",seed=right?2138:touch?8322:2136;
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1120,height:680},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const pane=p.locator(".bell-walk"),d=firstPerson(p,pane,"__thirdLanding",{touch,eye:1.58,pitchLimits:[-1.12,1.02],touchSteps:4,directTap:true});
 const hs=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="tl-'+id+'"]');
 const use=id=>d.use(hs(id));
 const at=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const state=()=>p.evaluate(()=>State.flag("third-landing"));
 const shot=async name=>{if(output){await p.mouse.move(2,2);await p.screenshot({path:output+"/"+mode+"-"+name+".png"});}};
 async function aim(o){
  await d.look(o.x,o.z,o.y);
  await d.wait(k=>window.__thirdLanding?.focus===k,o.id);
 }
 async function examine(){
  if(touch)await d.use(pane.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
 }
 try{
  await p.addInitScript(flat=>{
   window.__QA__=true;
   if(flat){const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...params){return kind.includes("webgl")?null:get.call(this,kind,...params);};}
  },flat);
  await p.goto(base);await p.locator("#loader").waitFor({state:"hidden"});
  await d.use(p.locator(std?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,seed})=>{
   State.setFlag("entered",true);State.get().counts.code=String(seed);
   State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
   const {start,back,rest}=UnplayedNote.edition(seed);
   State.setFlag("unplayed-note",{start,back,rest,open:true,filed:true});
   Settings.set("quality",mode==="phone"?"low":"high");Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",true);
   State.setRoom("tubeend");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{mode,seed});
  await at("tubeend");
  if(std){a.equal(await hs("entry").count(),0);a.deepEqual(errors,[]);return console.log("PASS independent Standard chapter");}
  await use("entry");await at("thirdlanding");
  a.equal(await p.evaluate(()=>!!State.flag("speaking-tube")?.kept),false,"the ordinary passage does not ask for the preceding order");
  const label=await p.locator("#scene-holder>svg [data-case-emboss]").first().getAttribute("data-case-emboss");
  await shot("desk");await use("forward");await at("casefreight");
  if(flat){
   await use("world");await pane.waitFor({state:"hidden"});
   const cases=await p.locator("#scene-holder>svg>#layer-mid>[id^=v_tl-case] [data-case-emboss]").evaluateAll(nodes=>nodes.map(n=>n.dataset.caseEmboss));
   a.equal(cases.length,3);const fit=cases.indexOf(label);a.ok(fit>=0);await use("case-"+((fit+1)%3));a.equal((await state())?.tag,undefined);
   await use("case-"+fit);a.equal((await state()).tag,fit);await use("back");await at("thirdlanding");
  }else{
   const clueTarget=D.edition(seed).target;
   a.equal(clueTarget,right?2:0);
   await use("world");await d.canvas.waitFor();await d.wait(()=>window.__thirdLanding);
   a.equal(await pane.evaluate(n=>{
    const body=n.closest(".popup-body").getBoundingClientRect();
    return [...n.querySelectorAll(".bell-walk-tools button")].every(b=>{
     const r=b.getBoundingClientRect();return r.bottom<=body.bottom+.5&&r.top>=body.top-.5;
    });
   }),true,"movement, crouch and sprint controls do not clip behind the modal footer");
   // Reach the collision face by real walking, then hold against it.
   // On slow GPUs a fixed wall-time press may never reach the test face.
   if(!touch){
    await d.advance("x",-.33);await d.look(-.33,.1);
    await d.hold(()=>window.__thirdLanding?.z> -1.27);
    await p.keyboard.down("KeyW");
    try{await p.waitForTimeout(660);}finally{await p.keyboard.up("KeyW");}
    const blocked=await d.state();
    a.ok(blocked.z < -1.09 && blocked.z > -1.35,"the rack physically stops walking before its leading face");
    await d.advance("x",-1.33);
   }
   await d.advance("z",2.52);await d.advance("x",right?2.53:-2.63);await aim(D.targets[clueTarget]);await examine();
   await d.wait(k=>window.__thirdLanding?.tag===k,clueTarget);a.equal((await state()).tag,clueTarget);
   const npc=(await d.state()).actor.position;
   await d.look(npc.x,npc.z,1.08);await d.wait(()=>window.__thirdLanding.actor.frozen);
   const held=(await d.state()).actor.position;
   await p.waitForTimeout(340);a.deepEqual((await d.state()).actor.position,held);
   await shot("held-in-light");
   if(right){await d.use(p.getByRole("button",{name:"Room view",exact:true}));await at("casefreight");await use("back");}
   else {
   await d.look(-4.8,2.52,.07);
   await d.wait(()=>["creep","quickening"].includes(window.__thirdLanding?.pace));
   if(!touch){
    await d.wait(()=>window.__thirdLanding?.pace==="quickening");
    await d.wait(()=>window.__thirdLanding?.catchCount===1);
    a.ok((await d.state()).z< -2.9);
   }
   if(touch){
    await d.use(p.getByRole("button",{name:"Room view",exact:true}));await at("casefreight");
    await use("back");
   }else{
    await aim(D.door);await examine();
   }
   }
   await at("thirdlanding");
  }
  const kept=await state();a.equal(kept.kept,false);await use("file");
  await p.getByText("they’ll know where we kept it",{exact:false}).waitFor();await p.keyboard.press("Escape");await at("thirdlanding");
  a.equal((await state()).kept,true);
  await p.evaluate(()=>{State.logTime();State.save();});await p.reload();
  await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-continue"));await at("thirdlanding");
  a.equal((await state()).kept,true);
  a.ok(await p.evaluate(()=>State.get().chapterMs["The Third Landing"]>0));
  await use("back");await at("tubeend");
  a.deepEqual(errors,[]);
  console.log("PASS",mode,"physical marks, ordinary entrance, recovered slip and protected return"+(flat?" without WebGL":", movement and freeze in the actual native walk"));
 }catch(e){console.error({mode,pose:await d.state().catch(()=>null),saved:await state().catch(()=>null),errors});throw e;}
 finally{await p.close();}
}
(async()=>{
 if(output)fs.mkdirSync(output,{recursive:true});
 for(const m of ["desktop","phone","right","fallback","standard"])if(!process.argv[2]||process.argv[2]===m){
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try{await play(b,m);}finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
