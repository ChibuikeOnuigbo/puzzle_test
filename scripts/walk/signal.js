"use strict";

const assert = require("node:assert/strict");

async function controls(page, touch = false) {
  const run = page.locator(".signal-run");
  const canvas = run.locator("canvas");
  const session = touch && await page.context().newCDPSession(page);
  const keys = { forward: "w", back: "s", dodge: "Shift", pulse: "Space", use: "e" };
  const snapshot = () => page.evaluate(() => document.querySelector(".signal-run").signalSnapshot());
  const until = (predicate, data, timeout = 9500) => page.waitForFunction(predicate, data, { timeout });
  const button = name => run.locator(`[data-control="${name}"]`);
  const difference = (target, current) => Math.atan2(Math.sin(target - current), Math.cos(target - current));
  const angle = (dx, dy) => Math.atan2(dy, dx);
  const dispatch = (type, x, y) => session.send("Input.dispatchTouchEvent", {
    type, touchPoints: type === "touchEnd" ? [] : [{ x: Math.round(x), y: Math.round(y) }],
  });

  async function face(heading) {
    const { player } = await snapshot();
    const turn = difference(heading, player.angle);
    if (Math.abs(turn) < .035) return;
    await canvas.scrollIntoViewIfNeeded();
    const rect = await canvas.boundingBox();
    const y = rect.y + rect.height * .52;
    if (!touch) {
      const x = turn > 0 ? rect.x + 13 : rect.x + rect.width - 13;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + turn / .008, y, { steps: 12 });
      await page.mouse.up();
    } else {
      const swipes = Math.ceil(Math.abs(turn / .008) / (rect.width - 32));
      const slide = turn / .008 / swipes;
      const x = slide > 0 ? rect.x + 15 : rect.x + rect.width - 15;
      for (let i = 0; i < swipes; i++) {
        await dispatch("touchStart", x, y);
        for (const part of [.22, .45, .71, 1]) await dispatch("touchMove", x + slide * part, y);
        await dispatch("touchEnd");
      }
    }
    await until(target => {
      const { angle: current } = document.querySelector(".signal-run").signalSnapshot().player;
      return Math.abs(Math.atan2(Math.sin(target - current), Math.cos(target - current))) < .065;
    }, heading, 2500);
  }

  async function hold(name, wait) {
    if (touch) {
      const control = button(name);
      await control.scrollIntoViewIfNeeded();
      const rect = await control.boundingBox();
      await dispatch("touchStart", rect.x + rect.width / 2, rect.y + rect.height / 2);
    } else await page.keyboard.down(keys[name]);
    try {
      await wait();
    } finally {
      if (touch) await dispatch("touchEnd");
      else await page.keyboard.up(keys[name]);
    }
  }

  async function press(name) {
    if (touch) await button(name).tap();
    else {
      await canvas.focus();
      await page.keyboard.press(keys[name]);
    }
  }

  async function move(x, y) {
    const { player } = await snapshot();
    if (Math.hypot(player.x - x, player.y - y) < .13) return;
    await face(angle(x - player.x, y - player.y));
    await hold("forward", () => until(([tx, ty]) => {
      const { player, status } = document.querySelector(".signal-run").signalSnapshot();
      return status !== "running" || Math.hypot(player.x - tx, player.y - ty) < .14;
    }, [x, y]));
    assert.notEqual((await snapshot()).status, "failed");
  }

  const pulseReady = () => until(() => document.querySelector(".signal-run").signalSnapshot().cooldown <= 0);
  async function fire() {
    await pulseReady();
    await press("pulse");
  }

  async function defeat(index) {
    for (let i = 0; i < 8; i++) {
      await pulseReady();
      const { player, enemies, status } = await snapshot();
      assert.equal(status, "running");
      const target = enemies[index];
      if (!target.integrity) return;
      await face(angle(target.x - player.x, target.y - player.y));
      await fire();
    }
    assert.equal((await snapshot()).enemies[index].integrity, 0);
  }

  return { canvas, snapshot, until, face, hold, press, move, fire, defeat };
}

