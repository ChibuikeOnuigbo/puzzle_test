"use strict";

const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const {mkdir}=require("node:fs/promises");
const {join}=require("node:path");
const {verify}=require("../../src/engine/DoorwayFit");
const { serviceWing, deadFeed, gateNegative, sluiceEscape } = require("../walk/routes");
const { visitDocket } = require("../walk/hanging-docket");
const cuticleOut=process.env.HOUSE17_SCORPION_PROOF,artOnly=process.argv.includes("--art-only");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function attempt(browser, mode, variant=0) {
  const mobile = mode === "fresh" && variant >= 2;
  const animate = mode==="fresh" && variant===0;
  const page = await browser.newPage({ viewport:mobile?{width:variant===3?320:360,height:800}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:animate||mobile?"no-preference":"reduce",
    ...(artOnly&&cuticleOut?{recordVideo:{dir:cuticleOut,size:{width:960,height:600}}}:{}) });
  const born=Date.now();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const act = el => mobile ? el.tap() : el.press("Enter");
  const hotspot = id => page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit = async (_, id) => {
    const spot = hotspot(id);
    if (!mobile) return act(spot);
    const p = await spot.evaluate(el=>{
      const r=el.getBoundingClientRect();
      for (const i of [.5,.28,.72]) for(const j of [.5,.28,.72]) {
        const pt=[r.x+r.width*i,r.y+r.height*j];
        if (document.elementFromPoint(...pt) === el) return pt;
      }
      return null;
    });
    assert.ok(p, "Touchable " + id);
    await page.touchscreen.tap(...p);
  };
  const room = (destination, scene=null) => page.waitForFunction(({destination,scene}) =>
    State.get().room===destination && !Rooms.transitioning() && !document.querySelector("#fader.on")
    && (!scene || document.querySelector("#scene-holder svg")?.dataset.sluiceView===scene),{destination,scene});
  const move = async (id,destination,scene=null) => { await hit(page,id); await room(destination,scene); };
  const to = async (id,scene) => move(id,"sluice",scene);
  const close = async () => { await page.keyboard.press("Escape"); await page.locator(".popup-overlay").last().waitFor({state:"hidden"}); };
  const reload = async (destination,scene=null) => { await page.reload(); await act(page.locator("#btn-continue")); await room(destination,scene); };
  const fit = page.locator("[data-sluice-fit]");
  const deck = page.locator("[data-sluice-deck]");
  const lead = async () => (await deck.locator("details p").allTextContents()).slice(1);
  const pull = index => act(deck.locator(`[data-sluice-route="${index}"]`));
  try {
    await page.goto(url);
    await act(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({mode,variant,mobile,animate})=>{
      for (const [key,value] of Object.entries({reducedMotion:mobile||mode!=="fresh",quality:animate?"high":"low",fog:false,tiredness:false,master:mobile?0:.8})) Settings.set(key,value);
      if (mode==="legacy") delete State.get().flags.sluiceEscapeRequired;
      State.get().counts.code=String(1000+variant);
      State.setFlag("entered"); State.setFlag("act2"); State.addItem("ironKey");
      State.setRoom(mode==="guide"?"hallway":"basement");
      if (mode!=="guide") { State.setFlag("basementPower"); State.setFlag("gate-negative-filed"); State.setFlag("basementUnlocked"); }
      State.save(); Rooms.render(); Game.refreshHUD();
      if(variant===3)document.documentElement.style.setProperty("--tx","1.35");
    },{mode,variant,mobile,animate});
    if (mode==="guide") {
      await serviceWing(page,hit);
      await move("udoor","basement");
      await deadFeed(page,hit);
      await gateNegative(page,hit);
      await sluiceEscape(page,hit);
      await hit(page,"receiver");
      await page.getByRole("dialog",{name:"THE WIRE GOES UP"}).waitFor(); await close();
      await visitDocket(page,hit);
      await hit(page,"receiver");
      await page.locator('[data-workbench="receiver"]').waitFor();
      assert.deepEqual(errors,[]); return;
    }
    if (mode==="standard" || mode==="legacy") {
      assert.equal(await hotspot("sluice-inlet").count(),0);
      if (mode==="legacy") {
        await hit(page,"receiver");
        await page.locator('[data-workbench="receiver"]').waitFor();
      }
      assert.deepEqual(errors,[]); return;
    }
    await hit(page,"receiver");
    await page.getByRole("dialog",{name:"NO RETURN FROM THE STREET"}).waitFor(); await close();
    await page.evaluate(()=>Survey.work("receiver"));
    await page.getByRole("dialog",{name:"NO RETURN FROM THE STREET"}).waitFor(); await close();
    await to("sluice-inlet","intake");
    await hit(page,"sluice-bend");
    await room("sluice","intake");
    await hit(page,"sluice-fit");
    await page.getByRole("dialog",{name:"THE EMPTY LINE"}).waitFor(); await close();
    await hit(page,"sluice-shoe"); const side = await page.locator("[data-sluice-face]").textContent(); await close();
    await move("sluice-out","basement");
    await hit(page,"sluice-coil"); await page.getByRole("dialog",{name:"THE RINGING COIL"}).waitFor(); await close();
    await to("sluice-inlet","intake");
    await hit(page,"sluice-fit");
    await act(fit.locator(`[data-sluice-seat="${side==="left"?"right":"left"}"]`));
    assert.match(await fit.getByRole("status").innerText(),/binds/);
    assert.ok(await fit.locator("button.sluice-physical").evaluateAll(list=>list.every(el=>el.getBoundingClientRect().height>=44)));
    await act(fit.locator(`[data-sluice-seat="${side}"]`));
    await fit.waitFor({state:"hidden"});
    await to("sluice-bend","bend");
    assert.equal(await page.locator('[data-sluice-pose="guard"]').count(),1);
    const stain=page.locator("[data-sluice-residue]");
    assert.equal(await stain.getAttribute("data-sluice-residue"),"dry");
    assert.equal(await stain.locator("[data-sluice-broken-wood]").count(),1);
    assert.equal(await stain.locator("[data-sluice-oak-grain]").count(),animate?1:0);
    assert.equal(await stain.locator("[data-sluice-drag-path]").count(),0);
    const guard=page.locator('[data-sluice-pose="guard"]');
    const deckFeet = p => p.evaluate(root=>{
      const m=root.ownerSVGElement.getCTM().inverse().multiply(root.getCTM());
      const deck=root.parentNode.querySelector("[data-sluice-wet-deck]");
      const feet=[...root.querySelectorAll("[data-sluice-leg]")];
      return !!deck&&!!(deck.compareDocumentPosition(root)&Node.DOCUMENT_POSITION_FOLLOWING)&&
        feet.length===8&&feet.every(k=>{
          const {x,y}=new DOMPoint(+k.dataset.footX,+k.dataset.footY).matrixTransform(m);
          return SluiceBridgeArt.fits(x,y);
        });
    });
    assert.equal(await page.locator("[data-sluice-deck-board]").count(),11);
    assert.equal(await deckFeet(guard),true,"every guard toe is over the deck");
    assert.equal(await guard.locator('[data-sluice-contact]').count(),1);
    assert.equal(await guard.locator('[data-sluice-resin]').count(),1);
    assert.equal(await guard.locator(".sluice-tail-beat [data-sluice-stinger-seep]").count(),animate?1:0);
    assert.equal(await guard.locator('[data-sluice-grain]').count(),animate?1:0);
    assert.equal(await guard.locator('[data-sluice-wet-ridge]').count(),animate?5:0);
    assert.equal(await guard.locator('[data-sluice-cuticle]').count(),animate?13:0);
    if(artOnly&&cuticleOut){
      // Use the browser decoded resource; a correctly named SVG reference
      // alone cannot catch an accidentally missing or corrupt cuticle file.
      const ready=async q=>page.evaluate(async q=>{
        const href=document.querySelector("#sluice-cuticle-carapace image").getAttribute("href");
        if(!href.endsWith(`-${q}.webp`))return false;
        const image=new Image();image.src=href;await image.decode();return image.naturalWidth>80;
      },q);
      assert.equal(await ready("high"),true);
      await page.mouse.move(1241,58);
      const at=Date.now()-born;
      await page.screenshot({path:join(cuticleOut,"scorpion-high.png")});
      await page.waitForTimeout(4200);
      console.log("CUTICLE CLIP",JSON.stringify({at,file:await page.video().path()}));
      await page.evaluate(()=>{Settings.set("quality","medium");Rooms.render();});
      assert.equal(await ready("medium"),true);await page.screenshot({path:join(cuticleOut,"scorpion-medium.png")});
      await page.evaluate(()=>{Settings.set("quality","low");Rooms.render();});
      assert.equal(await page.locator('#sluice-cuticle-carapace').count(),0);
      await page.screenshot({path:join(cuticleOut,"scorpion-low.png")});
      assert.deepEqual(errors,[]);console.log("PASS Sluice applied cuticle High/Medium and raster-free Low");return;
    }
    const bead=await guard.locator('[data-sluice-drip-run]').evaluateAll(nodes=>nodes.map(g=>{
      const drip=g.querySelector("[data-drop-distance]");
      const patch=g.querySelector(".sluice-bead-impact");
      const motion=drip.getAnimations()[0];
      if(!motion)return {disabled:true};
      motion.pause();motion.currentTime=2584;
      const begin=new DOMPoint(0,0).matrixTransform(drip.getCTM());
      motion.currentTime=2888;
      const end=new DOMPoint(0,0).matrixTransform(drip.getCTM());
      const landing=new DOMPoint(0,-2).matrixTransform(patch.getCTM());
      motion.play();
      return {falls:end.y>begin.y,vertical:Math.abs(begin.x-end.x)<.08,
        joins:Math.hypot(end.x-landing.x,end.y-landing.y)<.12};
    }));
    if(animate)assert.deepEqual(bead,[{falls:true,vertical:true,joins:true}]);
    else assert.deepEqual(bead,[]);

    assert.equal(await guard.locator(".sluice-tail-beat").evaluate(e=>getComputedStyle(e).animationName),animate?"sluice-tail-beat":"none");
    const stance=await guard.evaluate(root=>{
      const legs=[...root.querySelectorAll("[data-sluice-leg]")];
      return legs.map(leg=>{
        const contact=root.querySelector(`[data-sluice-foot-shadow="${leg.dataset.sluiceLeg}"]`);
        return {pair:leg.dataset.sluiceLeg,matched:!!contact&&
          leg.dataset.footX===contact.getAttribute("cx")&&leg.dataset.footY===contact.getAttribute("cy"),
          static:getComputedStyle(leg).animationName==="none"};
      });
    });
    assert.equal(new Set(stance.map(p=>p.pair)).size,8);
    assert.ok(stance.every(p=>p.matched&&p.static),"all eight toes stay on their own contact patches");
    const claws=await guard.locator("[data-sluice-claw-shell]").evaluateAll(parts=>parts.map(p=>p.getAttribute("d")));
    assert.equal(new Set(claws).size,2,"the crusher and cutter are different silhouettes");
    assert.equal(await guard.locator('[data-sluice-jaw="fixed"]').count(),2);
    const jawMotion=await guard.locator('[data-sluice-jaw="moving"]').evaluateAll((nodes,animate)=>nodes.map(node=>{
      const [animation]=node.getAnimations(),joint=node.nextElementSibling;
      if(!animate)return {disabled:!animation};
      const [wrist]=node.parentElement.getAnimations();
      animation.pause();wrist.pause();wrist.currentTime=0;
      const x=Number(joint.getAttribute("cx")),y=Number(joint.getAttribute("cy"));
      const at=(t,dx,dy)=>{
        animation.currentTime=t;
        return new DOMPoint(x+dx,y+dy).matrixTransform(node.getScreenCTM());
      };
      const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      const samePin=dist(at(0,0,0),at(2450,0,0)),movesTooth=dist(at(0,25,2),at(2450,25,2));
      const correctSite=dist(at(2450,0,0),new DOMPoint(x,y).matrixTransform(joint.getScreenCTM()));
      animation.play();wrist.play();
      return {samePin,movesTooth,correctSite};
    }),animate);
    if(animate)assert.ok(jawMotion.every(p=>p.samePin<.15&&p.correctSite<.15&&p.movesTooth>1.5),JSON.stringify(jawMotion));
    else assert.ok(jawMotion.every(p=>p.disabled),"low/reduced fixtures do not animate pincers");
    assert.equal(await guard.locator(".sluice-mouthparts").evaluate(e=>getComputedStyle(e).animationName),animate?"sluice-mouthparts":"none");
    assert.equal(await guard.locator("[data-sluice-lesion]").count(),animate?2:0);
    assert.equal(await guard.locator("[data-sluice-ridge]").count(),animate?1:0);
    assert.ok(await guard.locator("[data-sluice-pedipalp]").evaluateAll(limbs=>limbs.length===2&&limbs.every(el=>getComputedStyle(el).animationName==="none")),
      "animate the jaws around the wrist, not the shoulder");
    const fits=await page.locator("#scene-holder svg[data-sluice-view=bend] [data-wall-frame]").evaluateAll(nodes=>nodes.map(e=>e.dataset.wallFrame.split(",").map(Number)));
    assert.equal(fits.length,2);
    for(const [x,y,width,height] of fits)assert.deepEqual(verify({x,y,width,height},{left:30,top:135,right:1250,floor:520}),[]);
    if(animate&&process.env.HOUSE17_SLUICE_ART){
      await mkdir(process.env.HOUSE17_SLUICE_ART,{recursive:true});
      await page.mouse.move(1273,793);
      await page.screenshot({path:join(process.env.HOUSE17_SLUICE_ART,"Sluice - keeper on the bridge.png"),animations:"disabled"});
    }
    const lantern=page.locator("[data-sluice-lantern]");
    assert.equal(await lantern.getAttribute("data-sluice-lantern"),"fallen");
    const prior=await page.evaluate(()=>[State.flag("sluice-assembled"),State.flag("sluice-lured"),State.flag("sluice-stage")]);
    await hit(page,"sluice-lantern");
    assert.equal(await lantern.getAttribute("data-sluice-lantern"),"upright");
    assert.ok(await lantern.evaluate(el=>{
      const a=el.getBoundingClientRect(), b=el.ownerSVGElement.querySelector('[data-hs="sluice-lantern"]').getBoundingClientRect();
      const exit=el.ownerSVGElement.querySelector('#v_sluice-cross').getBoundingClientRect();
      return a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom&&a.left>exit.right;
    }));
    await page.waitForFunction(()=>document.querySelector("#dialogue-text").textContent.includes("crushed inwards"));
    if(animate&&process.env.HOUSE17_SLUICE_ART){
      await page.mouse.move(1268,793);await page.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
      await page.screenshot({path:join(process.env.HOUSE17_SLUICE_ART,"Sluice - lantern and wet stone.png"),animations:"disabled"});
    }
    assert.deepEqual(await page.evaluate(()=>[State.flag("sluice-assembled"),State.flag("sluice-lured"),State.flag("sluice-stage")]),prior);
    await reload("sluice","bend");
    assert.equal(await lantern.getAttribute("data-sluice-lantern"),"upright");
    await hit(page,"sluice-lantern");
    assert.equal(await lantern.getAttribute("data-sluice-lantern"),"fallen");
    await hit(page,"sluice-smear");
    await page.waitForFunction(()=>document.querySelector("#dialogue-text").textContent.includes("damp has a skin"));
    assert.equal(await page.locator('[data-sluice-fauna="rat"]').count(),0);
    const mouths=page.locator("[data-sluice-mouth]");
    assert.equal(await mouths.count(),3);
    const physical=await page.locator("[data-sluice-trace]").evaluate(el=>Number(el.closest("[data-sluice-mouth]").dataset.sluiceMouth));
    assert.equal(physical,(1000+variant)%4%3);
    const runner=page.locator("[data-sluice-runner]");
    assert.equal(await runner.count(),1);
    assert.equal(await runner.evaluate(el=>el.parentNode.nextElementSibling.matches("[data-sluice-culvert-bars]")),true,"foreground bars cover limbs");
    assert.equal(await runner.evaluate(el=>getComputedStyle(el).animationName),animate?"sluice-spill":"none");
    if(animate){
      await runner.evaluate(el=>{
        const wave=el.getAnimations()[0];
        wave.pause();
        wave.currentTime=835;
      });
      assert.ok(await runner.evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).f < 0));
      await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
      if(process.env.HOUSE17_SLUICE_BARS)await page.screenshot({path:process.env.HOUSE17_SLUICE_BARS});
      await runner.evaluate(el=>el.getAnimations()[0].finish());
    }
    assert.ok(await runner.evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).f > 35));
    if (process.env.HOUSE17_SLUICE_SHOT && variant === 0) {
      await page.evaluate(()=>{ Dialogue.clear(); document.activeElement.blur(); });
      await page.screenshot({path:process.env.HOUSE17_SLUICE_SHOT});
    }
    await to("sluice-cross","caught");
    await reload("sluice","caught");
    await to("sluice-recover","bend");
    assert.equal(await page.locator("[data-sluice-trace]").evaluate(el=>Number(el.closest("[data-sluice-mouth]").dataset.sluiceMouth)),physical);
    if(variant % 2){
      await hit(page,"sluice-plan"); await page.getByRole("dialog",{name:"THE SCORED GUTTER PLAN"}).waitFor(); await close();
    }
    const open = async () => {
      await hit(page,"sluice-line");
      await act(deck.locator("summary"));
      assert.match(await deck.locator("details p").first().textContent(),/wet tracks cross the broken iron lip/i);
      const good = (await lead()).map((x,i)=>x.includes("opens into the street gutter")?i:null).filter(x=>x!==null);
      assert.deepEqual(good,[(1000+variant)%4%3]);
      assert.ok(await deck.evaluate(el=>el.scrollWidth<=el.clientWidth));
      assert.ok(await deck.locator("button.sluice-physical").evaluateAll(list=>list.every(el=>el.getBoundingClientRect().height>=44)));
      if(process.env.HOUSE17_SLUICE_UI&&variant===2){
        await act(deck.locator("summary"));
        await page.screenshot({path:process.env.HOUSE17_SLUICE_UI});
      }
      return good[0];
    };
    const good = await open();
    await pull((good+1)%3); await room("sluice","caught");
    await to("sluice-recover","bend");
    // No open diagram or description: solve using the mark in the room.
    await hit(page,"sluice-line"); await pull(physical);
    assert.equal(await page.locator('[data-sluice-pose="away"]').count(),1);
    assert.equal(await stain.getAttribute("data-sluice-residue"),"fresh");
    assert.equal(await deckFeet(page.locator('[data-sluice-pose="away"]')),true,"rear pose stays grounded");
    assert.ok(await page.locator('[data-sluice-pose="away"] [data-sluice-contact]').evaluate(n=>{
      const svg=n.ownerSVGElement,m=svg.getCTM().inverse().multiply(n.getCTM());
      return new DOMPoint(+n.getAttribute("cx"),+n.getAttribute("cy")).matrixTransform(m).y>=520;
    }),"the retreat sprite stands on the floor, not the wall");
    assert.equal(await stain.locator("[data-sluice-drag-path]").count(),1);
    assert.equal(await page.locator('[data-sluice-pose="away"] .sluice-mouthparts').count(),0,"the retreat exposes the rear, not another face");
    assert.equal(await page.locator('[data-sluice-fauna="rat"]').count(),2);
    const liveRat=page.locator('[data-rat-echo="false"]');
    const copiedRat=page.locator('[data-rat-echo="true"]');
    assert.equal(await liveRat.locator('.sluice-rat-tail').evaluate(el=>getComputedStyle(el).animationName),animate?"sluice-rat-flick":"none");
    assert.equal(await copiedRat.locator('.sluice-rat-tail').evaluate(el=>getComputedStyle(el).animationName),"none","only the living rat moves");
    if(animate&&process.env.HOUSE17_RAT_CAPTURE){
      await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
      await page.evaluate(()=>{Dialogue.clear();RoomFeedback.clear();document.activeElement?.blur();});
      await page.mouse.move(1278,797);
      await page.screenshot({path:process.env.HOUSE17_RAT_CAPTURE});
    }
    await hit(page,"sluice-smear");
    await page.waitForFunction(()=>document.querySelector("#dialogue-text").textContent.includes("fresh smear goes downhill"));
    await to("sluice-cross","grille");
    const pincer=page.locator('[data-sluice-pose="strike"]');
    assert.equal(await pincer.count(),1);
    assert.equal(await pincer.evaluate(el=>!!(el.compareDocumentPosition(el.parentNode.querySelector("[data-sluice-grate]"))&Node.DOCUMENT_POSITION_FOLLOWING)),true);
    await to("sluice-ladder","caught");
    await to("sluice-recover","bend");
    await pull(await open()); await to("sluice-cross","grille");
    await hit(page,"sluice-latch");
    await reload("sluice","grille");
    assert.equal(await hotspot("sluice-latch").count(),0,"latched state persisted");
    await move("sluice-ladder","porch");
    assert.ok(await page.evaluate(()=>SluiceEscape.done() && State.get().chapterMs["The Street Below"]>0));
    // Verify the new reciprocal edge and both old entry routes stay usable.
    await to("sluice-porch","grille");
    await move("sluice-shortcut","basement");
    await to("sluice-inlet","intake");
    await to("sluice-bend","grille");
    await move("sluice-ladder","porch");
    await move("door","hallway");
    await move("udoor","basement");
    await hit(page,"receiver");
    await page.getByRole("dialog",{name:"THE WIRE GOES UP"}).waitFor();
    assert.equal(await page.evaluate(()=>SluiceEscape.done()&&DocketRoom.pending()),true);
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try {
    if(artOnly){await attempt(browser,"fresh",0);return;}
    for(let i=0;i<4;i++) await attempt(browser,"fresh",i);
    for(const mode of ["standard","legacy","guide"]) await attempt(browser,mode);
    console.log("Street Below: four tool/route editions, clues with and without inspection, motion and two reduced-motion settings, three recoverable failures, save/reload, muted 320/360px touch, reciprocal escape, and the real Hanging Docket receiver handoff.");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
