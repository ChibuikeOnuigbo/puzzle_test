"use strict";
const assert=require("node:assert/strict");

async function visitWarm(page,hit,shot,afterWitness,afterHall){
  const go=async(id,dest)=>{
    await hit(page,id);
    await page.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning(),dest);
  };
  await go("vault","vault");
  await go("warm-entry","warmvestibule");
  await go("warm-to-yard","warmyard");
  await hit(page,"warm-intake");
  assert.equal(await page.locator("#v_warm-intake").getAttribute("data-warm-intake"),"slat");
  await go("warm-to-room","warmroom");
  await page.locator('[data-warm-fog="clear"]').waitFor();
  await shot(page,"walk-warm-copy-intake");
  await go("warm-to-recess","warmrecess");
  await hit(page,"warm-witness");
  const note=page.getByRole("dialog",{name:"BETWEEN THE CLOTHS"});
  assert.match(await note.innerText(),/Etta and Mara/);
  await shot(page,"walk-warm-copy-witness");
  await note.getByRole("button",{name:"Close",exact:true}).click();
  await afterWitness?.(page,hit,shot);
  await go("warm-to-room","warmroom");
  await go("warm-to-hall","warmvestibule");
  await afterHall?.(page,hit,shot);
  await go("warm-to-vault","vault");
  await go("projection","projection");
}

async function visitUndelivered(page,hit,shot,go){
  const entrance=page.locator('#scene-holder [data-hs="post-send"]');
  const label=await entrance.getAttribute("aria-label");
  const match=/(left|right) brass mouth.*(crossed|parallel) runners/.exec(label);
  assert.ok(match,"See the two orientation cues on the brass chute");
  const cross=match[2]==="crossed";
  const trayRight=(match[1]==="left")!==cross;
  await go("door","hallway");
  if(cross)await hit(page,"post-turn");
  await hit(page,"post-tray");
  if(trayRight)await hit(page,"post-tray");
  await go("leave","porch");
  await hit(page,"post-send");
  assert.equal(await page.locator('[data-night-post="porch"]').getAttribute("data-paper"),"caught");
  await go("door","hallway");
  await hit(page,"post-receive");
  const note=page.getByRole("dialog",{name:"THE UNDELIVERED"});
  assert.match(await note.innerText(),/milk was still warm/);
  await shot(page,"walk-undelivered-letter");
  await note.getByRole("button",{name:"Close",exact:true}).click();
  await go("leave","porch");
}
module.exports={visitWarm,visitUndelivered};
