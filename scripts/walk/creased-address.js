"use strict";
const a=require("node:assert/strict"),M=require("../../src/engine/CreasedAddress");
async function creasedAddress(page,hit,shot=async()=>{},{recovery=false,mid=null,receiving=false,witness=false}={}){
 const t=k=>hit(page,"crease-"+k),ready=r=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(k,r)=>{await t(k);await ready(r);};
 await go("entry","creasedpress");
 await go("to-stock","creasedstock");
 const scene=page.locator("#scene-holder>svg>#layer-front>#ca-work");
 const first=await scene.locator("[data-ca-die]").evaluate(d=>{
  const stock=Number(d.dataset.caEdge),r=[...d.querySelectorAll("[data-ca-target]")];
  return {stock,pin:r.map(e=>[(+e.getAttribute("cx")-583)/15,(+e.getAttribute("cy")-170)/10.3])};
 });
 const target=M.stampKey(first.pin);
 a.equal(first.pin.length,3);a.equal(first.stock>=0&&first.stock<=2,true);
 const options=[];
 for(let r=0;r<2;r++)for(let x=0;x<3;x++)for(let y=0;y<3;y++)
  if(M.stampKey(M.stamps(first.stock,!!r,x,y,Math.PI,Math.PI))===target)options.push({r,x,y});
 a.equal(options.length,1,"the visible press plate and physical hole fit resolve one setup");const m=options[0];
 await shot(page,"walk-crease-stock");
 await t("stock-"+first.stock);
 await go("to-press","creasedpress");
 if(m.r)await t("turn");
 if(recovery){
  await t("press");
  a.equal(await page.evaluate(()=>State.flag(CreasedAddress.key)?.pressed),false);
 }
 for(let i=0;i<m.x;i++)await t("x");
 for(let i=0;i<m.y;i++)await t("y");
 await t("foldX");if(mid)await mid();await t("foldY");
 await shot(page,"walk-crease-aligned");
 await t("press");
 a.ok(await page.evaluate(()=>State.flag(CreasedAddress.key)?.pressed===true));
 if(recovery){
  await t("lift");a.equal(await page.evaluate(()=>State.flag(CreasedAddress.key)?.pressed),false);
  await t("press");a.ok(await page.evaluate(()=>State.flag(CreasedAddress.key)?.pressed===true));
 }
 await t("take");
 a.ok(await page.evaluate(()=>CreasedAddressRoom.receipt()&&State.get().chapterMs["The Creased Address"]>0));
 if(receiving){
  await go("to-stock","creasedstock");
  await require("./receiving-turntable").receivingTurntable(page,hit,shot,{witness});
  await go("to-press","creasedpress");
 }
 await go("back","tinesledger");
}
module.exports={creasedAddress};
