"use strict";
const assert=require("node:assert/strict");

async function readUnderline(page) {
  const mark=page.locator("[data-fold-under]");
  const reverse=await mark.getAttribute("data-fold-under");
  assert.match(reverse,/^[0-2]{3}$/);
  return [...reverse].reverse().join("");
}
async function jambFor(page, code) {
  const matched=page.locator(`[data-fold-jamb="${code}"]`);
  assert.equal(await matched.count(),1);
  return (await matched.getAttribute("id")).slice(2);
}
async function foldStairRoute(page,hit,travel,close,shot=async()=>{},click=el=>el.click(),afterBanister){
  if(!await page.evaluate(()=>FoldStair.pending()))return;
  await travel("track-entry","trackload");
  await travel("track-points","trackpoints");
  await travel("track-bridge","trackreceive");
  await travel("fold-entry","foldcourt");
  await hit("fold-fork");
  await travel("fold-relay","foldrelay");
  await hit("fold-shoe");
  await hit("fold-under");
  const reflected=await readUnderline(page);
  await close(page);
  await travel("fold-court","foldcourt");
  const correct=await jambFor(page,reflected);
  await hit(correct);
  await click(page.getByRole("button",{name:"Fit the wax foot to the fork",exact:true}));
  await hit(correct);
  await click(page.getByRole("button",{name:"Sound this jamb",exact:true}));
  await shot(page,"walk-folded-court");
  await travel("fold-stair","foldstair");
  await hit("fold-banister");
  await page.getByRole("dialog",{name:"THE TENANTS’ STAIR",exact:true}).waitFor();
  await shot(page,"walk-folded-stair");
  await close(page);
  if(afterBanister)await afterBanister(page,hit,travel,shot);
  await travel("fold-court","foldcourt");
  await travel("fold-tray","trackreceive");
  await travel("track-service","projection");
}
module.exports={readUnderline,jambFor,foldStairRoute};
