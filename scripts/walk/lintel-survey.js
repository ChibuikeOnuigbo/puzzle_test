"use strict";
const a=require("node:assert/strict");
async function visitLintelSurvey(page,hit,shot=async()=>{}){
  const tap=id=>hit(page,"lintel-"+id);
  const wait=room=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const go=async(id,room)=>{await tap(id);await wait(room);};
  await go("enter","lintelthreshold");
  await go("bay","lintelbay");
  await page.locator('[data-lintel-actor][data-frozen="true"]').waitFor();
  await shot(page,"walk-lintel-attendant");
  await tap("cap");await tap("wear");
  await go("recess","lintelrecess");await tap("mark");await tap("collar");
  await go("bay","lintelbay");
  let fitted=false;
  for(let retry=0;retry<3&&!fitted;retry++){
    if(await page.evaluate(()=>State.get().room==="lintelthreshold"))await go("bay","lintelbay");
    if(await page.locator('[data-hs="lintel-fit"]').count()===0)await tap("inspect");
    await page.waitForFunction(()=>document.querySelector('[data-hs="lintel-fit"]')||
      State.get().room==="lintelthreshold");
    if(await page.evaluate(()=>State.get().room==="lintelthreshold"))continue;
    await tap("fit");
    fitted=await page.evaluate(()=>State.flag("lintel-survey")?.fitted===true);
  }
  a.ok(fitted,"ordinary threshold recovery keeps the real pipe parts");
  await tap("inspect");
  await go("recess","lintelrecess");await tap("hide");await tap("lure");
  await page.locator('[data-lintel-grille][data-position="aside"]').waitFor();
  await go("bay","lintelbay");await tap("inspect");
  let matched=false;
  for(let i=0;i<4;i++){
    await tap("turn-"+i);
    const wear=await page.locator("[data-wear-notch]").getAttribute("data-wear-notch");
    const beam=await page.locator("[data-beam-notch]").getAttribute("data-beam-notch");
    if(wear===beam){matched=true;break;}
  }
  a.ok(matched,"only the beam that falls on the worn indentation is accepted");
  await shot(page,"walk-lintel-alignment");await tap("seal");
  await go("hall","lintelhall");await go("plate","lintelplate");await tap("proof");
  a.equal(await page.evaluate(()=>LintelRoom.done()),true);
  if(await page.evaluate(()=>ProcessionRoom.pending()))await require("./last-procession").visitProcession(page,hit,shot);
  await go("hall","lintelhall");await go("bay","lintelbay");await go("threshold","lintelthreshold");await go("home","blindlanding");
}
module.exports={visitLintelSurvey};
