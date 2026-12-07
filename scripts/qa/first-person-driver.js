"use strict";
const a=require("node:assert/strict"),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
function firstPerson(page,scene,trace,{touch=false,eye=1.57,pitchLimits=[-Math.PI/2,Math.PI/2],touchSteps=7,directTap=false,timeout=12000,variableEye=false}={}){
 const canvas=scene.locator("canvas"),state=()=>page.evaluate(k=>window[k],trace);
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout,polling:25});
 let mobileSession;
 const connect=()=>mobileSession??=page.context().newCDPSession(page);
 const use=async el=>{
   if(!touch)return el.click();
   if(!directTap)return el.tap();
   // Use the same native events as camera input. Visibility is checked
   // before reading the geometry, and the page owns whether it receives
   // or ignores the tap.
   await el.waitFor({state:"visible"});
   const r=await el.boundingBox(),c=await connect();
   await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:11}]});
   await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 async function look(x,z,y=eye){
   for(let r=0;r<10;r++){
     const v=await state(),da=wrap(Math.atan2(x-v.x,z-v.z)-v.yaw);
     const goal=Math.max(pitchLimits[0],Math.min(pitchLimits[1],Math.atan2(y-(variableEye&&Number.isFinite(v.eyeY)?v.eyeY:eye),Math.hypot(x-v.x,z-v.z))));
     const dp=goal-v.pitch;
     if(Math.abs(da)<.031&&Math.abs(dp)<.038)return;
     const rect=await canvas.boundingBox();
     const dx=Math.max(-rect.width*.71,Math.min(rect.width*.71,da/.008)),dy=Math.max(-rect.height*.65,Math.min(rect.height*.65,-dp/.006));
     const x0=rect.x+(rect.width-dx)/2,y0=rect.y+(rect.height-dy)/2;
     if(touch){
       const c=await (directTap?connect():page.context().newCDPSession(page));
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:5}]});
         for(let i=1;i<=touchSteps;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+dx*i/touchSteps,y:y0+dy*i/touchSteps,id:5}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{if(!directTap)await c.detach();}
     }else{
       await page.mouse.move(x0,y0);await page.mouse.down();await page.mouse.move(x0+dx,y0+dy,{steps:7});await page.mouse.up();
     }
   }
   a.fail("Native aim did not reach "+[x,y,z]+": "+JSON.stringify(await state()));
 }
 async function hold(fn,arg,{back=false,sprint=false}={}){
   if(!touch){
     if(sprint)await page.keyboard.down("Shift");
     const key=back?"KeyS":"KeyW";
     await page.keyboard.down(key);
     try{await wait(fn,arg);}finally{await page.keyboard.up(key);if(sprint)await page.keyboard.up("Shift");}
     return;
   }
   const r=await scene.locator('[data-bell-move="'+(back?"down":"up")+'"]').boundingBox(),c=await page.context().newCDPSession(page);
   try{
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:6}]});
     await wait(fn,arg);
   }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
 }
 async function advance(axis,to,walking){
   const v=await state(),dir=Math.sign(to-v[axis]);
   if(Math.abs(to-v[axis])<.054)return;
   await look(axis==="x"?to+dir*2:v.x,axis==="z"?to+dir*2:v.z,variableEye&&Number.isFinite(v.eyeY)?v.eyeY:eye);
   await hold(([key,axis,to,dir])=>{const value=window[key]?.[axis];return Number.isFinite(value)&&(value-to)*dir>=0;},[trace,axis,to,dir],walking);
 }
 async function interact(f){
   await look(f.x,f.z,f.y);
   await wait(s=>document.querySelector("[data-bell-view-cue]")?.textContent.includes(s),f.label);
   if(touch)await scene.getByRole("button",{name:"Examine",exact:true}).tap();
   else await page.keyboard.press("KeyE");
 }
 return {canvas,state,look,hold,advance,interact,use,wait};
}
module.exports={firstPerson};
