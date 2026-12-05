"use strict";
const assert=require("node:assert/strict");

// This end-to-end visit never teleports, changes a flag, or reads the
// position from a puzzle model. Its choices come from the game's visible
// clues and their equivalent accessible readings.
async function visitReliefClerk(page,hit,shot){
  const press=id=>hit(page,id);
  const go=async(id,room)=>{
    await press(id);
    await page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  };
  const popup=page.locator(".popup-overlay:not(.closing)");
  const close=async()=>{
    await popup.getByRole("button",{name:"Close",exact:true}).click();
    await popup.waitFor({state:"hidden"});
  };
  const aria=(name)=>popup.getByRole("img",{name}).getAttribute("aria-label");
  const control=(family,key)=>popup.locator("[data-"+family+'="'+key+'"]').click();

  await go("gogallery","gallery");await go("lov-enter","loventry");
  await go("lov-go-rack","lovrack");await press("lov-casing");await go("lov-go-entry","loventry");
  await go("lov-go-catwalk","lovcatwalk");await press("lov-shutter");await go("lov-go-entry","loventry");
  await go("lov-go-witness","lovwitness");await press("lov-witness");
  const [first,second,dark]=(await aria(/Ring at -?[0-9]+: first pull/)).match(/-?\d+/g).map(Number);
  await close();await go("lov-go-bench","lovbench");
  await press("lov-bench");await control("louver","join");
  const solutions=[];
  for(let face=0;face<2;face++){
    if(face)await control("louver","flip");
    for(let rack=0;rack<3;rack++){
      await control("louver","rack-"+rack);
      const spots=[];
      for(let s=0;s<3;s++){
        await control("louver","socket-"+s);
        spots.push((await aria(/Light from the stand/)).match(/-?\d+/g).map(Number));
      }
      for(let a=0;a<3;a++)for(let b=0;b<3;b++){
        if(a!==b&&spots[a].includes(first)&&spots[b].includes(second)&&!spots[a].includes(dark)&&!spots[b].includes(dark))
          solutions.push({face,rack,a,b});
      }
    }
  }
  assert.equal(solutions.length,1);
  const exact=solutions[0];
  if(!exact.face)await control("louver","flip");
  await control("louver","rack-"+exact.rack);
  for(const selected of [exact.a,exact.b]){
    await control("louver","socket-"+selected);
    await control("louver","stamp");
  }
  await control("louver","commit");await popup.waitFor({state:"hidden"});
  await go("lov-go-proof","lovproof");await press("lov-proof");await shot(page,"walk-relief-semaphore");
  await go("lov-go-bench","lovbench");await go("lov-go-recess","lovrecess");
  await go("rep-enter","repairbench");await go("rep-go-repairrack","repairrack");
  for(const id of ["left","right","jaw"])await press("rep-"+id);
  await go("rep-go-repairbench","repairbench");await go("rep-go-repairwall","repairwall");
  await press("rep-imprint");
  const outside=(await aria(/Outside trace:/)).match(/\d+/g).map(Number);
  await close();await press("rep-lip");
  const upper=(await aria(/Upper stops:/)).match(/\d+/g).map(Number);
  await close();await go("rep-go-repairbench","repairbench");await press("rep-bench");
  await control("repair","fit");await control("repair","pad");
  for(const [action,readout,expected] of [["a",0,[outside[0],upper[0]]],["b",2,[upper[1],outside[1]]]]){
    let found=false;
    for(let n=0;n<4;n++){
      const pos=(await aria(/Left panel outside cut/)).match(/\d+/g).map(Number);
      if(pos[readout]===expected[0]&&pos[readout+1]===expected[1]){found=true;break;}
      await control("repair",action);
    }
    assert.ok(found,"selected panel fits both observed surfaces");
  }
  await control("repair","press");await popup.waitFor({state:"hidden"});
  await go("rep-go-repairletter","repairletter");await press("rep-file");
  await shot(page,"walk-relief-repair-letter");
  await go("rep-go-lovrecess","lovrecess");await go("lov-go-entry","loventry");await go("lov-go-home","gallery");

  await go("linenentry","linenroom");
  await go("rel-enter","reliefentry");await press("rel-meet");await press("rel-letter");
  await go("rel-go-reliefstock","reliefstock");await press("rel-clips");await press("rel-cloth");
  await go("rel-go-reliefentry","reliefentry");await go("rel-go-reliefrub","reliefrub");await press("rel-rub");
  const trace=await aria(/First bay: (Left|Middle|Right) rail/);
  const labels=["Left","Middle","Right"],rails=[...trace.matchAll(/(Left|Middle|Right) rail/g)].map(v=>2-labels.indexOf(v[1]));
  assert.equal(rails.length,2);
  await close();await go("rel-go-reliefentry","reliefentry");await go("rel-go-reliefwalk","reliefwalk");await press("rel-assemble");
  for(const [i,rail] of rails.entries()){
    await press("rel-mount-"+rail);
    const watch=()=>page.locator('#hotspots [data-hs="rel-observe"]').getAttribute("aria-label");
    const exposed=labels[rail===2?1:rail+1]+" rail";
    let ready=false;
    for(let n=0;n<4;n++){
      if(!(await watch()).includes(exposed)){ready=true;break;}
      await press("rel-observe");
    }
    assert.ok(ready,"watched sweep exposes the actual footstep rail");
    await press("rel-signal");
    await shot(page,"walk-relief-bay-"+(i+1));
  }
  await go("rel-go-reliefexit","reliefexit");await press("rel-file");
  assert.equal(await page.evaluate(()=>State.flag("relief-clerk-v1")?.rescued&&State.flag("relief-clerk-v1")?.letter),true);
  await shot(page,"walk-relief-night-pass");
  await go("rel-go-linenroom","linenroom");await go("backlanding","gallery");await go("gback","landing");
}
module.exports={visitReliefClerk};
