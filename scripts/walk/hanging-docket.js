"use strict";
const a=require("node:assert/strict");
async function visitDocket(tab,hit,shot=async()=>{},enforceThreat=false,extend=false){
 const act=id=>hit(tab,id);
 const move=async(id,room)=>{
  await act(id);
  await tab.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room,{polling:70});
 };
 const drawer=tab.locator(".popup-overlay:not(.closing)");
 const close=async()=>{
  await drawer.last().getByRole("button",{name:"Close",exact:true}).click();
  await drawer.last().waitFor({state:"hidden"});
 };
 const words=async id=>{
  await act(id);const details=drawer.last().locator("details");await details.locator("summary").click();
  const text=await details.innerText();await close();return text;
 };
 await move("hd-enter","hdentry");await move("hd-go-under","hdunder");
 const dents=await words("hd-under");
 const ordered=dents.includes("run-up scratches"),tags=ordered?["Circle","Twin groove","Notch","Split diamond","Crossbar"]:["Circle","Twin groove","Notch"];
 const treadles=ordered?["outer left","inner left","centre","inner right","outer right"]:["left","middle","right"];
 const held=ordered?[dents.match(/scratches reach (.*?) first/)?.[1],dents.match(/unscored stop is (.*?)\./)?.[1]]:tags.filter(k=>dents.includes(k));
 a.equal(held.length,2);a.ok(held.every(k=>tags.includes(k)));
 await move("hd-go-entry","hdentry");await move("hd-go-landing","hdlanding");
 const rope=await words("hd-landing");
 const picked=held.map(k=>treadles.indexOf(rope.match(new RegExp(k+" feeds the ("+treadles.join("|")+") treadle"))?.[1]));
 a.equal(new Set(picked).size,2);a.ok(picked.every(x=>x>=0));
 await move("hd-go-press","hdpress");await act("hd-work");
 const bench=tab.locator("[data-hd-bench]");await bench.locator("[data-hd-join]").click();
 if(enforceThreat){
  const wrong=ordered?[...picked].reverse():[[0,1],[0,2],[1,2]].find(set=>!set.every(x=>picked.includes(x)));
  for(const i of wrong)await bench.locator('[data-hd-load="'+i+'"]').click();
  await bench.locator("[data-hd-pull]").click();await bench.waitFor({state:"hidden"});
  await act("hd-light");
  if(await tab.locator("[data-fixture=docket-controlled-lamp]").count()){
    a.equal(await tab.locator("[data-fixture=docket-controlled-lamp]").getAttribute("data-fixture-on"),"true");
    await tab.locator("[data-fixture-beam=docket-controlled-lamp]").waitFor({state:"attached"});
  }
  await tab.waitForFunction(()=>State.flag("hanging-docket")?.actor?.frozen===true,null,{polling:60,timeout:9000});
  if(await tab.locator("[data-docket-frame]").count()){
    const image=await tab.evaluate(async()=>{
      const layers=Array.from(document.querySelectorAll("[data-docket-frame]"));
      const decoded=await Promise.all(layers.map(async el=>{const img=new Image();img.src=el.getAttribute("href");await img.decode();return [img.naturalWidth,img.naturalHeight];}));
      return {visible:layers.filter(el=>getComputedStyle(el).visibility==="visible").length,decoded,
        pose:document.querySelector("[data-hd-actor]").dataset.pose};
    });
    a.deepEqual(image.decoded,[[192,188],[192,188]]);
    a.equal(image.visible,1);a.equal(image.pose,"0","held light must freeze the creature's animation");
  }
  await shot(tab,"walk-hanging-climber");
  await act("hd-light");
  a.equal(await tab.locator("[data-fixture-beam=docket-controlled-lamp]").count(),0);
  await tab.waitForFunction(()=>State.get().room==="hdrecess"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),null,{polling:75});
  a.ok(await tab.evaluate(()=>State.flag("hanging-docket")?.joined&&State.flag("hanging-docket")?.caught===1));
  await act("hd-cover");
  await move("hd-go-press","hdpress");await act("hd-work");
  a.equal(await bench.locator("[data-hd-join]").isVisible(),false);
 }
 for(const i of picked)await bench.locator('[data-hd-load="'+i+'"]').click();
 await bench.locator("[data-hd-pull]").click();await bench.waitFor({state:"hidden"});
 await move("hd-go-proof","hdproof");await act("hd-collect");
 a.equal(await tab.evaluate(()=>DocketRoom.done()),true);
 await shot(tab,"walk-hanging-docket");
 if(extend){
  await move("ls-enter","sightloft");
  const tell=tab.locator('#scene-holder > [data-low-shelf] > #layer-mid > [role="img"]').and(tab.getByRole("img",{name:/clerk is silhouetted/}));
  const shape=(await tell.getAttribute("aria-label")).split(" ")[0];
  a.ok(["Triangle","Square","Diamond"].includes(shape));
  await shot(tab,"walk-low-shelf-watch");
  await move("ls-next","lowshelf");
  const rail=tab.getByRole("button",{name:new RegExp("^"+shape+" rail")});
  await act(await rail.getAttribute("data-hs"));
  await act("ls-crouch");
  await shot(tab,"walk-low-shelf-cover");
  await act("ls-reach");
  await tab.getByRole("dialog",{name:"THE REQUEST UNDER THE WOOL"}).waitFor();
  a.ok(await tab.evaluate(()=>State.flag("low-shelf")?.kept));
  await close();
  await move("ls-back","sightloft");await move("ls-back","hdproof");
 }
 await move("hd-go-press","hdpress");await move("hd-go-recess","hdrecess");
 await move("hd-go-entry","hdentry");await move("hd-go-home","basement");
}
module.exports={visitDocket};
