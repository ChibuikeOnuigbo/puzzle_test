"use strict";
const a=require("node:assert/strict");
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function returnControls(p,inFrame,mobile=false,{driveTimeout=9500}={}){
 const canvas=inFrame.locator("#scene");
 const read=()=>inFrame.evaluate(()=>getDeletedWingState());
 const foot=key=>inFrame.locator(`[data-key="${key}"]`);
 const cdp=mobile?await p.context().newCDPSession(p):null;
 async function turn(target){
   const dx=Math.round(wrap(target-(await read()).yaw)/.007);
   if(Math.abs(dx)<=1)return;
   const b=await canvas.boundingBox(), y=b.y+b.height*.46;
   const span=Math.min(b.width*.78,Math.abs(dx)), direction=Math.sign(dx);
   let remaining=dx;
   while(Math.abs(remaining)>1){
     const leg=direction*Math.min(Math.abs(remaining),span),x=b.x+(b.width-leg)/2;
     if(mobile){
       await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:17}]});
       for(let i=1;i<=8;i++)await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+leg*i/8,y,id:17}]});
       await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
     }else{
       await p.mouse.move(x,y);await p.mouse.down({button:"right"});
       await p.mouse.move(x+leg,y,{steps:11});await p.mouse.up({button:"right"});
     }
     remaining-=leg;
   }
   const now=await read();
   a.ok(Math.abs(wrap(now.yaw-target))<.08,`Real pointer turn got ${now.yaw.toFixed(3)} not ${target.toFixed(3)}; caught ${now.caught}, x ${now.x.toFixed(2)} z ${now.z.toFixed(2)}`);
 }
 async function drive(key,axis,target,run=false){
   const from=(await read())[axis], greater=target>from;
   if(Math.abs(target-from)<.05)return;
   const stop=({axis,target,greater})=>{
     const state=getDeletedWingState();
     return axis==="x"&&target<2.62&&state.won || (greater?state[axis]>=target:state[axis]<=target);
   };
   if(mobile){
     const shape=await foot(key).boundingBox(),points=[{x:shape.x+shape.width/2,y:shape.y+shape.height/2,id:1}];
     if(run){const r=await foot("Shift").boundingBox();points.push({x:r.x+r.width/2,y:r.y+r.height/2,id:2});}
     await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
     try{await inFrame.waitForFunction(stop,{axis,target,greater},{polling:20,timeout:driveTimeout});}
     finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
   }else{
     await canvas.focus();
     if(run)await p.keyboard.down("Shift");
     await p.keyboard.down(key);
     try{await inFrame.waitForFunction(stop,{axis,target,greater},{polling:20,timeout:driveTimeout});}
     finally{await p.keyboard.up(key);if(run)await p.keyboard.up("Shift");}
   }
 }
 async function nudge(key){
   if(!mobile){await canvas.focus();await p.keyboard.down(key);try{await p.waitForTimeout(64);}finally{await p.keyboard.up(key);}return;}
   const b=await foot(key).boundingBox();
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:51}]});
   try{await p.waitForTimeout(62);}
   finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 }
 return {turn,drive,nudge,canvas,read,dispose:()=>cdp?.detach()};
}
async function runReturnToStudy(p,hit,shot){
 await hit(p,"wing-sightbreak");
 const frame=p.locator(".campaign-wing-panel iframe");
 await frame.waitFor();
 const inner=await (await frame.elementHandle()).contentFrame();
 const {turn,drive,canvas,read}=await returnControls(p,inner);
 await inner.waitForFunction(()=>getDeletedWingState()?.frozen&&getDeletedWingState().frame>4);
 await drive("s","x",5.52);
 a.equal((await read()).frozen,true);
 await turn(0);await drive("w","z",1.59,true);
 await turn(-Math.PI/2);await drive("w","x",4.20,true);
 a.equal((await read()).side,1);
 await turn(0);await canvas.press("e");
 a.equal((await read()).returnSeal,true);
 await shot(p,"walk-ash-return-seal");
 await turn(-Math.PI/2);await drive("w","x",3.62,true);
 await turn(Math.PI);await drive("w","z",.15,true);
 await turn(-Math.PI/2);await canvas.focus();await p.keyboard.down("w");
 try{await p.waitForFunction(()=>CampaignWing.returnSeal()&&!CampaignWing.isOpen());}
 finally{await p.keyboard.up("w");}
 a.equal(await p.evaluate(()=>State.get().room),"study");
}
module.exports={returnControls,runReturnToStudy};
