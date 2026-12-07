"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL;
async function play(b,seed,mode){
 const touch=mode==="touch", standard=mode==="standard";
 const page=await b.newPage({viewport:touch?{width:360,height:816}:{width:1280,height:770},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const hit=id=>{const el=page.locator(`#scene-holder [data-hs="${id}"]`);return touch?el.tap():el.press("Enter");};
 const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
 const room=async r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const reload=async r=>{
   await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
   if(touch)await page.locator("#btn-continue").tap();else await page.locator("#btn-continue").press("Enter");
   await room(r);
 };
 const decode=s=>{
   const m=s.match(/Cuts from the left: ([\d, ]+)\. Depths: ([\d, ]+)\. Dark grain at (\d+)\./);
   a.ok(m,s);return [m[1].split(", ").map(Number),m[2].split(", ").map(Number),Number(m[3])];
 };
 const turn=([p,h,g])=>[[...p].reverse().map(x=>200-x),[...h].reverse(),200-g];
 const equals=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 try {
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   const start=page.locator(standard?"#btn-new":"#btn-full-survey");
   if(touch)await start.tap();else await start.press("Enter");
   await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await page.evaluate(seed=>{
     for(const [k,v] of Object.entries({quality:"low",master:0,reducedMotion:true}))Settings.set(k,v);
     State.setFlags({entered:true,act2:true});
     State.get().counts.code=String(seed);State.setRoom("linenroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },seed);
   await room("linenroom");
   if(standard){a.equal(await hs("tally-entry").count(),0);await page.evaluate(()=>Rooms.goto("tallyshelf"));await room("linenroom");console.log("PASS Standard: no tally branch or gated route");return;}
   await hit("tally-entry");await room("tallyshelf");
   const stock=decode(await hs("tally-take").getAttribute("aria-label"));
   await hit("tally-forward");await room("tallybench");
   await hit("tally-clamp");
   await page.getByText("Mara’s half is still in the shelf room.",{exact:true}).waitFor();
   await hit("tally-back");await room("tallyshelf");
   await hit("tally-take");await hit("tally-forward");await room("tallybench");
   const specs=await Promise.all([0,1,2].map(async i=>decode(await hs("tally-"+i).getAttribute("aria-label"))));
   const valid=specs.flatMap((s,i)=>[s,turn(s)].map((x,j)=>equals(stock,x)?[i,j]:null).filter(Boolean));
   a.equal(valid.length,1,"visible cuts and grain identify exactly one oriented foil");
   a.equal(valid[0][1],1,"the matching loose half starts turned away");
   const wrong=specs.findIndex((s,i)=>i!==valid[0][0]&&equals(s.slice(0,2),stock.slice(0,2))||i!==valid[0][0]&&equals(turn(s).slice(0,2),stock.slice(0,2)));
   a.ok(wrong>=0,"a foil that resembles the cuts still has different grain");
   await hit("tally-"+wrong);
   if(!equals(specs[wrong].slice(0,2),stock.slice(0,2)))await hit("tally-turn");
   await hit("tally-clamp");
   await page.getByText("The cuts meet, but the dark grain jumps.",{exact:true}).waitFor();
   a.equal(await page.locator("[data-tally-fitted]").getAttribute("data-tally-fitted"),"false");
   await hit("tally-"+valid[0][0]);
   await hit("tally-clamp");
   await page.getByText("The cut edges don’t meet.",{exact:true}).waitFor();
   await hit("tally-turn");
   await reload("tallybench");
   await hit("tally-clamp");
   a.equal(await page.locator("[data-tally-fitted]").getAttribute("data-tally-fitted"),"true");
   if(process.env.HOUSE17_TALLY_SHOT)await page.screenshot({path:process.env.HOUSE17_TALLY_SHOT});
   await hit("tally-drawer");
   await page.getByRole("dialog",{name:"THE LINEN TALLY"}).waitFor();
   await page.keyboard.press("Escape");await page.getByRole("dialog").waitFor({state:"hidden"});
   await hit("tally-back");await room("tallyshelf");await hit("tally-back");await room("linenroom");
   a.equal(await page.evaluate(()=>State.flag("split-tally").kept),true);
   a.equal(await page.evaluate(()=>State.get().inventory.includes("tally")),false);
   a.deepEqual(errors,[]);
   console.log(`PASS ${mode} seed ${seed}: real rooms, reversible near match, a physical half turn, reload and receipt`);
 }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const x of [[4021,"keyboard"],[4022,"keyboard"],[4023,"touch"],[4021,"standard"]])await play(b,...x);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
