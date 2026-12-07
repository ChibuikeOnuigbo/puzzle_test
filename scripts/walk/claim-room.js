"use strict";
const a=require("node:assert/strict");
async function visitClaimRoom(p,hit,shot=async()=>{}){
 const tap=id=>hit(p,"claim-"+id);
 const go=async(id,r)=>{await hit(p,id);await p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);};
 const close=async()=>{await p.keyboard.press("Escape");await p.locator(".popup-overlay").last().waitFor({state:"hidden"});};
 const cue=()=>p.locator('[role="dialog"] .work-illustration svg').getAttribute("aria-label");
 await tap("plate");
 const blank=+(/hook (\d)/.exec(await cue())[1])-1;await close();
 await go("tether-to-upper","tetherupper");await go("tether-to-fitting","tetherfit");
 await tap("glass");
 const rear=/left: (\w+); right: (\w+)/.exec(await cue()).slice(1);await close();
 await tap("mount");await go("tether-to-upper","tetherupper");await go("tether-to-dispatch","tetherdispatch");
 await go("claim-enter","claimroom");await shot(p,"walk-claim-room");
 await tap("direct");
 const front=/left: (\w+); right: (\w+)/.exec(await cue()).slice(1);await close();
 const [first,second]=front,[third,mid]=rear;a.equal(second,mid);a.equal(new Set([first,second,third]).size,3);
 const solution=[first,second,third];solution.splice(blank,0,null);
 await tap("filter");await tap("rack");
 const act=(id,v="")=>p.locator(`[data-claim-action="${id}"][data-claim-value="${v}"]`).click();
 await act("fit","filter");await act("fit","mount");
 for(const [slot,value] of solution.entries())if(value){await act("pick",value);await act("hook",slot);}
 await act("expose");a.equal(await p.evaluate(()=>ClaimRoom.done()),true);
 await shot(p,"walk-claim-original");await close();await go("claim-exit","tetherdispatch");
}
module.exports={visitClaimRoom};
