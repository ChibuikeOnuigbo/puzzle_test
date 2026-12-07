"use strict";
const a=require("node:assert/strict");
function solution(paper,pins){
 const matches=[];
 for(const axis of [0,1]){
   const base=[];
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){
     const indexes=[[x,y],[7-x,y],[x,7-y],[7-x,7-y]].map(([u,v])=>axis===0?v*8+u:u*8+v);
     base.push(indexes.every(i=>paper[i]==="1")?"1":"0");
   }
   let version=base;
   for(let turn=0;turn<4;turn++){
     if(version.join("")===pins)matches.push({axis,turn});
     version=Array.from({length:16},(_,i)=>version[(3-i%4)*4+Math.floor(i/4)]);
   }
 }
 a.equal(matches.length,1);return matches[0];
}
async function visitPinPocket(p,hit,shot=async()=>{},opts={}){
 const tap=id=>hit(p,"pp-"+id),view=Sel=>p.locator("#scene-holder > svg "+Sel);
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async r=>{await tap("to-"+r);await wait(r);};
 const snap=n=>shot(p,"walk-punched-pocket-"+n);
 await tap("entry");await wait("pinvest");
 const paper=await view("[data-pp-packet]").getAttribute("data-pp-packet");a.equal(paper.length,64);
 await snap("sheet");await tap("take");await go("pinwall");
 const pins=await view("[data-pp-pins]").getAttribute("data-pp-pins");a.equal(pins.length,16);
 await snap("pins");await go("pinvest");await go("pindesk");
 const answer=solution(paper,pins);
 const form=view("[data-pp-form]");
 a.equal(await form.getAttribute("data-pp-grid"),"8,8");
 if(opts.retry){
   await tap("fold-"+(1-answer.axis));await tap("close");await tap("press");
   await p.locator("#room-feedback").filter({hasText:"Nothing tore"}).waitFor();
   await tap("open");a.equal(await form.getAttribute("data-pp-form"),paper);
 }
 await tap("fold-"+answer.axis);
 a.equal(await form.getAttribute("data-pp-grid"),"4,8");
 if(opts.reload){
    const folded=await form.getAttribute("data-pp-form");
    await p.reload();await (opts.apply??(l=>l.click()))(p.locator("#btn-continue"));await wait("pindesk");
    a.equal(await form.getAttribute("data-pp-form"),folded);
 }
 await tap("close");a.equal(await form.getAttribute("data-pp-grid"),"4,4");
 for(let n=0;n<answer.turn;n++)await tap("rotate");
 a.equal(await form.getAttribute("data-pp-form"),pins);
 await snap("folder");await tap("press");await tap("record");
 a.ok(await p.evaluate(()=>PinPocketRoom.receipt()));
 if(opts.shade){await go("pinvest");await go("pinwall");await require("./coat-shade").visitCoatShade(p,hit,shot,opts.shade);}
 await go("pinvest");await go("levelbench");
}
module.exports={visitPinPocket,solution};
