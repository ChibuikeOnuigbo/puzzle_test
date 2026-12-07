"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),B=require("../../src/engine/ButtonLedger"),
 T=require("../../src/engine/TideCabinet"),F=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",seed=4120;
const rooms=["buttonhooks","buttondesk","underpaintstudio","underpaintglass","turnedplace","lastreply","servicecourt","keeperbolt","keeperback","stockwash","stockpantry","tidecabinet","tidegallery"];
const scope=process.argv.includes("--scope");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
   const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
   const errors=[];p.on("pageerror",e=>errors.push(e.message));
   p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await p.locator("#btn-full-survey").click();await p.waitForFunction(()=>!Rooms.transitioning());
   const scan=await p.evaluate(({scope,rooms,seed,e,t})=>{
     Settings.set("quality","high");Settings.set("reducedMotion",true);Settings.set("fog",false);
     State.setFlag("entered");State.get().counts.code=String(seed);
     State.setFlag("wash-receipt-filed");State.setFlag("lockboxOpen");
     const tines=TwoTines.edition(seed), forged=TwoTines.fresh();
     forged.seen=3;
     TwoTines.act(tines,forged,"material",tines.material);TwoTines.act(tines,forged,"slide",tines.slot);
     for(let i=0;i<tines.phase;i++)TwoTines.act(tines,forged,"turn",1);
     TwoTines.act(tines,forged,"strike");TwoTines.act(tines,forged,"take");State.setFlag(TwoTines.key,forged);
     const address=CreasedAddress.edition(seed);
     State.setFlag(CreasedAddress.key,{...CreasedAddress.fresh(),stock:address.stock,reverse:address.reverse,
       x:address.x,y:address.y,folds:3,pressed:true,filed:true,noticed:true});
     const turntable=ReceivingTurntable.pattern(seed);
     State.setFlag(ReceivingTurntable.key,{...ReceivingTurntable.fresh(),proof:true,
       stop:turntable.trueStop,docked:true,chock:true,spare:turntable.trueRim,room:ReceivingTurntable.alcove});

     State.setFlag("underpaint",{rag:true,lamp:true,glass:true,trace:Underpaint.edition(seed).falseId,wipes:2,filed:true});
     State.setFlag("mile-of-rain",{crossed:true,proof:true});
     State.setFlag("button-ledger",{sleeve:true,placed:true,dials:e.order.map(q=>e.buttons[q]),filed:true});
     State.setFlag("hem-exchange",{guide:true,strip:true,filed:true,at:"entry"});
     State.setFlag("tide-cabinet",{cup:true,bead:true,seated:true,tilt:t,misses:0,filed:true});
     const landing=FixedLanding.session(seed);
     const correct=FixedLanding.taps.flatMap(l=>FixedLanding.taps.flatMap(r=>[false,true].map(b=>[l,r,b])))
       .find(setting=>FixedLanding.levels(...setting).every((v,i)=>Math.abs(v-landing.e.witness[i])<.0001));
     State.setFlag("fixed-landing",{left:correct[0],right:correct[1],bridge:correct[2],open:true,filed:true});
     const interval=BlindInterval.edition(seed);
     State.setFlag("blind-interval",{phase:interval.deck,hold:true,heldAt:interval.gate,pin:interval.pin,crossed:true,filed:true});
     const footfall=ThirdFootfall.edition(seed);
     State.setFlag("third-footfall",{rubbing:true,angle:footfall.turn,printed:true,crossed:true,trail:ThirdFootfall.steps[footfall.route]});
     const quiet=QuietCircuit.edition(seed);
     State.setFlags({quietCircuitRequired:true,"report-witness":true,"quiet-circuit":{saw:true,heard:true,pin:quiet.side,balanced:true}});
     const rookery=FalseRookery.edition(seed);
     State.setFlags({falseRookeryRequired:true,"report-impression":true,"false-rookery":{call:true,orientation:true,notch:rookery.flip,viewed:true,trail:rookery.branch,opened:true}});
     State.setFlags({nameSidingRequired:true,"roster-filed":true});
     const result={rooms:0,missing:[],measured:0,wallFrames:[],ratios:[],projection:0};
     const list=scope?rooms:Object.keys(ROOM_CONFIG);
     for(const r of list){
       State.setRoom(r);Dialogue.clear();Rooms.render();
       const svg=document.querySelector("#scene-holder > svg");
       if(!svg){result.missing.push(r);continue;}
       result.rooms++;
       const wall=svg.dataset.doorWall?.split(",").map(Number);
       const nodes=Array.from(svg.querySelectorAll("[data-door-width],[data-wall-frame],[data-receiving-room]"))
         .filter(p=>!p.closest("[data-doorway-projection]"));
       for(const el of nodes){
         if(el.hasAttribute("data-receiving-room")){result.projection++;continue;}
         const id=el.id||el.parentElement.id||"jamb",frame=el.dataset.wallFrame?.split(",").map(Number);
         const width=frame?.[2]||+el.dataset.doorWidth,height=frame?.[3]||+el.dataset.doorHeight;
         result.measured++;
         if(frame&&wall)result.wallFrames.push({r,id,frame,wall});
         const ratio=width/height;
         if(!Number.isFinite(ratio)||ratio<.36||ratio>.79)result.ratios.push({r,id,width,height,ratio});
       }
     }
     return result;
   },{scope,rooms,seed,e:B.edition(seed),t:T.edition(seed).target.tilt});
   const issues=[];
   for(const {r,id,frame:[x,y,width,height],wall:[left,top,right,floor]} of scan.wallFrames){
     const why=F.verify({x,y,width,height},{left,top,right,floor});
     if(why.length)issues.push({r,id,why});
   }
   a.deepEqual(issues,[]);
   if(!scope){
     const witness=scan.wallFrames.filter(f=>["v_tape-home","v_tape-back","v_tape-console","v_tape-entry"].includes(f.id));
     a.equal(new Set(witness.map(f=>f.id)).size,4,"all four physical Witness Tape apertures are measured");
     a.deepEqual(scan.ratios.filter(f=>f.id.startsWith("v_tape-")),[]);
   }

   a.ok(scan.wallFrames.length>=10,"measure actual touched door frames against full walls");
   a.ok(scan.measured>=scan.wallFrames.length);
   a.deepEqual(errors,[]);
   console.log(JSON.stringify({...scan,issues},null,2));
   if(!scope)a.ok(scan.rooms>=180&&scan.measured>=80,"scan the authored room registry, not just the new rooms");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
