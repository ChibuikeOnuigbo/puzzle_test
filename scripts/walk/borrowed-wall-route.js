"use strict";
const assert=require("node:assert/strict");
const act=(page,key)=>page.locator(`[data-borrow-act="${key}"]`);

async function scanBorrow(page,play=el=>el.click(),shot=async()=>{},capture=true){
  await play(act(page,"use"));
  const fit=page.getByRole("button",{name:"Fit the smoked glass",exact:true});
  if(await fit.count())await play(fit);
  const track=act(page,"track");
  await track.waitFor();
  await track.press("Home");
  for(let i=0;i<3;i++){
    if((await track.getAttribute("aria-valuetext")).includes("two brass pins"))break;
    await track.press("ArrowRight");
  }
  const mark=page.locator("[data-borrow-mark]");
  assert.equal(await mark.count(),1);
  const reflected=2-Number(await mark.getAttribute("data-borrow-mark"));
  if(capture){await shot(page,"walk-borrowed-finder");await play(act(page,"record"));}
  return reflected;
}
async function setBorrowShoes(page,jamb,sill,play=el=>el.click()){
  const hinge=act(page,"jamb"), threshold=act(page,"sill");
  const names=["Left","Middle","Right"];
  for(let i=0;i<3&&!(await hinge.getAttribute("aria-label")).includes(names[jamb]);i++)await play(hinge);
  for(let i=0;i<4&&!(await threshold.getAttribute("aria-label")).includes(names[sill]);i++)await play(threshold);
  assert.match(await hinge.getAttribute("aria-label"),new RegExp(names[jamb]));
  assert.match(await threshold.getAttribute("aria-label"),new RegExp(names[sill]));
}
module.exports={scanBorrow,setBorrowShoes,act};
