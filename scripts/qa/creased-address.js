"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs/promises");
const {creasedAddress}=require("../walk/creased-address");
const url=process.env.HOUSE17_QA_URL||"http://localhost:7987",out=process.env.HOUSE17_CREASE_PROOF;
async function test(b,mode,seed){
 const touch=mode==="touch",width=touch?360:1280;
 const p=await b.newPage({viewport:{width,height:touch?790:800},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const ready=id=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const target=id=>p.locator(`#scene-holder>svg>#hotspots [data-hs="${id}"]`);
 const press=async l=>touch?l.tap():mode==="keyboard"?l.press("Enter"):l.click();
 let swipes=0;
 async function swipe(axis,partial=false){
  const track=await p.evaluate(({axis,partial})=>{
   const s=State.flag(CreasedAddress.key),c=CreasedAddress.rails[axis==="x"?s.x:s.y],span=CreasedAddress.side-c;
   const start=axis==="x"?[c+span*.81,3.2]:[3.1,c+span*.81];
   const end=start.map((v,i)=>i===(axis==="x"?0:1)?v-span*(partial?.26:1.02):v);
   const field=document.querySelector("#scene-holder>svg>#layer-front [data-ca-drag-field]");
   const m=field.getScreenCTM();
   return [start,end].map(q=>q&&new DOMPoint(...CreasedAddressArt.xy(...q)).matrixTransform(m).toJSON());
  },{axis,partial});
  const [a0,b0]=track;
  if(touch){
   const c=await p.context().newCDPSession(p);
   await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:a0.x,y:a0.y,id:19}]});
   for(let i=1;i<=8;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:a0.x+(b0.x-a0.x)*i/8,y:a0.y+(b0.y-a0.y)*i/8,id:19}]});
   await c.send("Input.dispatchTouchEvent",{type:partial?"touchCancel":"touchEnd",touchPoints:[]});await c.detach();
  }else{await p.mouse.move(a0.x,a0.y);await p.mouse.down();await p.mouse.move(b0.x,b0.y,{steps:8});await p.mouse.up();}
  await p.waitForTimeout(135);
 }
 const hit=async(_p,id)=>{
  if(["desktop","touch"].includes(mode)&&["crease-foldX","crease-foldY"].includes(id)){
   const axis=id.endsWith("X")?"x":"y",state=()=>p.evaluate(()=>State.flag(CreasedAddress.key)?.folds);
   const before=await state();
   if(swipes===0){await swipe(axis,true);a.equal(await state(),before,"partial motion never commits");}
   await swipe(axis);a.equal(await state(),before^(axis==="x"?1:2));swipes++;return;
  }
  await press(target(id));
  if(["crease-foldX","crease-foldY"].includes(id)&&!touch)await p.waitForTimeout(465);
 };
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await press(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await ready("porch");
  await p.evaluate(({mode,seed})=>{
   if(mode==="legacy")delete State.get().flags.creasedAddressRequired;
   State.get().counts.code=String(seed);State.setFlags({entered:true});
   Settings.set("quality",mode==="touch"?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",mode==="touch");
   if(mode==="standard"){State.setRoom("conservatory");Dialogue.clear();Rooms.render();return;}
   const e=TwoTines.edition(seed),s=TwoTines.fresh();s.seen=3;
   TwoTines.act(e,s,"material",e.material);TwoTines.act(e,s,"slide",e.slot);
   for(let i=0;i<e.phase;i++)TwoTines.act(e,s,"turn",1);
   TwoTines.act(e,s,"strike");TwoTines.act(e,s,"take");State.setFlag(TwoTines.key,s);
   State.setRoom("tinesledger");Dialogue.clear();Rooms.render();
  },{mode,seed});
  if(mode==="standard"){
   a.equal(await target("tines-entry").count(),0);a.equal(await p.evaluate(()=>CreasedAddressRoom.pending()),false);
   await press(target("cback"));await ready("gallery");
  }else{
   a.equal(await p.evaluate(()=>CreasedAddressRoom.pending()),mode!=="legacy");
   const shot=async(_,name)=>{
    if(name==="walk-crease-aligned"){
     a.equal(await p.locator("#scene-holder>svg>#layer-front [data-ca-fold-bits='3']").count(),1);
     a.equal(await p.locator("#scene-holder>svg>#layer-front [data-ca-moving-hole]").count(),3);
     a.equal(await p.locator("#scene-holder>svg>#layer-front [data-ca-seating-peg]").count(),3);
    }
    if(out)await p.screenshot({path:out+"/"+name+"-"+mode+".png"});
   };
   const reload=async(room)=>{await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await press(p.locator("#btn-continue"));await ready(room);};
   await creasedAddress(p,hit,shot,{recovery:true,mid:touch?()=>reload("creasedpress"):null});
   a.equal(await p.evaluate(()=>CreasedAddressRoom.pending()),false);
   a.equal(swipes,["desktop","touch"].includes(mode)?2:0);
   if(touch){await reload("tinesledger");a.ok(await p.evaluate(()=>CreasedAddressRoom.receipt()));}
   a.equal(await p.locator("#scene-holder").getAttribute("data-ca-paper-touch"),null);
   await hit(p,"tines-close-ledger");await ready("tinesbay");
   await hit(p,"tines-back");await ready("conservatory");
   await press(target("cback"));await ready("gallery");
  }
  a.deepEqual(errors,[]);
  console.log("PASS The Creased Address",mode,width,seed,"visible holes, reversible folds, same physical return");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,state:State.flag(CreasedAddress.key)})).catch(()=>null),errors);throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{for(const [m,s] of [["desktop",3030],["keyboard",3047],["touch",3010],["legacy",4021],["standard",3011]])await test(b,m,s);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
