"use strict";

// Read the same lead players see in Mission notes, not a hidden HUD copy.
async function currentLead(page) {
  const button = page.getByRole("button", { name: "Mission notes", exact: true });
  if (await page.evaluate(() => matchMedia("(pointer: coarse)").matches)) await button.tap();
  else await button.click();
  const notes = page.getByRole("dialog", { name: "MISSION NOTES", exact: true });
  const lead = notes.locator(".mission-lead p");
  await lead.waitFor();
  const text = await lead.innerText();
  await notes.getByRole("button", { name: "Close", exact: true }).click();
  await notes.waitFor({ state: "hidden" });
  return text;
}

module.exports = { currentLead };
