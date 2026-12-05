"use strict";

async function positionJaws(page, values, touch = false) {
  for (const [index, name] of ["small","tall"].entries()) {
    const input = page.getByRole("slider",{name:new RegExp(name+" jaw","i")});
    if (!touch) {
      await input.press("Home");
      for (let i=1; i<values[index]; i++) await input.press("ArrowRight");
    } else {
      await input.scrollIntoViewIfNeeded();
      const area = await input.boundingBox();
      const x = area.x + 8 + (area.width-16)*(values[index]-1)/9;
      await page.touchscreen.tap(Math.round(x), Math.round(area.y+area.height/2));
    }
    if (+await input.inputValue() !== values[index]) throw new Error("Slider missed " + name + " tooth " + values[index]);
  }
}

// The guide reads both independent surfaces and uses the same affordances as play.
async function refugeRoute(page, hit, travel, close, shot = async () => {}) {
  if (!await page.locator('[data-hs="refuge-entry"]').count() ||
      await page.evaluate(() => Refuge.complete())) return;
  await travel("refuge-entry","refugeloft");
  await hit("refuge-yoke");
  await hit("refuge-canvas");
  const trace = page.locator("[data-refuge-span]");
  await trace.waitFor({state:"attached"});
  const spans=(await trace.getAttribute("data-refuge-span")).split(",").map(Number);
  await shot(page,"walk-refuge-tracing");
  await close(page);
  await travel("refuge-walk","refugewalk");
  await hit("refuge-heel");
  await hit("refuge-rail");
  const stop=+(await page.locator("[data-refuge-stop]").innerText());
  await close(page);
  await hit("refuge-brake");
  await hit("refuge-winch");
  await page.getByRole("button",{name:"Fit the heel",exact:true}).click();
  await positionJaws(page, spans.map(i=>i+stop));
  await shot(page,"walk-refuge-lift");
  await page.getByRole("button",{name:"Test the lift",exact:true}).click();
  await page.locator('[data-hs="refuge-sleeve"]').waitFor();
  await hit("refuge-sleeve");
  await page.getByRole("dialog",{name:"MARA’S CONTACT SLEEVE",exact:true}).waitFor();
  await shot(page,"walk-refuge-sleeve");
  await close(page);
  await travel("refuge-stair","westbedroom");
}

module.exports = { refugeRoute, positionJaws };