async function firstCircuit(page, shot) {
  const { canvas, snapshot, until, face, hold, move, fire, defeat } = await controls(page);
  await canvas.focus();
  await shot(page, "walk-signal-entrance");
  await move(3.45, 5.5);
  await until(() => document.querySelector(".signal-run").signalSnapshot().enemies[0].prep > 0);
  await hold("back", () => hold("dodge", () => until(() => document.querySelector(".signal-run").signalSnapshot().dodgeCooldown > 0)));
  await until(() => document.querySelector(".signal-run").signalSnapshot().dodgeFor <= 0);
  assert.equal((await snapshot()).integrity, 4);
  await shot(page, "walk-signal-dodge");
  // A correct dodge may take the inspector into cover. Failure is a
  // separate QA case: re-enter the approaching fault's physical reach
  // with real controls rather than assuming it follows around the bend.
  for(let tries=0;tries<4;tries++){
    const {player,enemies,integrity,status}=await snapshot();
    if(status==="failed")break;
    assert.equal(status,"running");
    const fault=enemies[0],distance=Math.hypot(fault.x-player.x,fault.y-player.y);
    if(distance>.67){
      await face(Math.atan2(fault.y-player.y,fault.x-player.x));
      await hold("forward",()=>until(()=>{
        const {player,enemies,status}=document.querySelector(".signal-run").signalSnapshot();
        return status!=="running"||Math.hypot(enemies[0].x-player.x,enemies[0].y-player.y)<=.67;
      },null,30000));
    }
    await until(before=>{
      const {integrity,status}=document.querySelector(".signal-run").signalSnapshot();
      return status==="failed"||integrity<before;
    },integrity,42000);
  }
  assert.equal((await snapshot()).status,"failed");
  await shot(page, "walk-signal-lost");
  await page.getByRole("button", { name: "Restart test" }).click();

  await fire();
  await until(() => document.querySelector(".signal-run").signalSnapshot().tuned[0]);
  await defeat(0);
  await shot(page, "walk-fault-defeated");
  await move(1.55, 9.5);
  await move(8.5, 9.5);
  await move(8.5, 5.5);
  await defeat(1);
  await face(0);
  await fire();
  await until(() => document.querySelector(".signal-run").signalSnapshot().tuned.every(Boolean));
  await shot(page, "walk-two-relays");
  await move(8.5, 9.5);
  await move(13.5, 9.5);
  await face(-Math.PI / 2);
  await hold("forward", () => page.waitForSelector('.signal-run[data-run-state="complete"]', { timeout: 12000 }));
  assert.ok(await page.evaluate(() => State.flag("signalRunComplete")));
  await shot(page, "walk-signal-exit");
}

async function returnCircuit(page, shot, { touch = false } = {}) {
  const { snapshot, until, face, hold, press, move, fire, defeat } = await controls(page, touch);
  const message = page.locator(".signal-message");
  assert.equal((await snapshot()).lamps, 0b110);
  await shot(page, "walk-return-entry");
  if (touch) {
    await press("dodge");
    await until(() => {
      const { dodgeFor, dodgeCooldown } = document.querySelector(".signal-run").signalSnapshot();
      return dodgeFor <= 0 && dodgeCooldown > 0;
    });
  }
  await move(5.76, 12.5);
  await defeat(0);
  await face(0);
  await fire();
  assert.equal((await snapshot()).lamps, 0b110, "A pulse cannot change a return relay");
  await press("use");
  assert.equal((await snapshot()).lamps, 0b101);
  await shot(page, "walk-return-first-relay");
  await press("use");
  assert.equal((await snapshot()).lamps, 0b110, "Flipping a relay twice restores the prior reading");
  await press("use");

  await move(6.5, 12.5);
  await move(6.5, 6.5);
  await move(2.5, 6.5);
  await defeat(1);
  await move(2.5, 4.24);
  await press("use");
  assert.equal((await snapshot()).lamps, 0b011);

  await move(2.5, 6.5);
  await move(10.5, 6.5);
  await move(10.5, 4.5);
  await move(11.5, 4.5);
  await move(11.5, 3.55);
  await face(-Math.PI / 2);
  await hold("forward", () => page.waitForTimeout(520));
  const blocked = await snapshot();
  assert.equal(blocked.shutter, 0);
  assert.ok(blocked.player.y >= 3.18 && blocked.player.y < 3.27, `Expected closed shutter at y=3, got ${blocked.player.y}`);
  await press("use");
  await message.filter({ hasText: "all three lamps" }).waitFor();
  await shot(page, "walk-return-closed");

  await move(11.5, 4.5);
  await move(14.5, 4.5);
  await defeat(2);
  await move(14.5, 7.72);
  await press("use");
  assert.equal((await snapshot()).lamps, 0b111);
  await until(() => document.querySelector(".signal-run").signalSnapshot().shutter === 1);
  await shot(page, "walk-return-lit");
  await move(14.5, 4.5);
  await move(11.5, 4.5);
  await face(-Math.PI / 2);
  await hold("forward", () => page.waitForSelector('[data-signal-circuit="return"][data-run-state="complete"]', { timeout: 12000 }));
  assert.ok(await page.evaluate(() => State.flag("signalReturnComplete")));
  await shot(page, "walk-return-exit");
  const exit = page.getByRole("button", { name: "Return to the booth" });
  if (touch) await exit.tap();
  else await exit.click();
  await page.locator('[data-signal-circuit="return"]').waitFor({ state: "hidden" });
}

module.exports = { firstCircuit, returnCircuit };
