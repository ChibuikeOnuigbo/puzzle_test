"use strict";
const assert=require("node:assert/strict");
async function visitOffset(page,hit,travel,shot){
 async function aligned(){
   const raw=await page.locator("[data-offset-witness-x]").getAttribute("data-offset-witness-x");
   const wire=Number(raw);
   assert.ok(raw&&Number.isFinite(wire));
   const marks=await page.locator("[data-offset-pin]").evaluateAll(pins=>pins.map(pin=>({
     id:Number(pin.dataset.offsetPin),point:Number(pin.dataset.offsetX)
   })));
   // Solve from rendered scene positions, not the save code or engine answer.
   return marks.filter(mark=>Math.abs(mark.point-wire)<1).map(mark=>mark.id);
 }
 await travel("offset-entry","offsetprint");
 const left=await aligned();assert.equal(left.length,2);
 await hit("offset-right");
 const right=await aligned();assert.equal(right.length,2);
 const common=left.filter(x=>right.includes(x));assert.equal(common.length,1);
 await hit("offset-pin-"+common[0]);
 await hit("offset-print");
 await page.locator('[data-doorway-projection="offsetwindow"]').waitFor();
 await travel("offset-view","offsetwindow");
 await hit("offset-record");
 await shot(page,"walk-offset-stair-witness");
 await travel("offset-back","offsetprint");
 await travel("offset-out","foldstair");
}
module.exports={visitOffset};
