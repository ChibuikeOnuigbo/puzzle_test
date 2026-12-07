"use strict";
const a=require("node:assert/strict");
const capacity=[3,2,2,3],throat=3;
const press=(board,e)=>board[e.from].slice(-e.count).reverse();
function solve(input,target) {
 const key=b=>b.map(l=>l.join(",")).join("|"),start=key(input),seen=new Set([start]),q=[[input,[]]];
 for(let i=0;i<q.length;i++){
   const [board,trail]=q[i];
   if(!board[3].length&&board[0].join()===target.join())return trail;
   for(const r of [0,1,2])for(const count of [1,2])for(const [from,to] of [[r,throat],[throat,r]]){
      if(count===2&&(from===1||to===1))continue;
      if(board[from].length<count||board[to].length+count>capacity[to])continue;
      const move={from,to,count},b=board.map(l=>l.slice()),picked=press(b,move);
      b[from].splice(b[from].length-count,count);b[to].push(...picked);
      const k=key(b);if(!seen.has(k)){seen.add(k);q.push([b,[...trail,move]]);}
   }
 }
 throw Error("Rendered carrier layout has no route");
}
async function visitNameSiding(page,hit,shot=async()=>{},option={}){
 const apply=option.apply??(l=>l.click()),wait=r=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning(),r);
 const go=async(id,r)=>{await hit(page,id);await wait(r);};
 const holder=page.locator("#scene-holder > svg");
 const bench=page.locator("[data-name-siding-bench]");
 await go("ns-entry","namegallery");
 const stools=await holder.locator("[data-siding-stool]").evaluateAll(e=>Object.fromEntries(e.map(n=>[n.dataset.sidingStool,n.dataset.sidingPerson])));
 const path=(await holder.locator("[data-name-guide]").getAttribute("data-name-guide")).split(",");
 a.equal(path.length,3);a.equal(Object.keys(stools).length,3);
 const desired=path.map(id=>stools[id]);
 for(let i=0;i<3;i++)await hit(page,"ns-seat"+i);
 await hit(page,"ns-guide");await shot(page,"walk-name-break-hall");
 await go("ns-next","namedepot");
 const tags=await holder.locator("[data-siding-brass]").evaluateAll(e=>Object.fromEntries(e.map(n=>[n.dataset.sidingPerson,n.dataset.sidingGlyph])));
 a.equal(Object.keys(tags).length,6);
 const reply=async check=>{await apply(bench.locator('[data-ns-action="lift"]'));a.match(await bench.getByRole("status").innerText(),check);};
 if(option.wrong){
    await hit(page,"ns-bench");await reply(/shoe names/);
    await page.keyboard.press("Escape");await bench.waitFor({state:"hidden"});
 }
 for(let i=0;i<6;i++)await hit(page,"ns-shoe"+i);
 await hit(page,"ns-bench");
 const current=()=>bench.locator("[data-ns-track]").evaluateAll(tracks=>tracks.map(t=>Array.from(t.querySelectorAll("[data-ns-symbol]"),p=>p.dataset.nsSymbol)));
 const first=await current(),moves=solve(first,desired.map(k=>tags[k]));
 a.ok(moves.length>=10);
 const select=async(from,count)=>apply(bench.locator(`[data-ns-select="${from}"][data-ns-count="${count}"]`));
 const receive=async(to)=>apply(bench.locator(`[data-ns-receive="${to}"]`));
 if(option.wrong){
   await reply(/not clear/);
   await select(moves[0].from,moves[0].count);await receive(moves[0].to);
   a.notDeepEqual(await current(),first);
   if(option.observeMotion==="on")a.ok(await bench.locator("[data-ns-rolling]").count()>0);
   if(option.observeMotion==="off")a.equal(await bench.locator("[data-ns-rolling]").count(),0);
   a.equal(await bench.locator(".ns-buffer").count(),2);
   await apply(bench.locator('[data-ns-action="reset"]'));
   a.deepEqual(await current(),first);
 }
 for(const [i,m] of moves.entries()){
   await select(m.from,m.count);await receive(m.to);
   if(option.resume&&i===Math.floor(moves.length/2)){
      const stage=await current();
      await page.reload();await apply(page.locator("#btn-continue"));await wait("namedepot");await hit(page,"ns-bench");
      a.deepEqual(await current(),stage);
   }
 }
 a.deepEqual((await current())[0],desired.map(k=>tags[k]));
 a.equal((await current())[3].length,0);
 await shot(page,"walk-name-siding-aligned");
 await apply(bench.locator('[data-ns-action="lift"]'));
 await bench.waitFor({state:"hidden"});
 await go("ns-next","nameoffice");
 await hit(page,"ns-send");
 await page.getByRole("dialog",{name:"THREE NAMES"}).waitFor();
 a.equal(await holder.locator('[data-name-outbox="filed"]').count(),1);
 await page.keyboard.press("Escape");
 await shot(page,"walk-name-carrier-filed");
 if(await page.evaluate(()=>SecondShadowRoom.pending()))await require("./second-shadow").visitSecondShadow(page,hit,shot,{level:{pocket:{shade:{}}}});
 await go("ns-back","namedepot");await go("ns-back","namegallery");await go("ns-back","nightroster");
 return moves.length;
}
module.exports={visitNameSiding,solve};
