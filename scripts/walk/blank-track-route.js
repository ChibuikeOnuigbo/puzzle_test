"use strict";
const assert = require("node:assert/strict");
const names={near:"THE NEAR-SIDE RAIL PLAN",far:"THE FAR-SIDE RAIL PLAN"};
const panel=(page,which)=>page.getByRole("dialog",{name:names[which],exact:true});

async function readRails(page, which, click=el=>el.click()) {
  const plan=panel(page,which);
  await click(plan.getByText("Trace description",{exact:true}));
  const lines=await plan.locator("[data-blank-rail]").evaluateAll(rows=>rows.map(row=>[
    +row.dataset.blankRail,+row.dataset.blankEnd,
  ]));
  lines.sort((a,b)=>a[0]-b[0]);
  const values=lines.map(row=>row[1]);
  assert.equal(new Set(values).size,3);
  return values;
}
async function blankTrackRoute(page, hit, travel, close, shot=async()=>{}, click=el=>el.click()) {
  if(!await page.evaluate(()=>BlankTrack.pending())) return;
  await travel("track-entry","trackload");
  await hit("track-blank");
  await hit("track-near");
  const near=await readRails(page,"near",click);
  await close(page);
  await travel("track-points","trackpoints");
  await hit("track-mask");
  await hit("track-far");
  const far=await readRails(page,"far",click);
  await close(page);
  const outgoing=near.map(p=>far[p]);
  await hit("track-throw");
  await click(page.getByRole("button",{name:"Fit the spring mask",exact:true}));
  await click(page.locator(`[data-blank-pick="0,${outgoing.indexOf(1)}"]`));
  await click(page.locator(`[data-blank-pick="1,${outgoing.indexOf(0)}"]`));
  await shot(page,"walk-blank-points");
  await click(page.locator("[data-blank-throw]"));
  await travel("track-bridge","trackreceive");
  await hit("track-file");
  await page.getByRole("dialog",{name:"THE COLD TRAY",exact:true}).waitFor();
  await shot(page,"walk-blank-tray");
  await close(page);
  await travel("track-service","projection");
}
module.exports={blankTrackRoute,readRails};
