"use strict";
const assert=require("node:assert/strict");

// Use only the visible rooms and player-facing evidence; works with the
// existing recorder walkthrough, which has already crossed the bedroom seam.
async function collectorRoute(page,hit,shot,roomReady){
  await roomReady("collectorpassage");
  const close=async()=>{await page.keyboard.press("Escape");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const travel=async(id,room)=>{await hit(page,id);await roomReady(room);};
  await shot(page,"walk-collector-passage");
  await hit(page,"collector-screen");
  await page.getByRole("button",{name:"Let it pass the opening"}).click();
  await hit(page,"collector-felt");await close();
  await travel("collector-duct","collectorstair");
  await shot(page,"walk-collector-stair");
  await hit(page,"collector-cabinet");
  await page.getByRole("button",{name:"Let it pass the opening"}).click();
  await hit(page,"collector-clapper");await close();
  await hit(page,"collector-plan");
  await page.getByText("Describe both lines",{exact:true}).click();
  const lines=await page.locator(".popup-panel [data-bell-mouth]").allTextContents();
  const matches=lines.filter(line=>line.includes("behind the brick turn."));
  assert.equal(matches.length,1);const far=matches[0].split(" ")[0].toLowerCase();
  await close();
  await hit(page,"collector-bell");
  const bench=page.locator("[data-collector-bell]");
  await bench.locator("select").selectOption("face");
  await bench.locator('[data-collector-act="fit"]').click();
  await bench.locator('[data-collector-act="'+far+'"]').click();
  await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
  await hit(page,"collector-baffle");
  await travel("collector-ladder","landing");
}

module.exports={collectorRoute};
