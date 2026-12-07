"use strict";
const assert=require("node:assert/strict"),M=require("../../src/engine/CornerDeposition");
const {visitWitnessLining}=require("./witness-lining");
const moves=["yawLeft","yawRight","rollForward","rollBack"];
function solve(initial,goal){
 const seen=new Set(),frontier=[[initial,[]]];
 for(let i=0;i<frontier.length;i++){
   const [order,path]=frontier[i],k=order.join(",");
   if(seen.has(k))continue;
   seen.add(k);
   if(order[0]===goal[0]&&order[4]===goal[1])return path;
   for(const m of moves)frontier.push([M.turn(order,m),path.concat(m)]);
 }
 throw Error("The witnessed corner cannot be made with this stamp");
}
async function visitCornerDeposition(p,hit,shot=async()=>{},{dryStair=false}={}){
 const tap=id=>hit(p,"corner-"+id);
 const wait=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async r=>{await tap("to-"+r);await wait(r);};
 const forms=sel=>p.locator(sel).evaluateAll(nodes=>nodes.map(n=>+n.dataset.cornerFace));
 await tap("entry");await wait("cornerstudio");
 await go("cornerproof");
 const expected=await forms('#scene-holder>svg [data-corner-rubbing="embossed"] [data-corner-face]');
 assert.equal(expected.length,2,"the original relief itself gives both faces");
 await shot(p,"walk-corner-relief");
 await go("cornerstudio");await go("cornerstock");
 const paper=await p.locator('#scene-holder>svg [data-corner-stock]').last().getAttribute("data-corner-stock");
 await shot(p,"walk-corner-stock");
 await go("cornerstudio");
 const [right,top,front]=await forms('#scene-holder>svg [data-corner-cube] [data-corner-face]');
 const initial=M.all.find(v=>v[0]===front&&v[1]===right&&v[4]===top);
 assert.ok(initial);
 for(const m of solve(initial,expected))await tap(m);
 await tap("paper-"+paper);await tap("press");
 await p.locator("#hotspots [data-hs=corner-keep]").waitFor();await shot(p,"walk-corner-press");
 await tap("keep");
 assert.ok(await p.evaluate(()=>CornerDepositionRoom.receipt()&&State.get().chapterMs["The Corner That Stayed Dry"]>0));
 if(await p.evaluate(()=>WitnessLiningRoom.pending())){
   await go("cornerstock");await visitWitnessLining(p,hit,shot,{dryStair});await go("cornerstudio");
 }
 await go("officegallery");
}
module.exports={visitCornerDeposition};
