const assert = require("node:assert/strict");
const { currentLead } = require("./current-lead");
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const { turnFrame } = require("../walk/routes");

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.addInitScript(() => { window.__QA__ = true; });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await page.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("fog", false);
      Game.newGame();
    });

    const out = "artifacts/annex-qa";
    fs.mkdirSync(out, { recursive: true });
    const shot = name => page.screenshot({ path: `${out}/${name}.png` });
    const hotspot = id => page.locator(`.hotspot[data-hs="${id}"]`);
    const hit = async id => {
      const arrow = page.locator(`.nav-arrow:not([hidden])[data-hs="${id}"]`);
      if (await arrow.count()) await arrow.click();
      else await hotspot(id).click();
    };
    const room = async expected => {
      await page.waitForFunction(roomId => State.get().room === roomId && !document.querySelector("#fader.on"), expected);
      assert.equal(await page.locator("#stage").getAttribute("data-room"), expected);
    };
    const travel = async (id, expected) => { await hit(id); await room(expected); };
    const close = async () => {
      await page.keyboard.press("Escape");
      await page.locator(".popup-overlay").last().waitFor({ state: "hidden" });
    };
    const reload = async expected => {
      await page.reload();
      await page.locator("#btn-continue").click();
      await room(expected);
    };

    const registered = await page.evaluate(() => {
      const rooms=Object.keys(ROOM_CONFIG).sort(), graph=Object.keys(HOUSE_GRAPH).sort();
      const reachable=new Set(["porch"]), queue=["porch"];
      for(let i=0;i<queue.length;i++)for(const exit of HOUSE_GRAPH[queue[i]]||[]){
        if(!reachable.has(exit)){queue.push(exit);reachable.add(exit);}
      }
      return {rooms,graph,reachable:[...reachable].sort(),
        missing:Object.values(HOUSE_GRAPH).flat().filter(target=>!Object.hasOwn(ROOM_CONFIG,target)),
        annexEdges:[["diningroom","servicepassage"],["servicepassage","linenroom"],["basement","projection"],["projection","vault"]]
          .every(([a,b])=>HOUSE_GRAPH[a].includes(b)&&HOUSE_GRAPH[b].includes(a))};
    });
    assert.deepEqual(registered.graph, registered.rooms);
    assert.deepEqual(registered.reachable, registered.rooms,"no disconnected registered rooms");
    assert.deepEqual(registered.missing,[],"no dangling endpoints");
    assert.ok(registered.annexEdges,"the annex's featured passages are two-way");
    await hit("pot2");
    await travel("door", "hallway");
    await travel("gokitchen", "kitchen");
    await travel("godining", "diningroom");
    await travel("serviceentry", "servicepassage");
    await reload("servicepassage");
    await shot("service-passage");
    await hit("board");
    assert.match(await page.locator(".popup-body").innerText(), /place goes before the name/i);
    await close();
    await page.evaluate(() => State.setFlag("roomDeleted_child"));
    await travel("dining", "diningroom");
    assert.equal(await page.locator("#v_shelves").count(), 1);
    await travel("serviceentry", "servicepassage");
    await page.evaluate(() => State.setFlag("roomDeleted_child", false));
    await travel("linen", "linenroom");
    await reload("linenroom");
    await shot("linen-room");
    await hit("cloth");
    assert.match(await page.locator(".popup-body").innerText(), /name goes before the door/i);
    await close();
    await travel("backlanding", "gallery");
    await travel("linenentry", "linenroom");
    await travel("service", "servicepassage");
    await travel("linen", "linenroom");
    await travel("backlanding", "gallery");
    await page.locator("#btn-notes").click();
    await page.locator(".house-plan summary").click();
    assert.equal(await page.locator(".house-plan li").count(), 19);
    assert.match(await page.locator(".house-plan li[aria-current]").innerText(), /Back Landing/);
    await shot("floor-plan");
    await close();
    await travel("gback", "landing");
    await travel("godown", "hallway");

    // The original notebook investigation grants the iron key. Seed that
    // checkpoint here, then use the actual hatch, breaker and booth door.
    await page.evaluate(() => {
      State.setFlag("act2");
      State.addItem("ironKey");
      Rooms.render();
    });
    await travel("udoor", "basement");
    await hit("projectionentry");
    assert.equal(await page.evaluate(() => State.get().room), "basement");
    await hit("breaker");
    await page.waitForFunction(() => State.flag("basementPower") && !document.querySelector("#fader.on"));
    await travel("projectionentry", "projection");
    await reload("projection");
    await shot("projection-booth");
    await hit("vault");
    assert.equal(await page.evaluate(() => State.get().room), "projection");
    await hit("selector");
    const instructions = (await page.locator(".annex-clue").allTextContents()).join(" ");
    const before = Array.from(instructions.matchAll(/\b(place|name|door) goes before the (place|name|door)/gi), ([, earlier, later]) => [earlier, later]);
    assert.equal(before.length, 2);
    await close();
    const frames = ["Door", "Place", "Name"];
    const orders = frames.flatMap(a => frames.filter(b => a !== b).map(b => [a, b, frames.find(c => a !== c && b !== c)]));
    const solutions = orders.filter(order => {
      const names = order.map(name => name.toLowerCase());
      return before.every(([earlier, later]) => names.indexOf(earlier) < names.indexOf(later));
    });
    assert.equal(solutions.length, 1);
    const [solution] = solutions;
    const enter = async values => {
      for (const [index, value] of values.entries()) await turnFrame(page, (_tab, id) => hit(id), index, value);
      await hit("selector-run");
    };
    await enter([solution[0], solution[0], solution[2]]);
    await page.waitForFunction(() => document.querySelector("#dialogue-text").textContent.includes("each frame once"));
    await reload("projection");
    assert.match(await hotspot("selector-1").getAttribute("aria-label"), /Place$/);
    assert.match(await hotspot("selector-2").getAttribute("aria-label"), /Place$/);
    await enter([...solution].reverse());
    await page.waitForFunction(() => document.querySelector("#dialogue-text").textContent.includes("shutter holds"));
    await enter(solution);
    await page.getByText("CONTACT · 4 HOLES · LEFT EDGE INTACT", { exact: true }).waitFor();
    assert.equal(await page.locator(".popup-overlay").count(), 0);
    await reload("projection");
    assert.equal(await hotspot("vault").getAttribute("aria-label"), "Enter the Negative Vault");
    await travel("vault", "vault");
    await reload("vault");
    await shot("negative-vault");
    await hit("family");
    await page.getByRole("button", { name: "Read under the lamp" }).click();
    assert.match(await page.locator(".popup-overlay").last().innerText(), /won't give it back/);
    assert.equal(await page.evaluate(() => !!State.flag("annexProof")), false);
    await close();
    await hit("trial");
    await page.getByRole("button", { name: "Read under the lamp" }).click();
    assert.equal(await page.evaluate(() => !!State.flag("annexProof")), false);
    await close();
    await hit("contact");
    await page.getByRole("button", { name: "Read under the lamp" }).click();
    assert.match(await page.locator(".popup-overlay").last().innerText(), /Property 17 · Vacant/i);
    await close();
    await reload("vault");
    assert.equal(await page.evaluate(() => State.flag("annexProof")), true);
    await travel("projection", "projection");
    await travel("basement", "basement");
    await page.evaluate(() => Game.ending("remember"));
    assert.match(await page.locator("#ending .annex-ending").innerText(), /contact print/);
    await page.reload();
    await page.locator("#btn-continue").click();
    assert.match(await page.locator("#ending .annex-ending").innerText(), /full address/);

    await page.evaluate(() => {
      Game.newGame(true);
      for (const flag of ["entered", "basementPower", "operator-order"]) State.setFlag(flag);
      State.get().investigation.encounter = "restored";
      State.setRoom("basement");
      Rooms.render();
      Game.refreshHUD();
    });
    assert.match(await currentLead(page), /frame drums in the Projection Booth/);
    await travel("projectionentry", "projection");
    await enter(solution);
    assert.match(await currentLead(page), /Isolate the training return at the Negative Vault light bench/);
    assert.deepEqual(errors, []);
    console.log("PASS: 19 Standard Visit rooms and the registered Full Survey extension; annex return routes, room and puzzle reloads, wrong choices, proof, ending coda and the Full Survey booth lead. Zero browser errors.");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
