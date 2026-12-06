"use strict";
const assert=require("node:assert/strict"),W=7;
function rollTo(chart,pos,d){
 const [x,y]=[[0,-1],[1,0],[0,1],[-1,0]][d];let u=pos%W,v=Math.floor(pos/W);
 for(;;){
   const n=u+x,m=v+y;if(n<0||n>=W||m<0||m>=6||chart[n+m*W].block)return u+v*W;
   u=n;v=m;
 }
}
const unpack=nodes=>nodes.map(n=>({block:n.dataset.levelBlock==="true",mark:+n.dataset.levelMark,mouth:+n.dataset.levelMouth}));
function solve(chart,initial,stamp,ink,mouth){
 const q=[{p:initial,s:stamp,route:[]}],seen=new Set();
 while(q.length){
  const a=q.shift(),key=a.p+":"+a.s;if(seen.has(key))continue;seen.add(key);
  for(let d=0;d<4;d++){
   const pos=rollTo(chart,a.p,d),next=chart[pos];if(pos===a.p)continue;
   const mark=next.mark<0?a.s:next.mark,route=[...a.route,d];
   if(next.mouth>=0){if(mark===ink&&next.mouth===mouth)return route;continue;}
   q.push({p:pos,s:mark,route});
  }
 }
 throw Error("No observed route");
}
async function visitLevelTable(p,hit,shot=async()=>{},cfg={}){
 const view=(sel)=>p.locator("#scene-holder > svg "+sel);
 const tap=(id)=>hit(p,"lt-"+id);
 const wait=where=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),where);
 const go=async r=>{await tap("to-"+r);await wait(r);};
 const shotAt=async n=>shot(p,"walk-level-table-"+n);
 await tap("entry");await wait("levelvest");
 const mouth=Number(await view("[data-level-receiving]").getAttribute("data-level-receiving"));
 await shotAt("catch-tray");await go("levelmarks");
 const ink=Number(await view("[data-level-impression]").getAttribute("data-level-impression"));
 await shotAt("wax");await go("levelvest");await go("levelbench");
 const chart=unpack(await view("[data-level-cell]").evaluateAll(ns=>ns.map(n=>({dataset:{...n.dataset}}))));
 assert.equal(chart.length,42);
 const ball=view("[data-level-ball]");
 const start=Number(await ball.getAttribute("data-level-at"));
 await shotAt("rolling-table");
 const gesture=async d=>{
   const r=await view("[data-level-gesture]").boundingBox(),x=r.x+r.width*.5,y=r.y+r.height*.5;
   const [u,v]=[[0,-1],[1,0],[0,1],[-1,0]][d],cdp=await p.context().newCDPSession(p);
   const send=(type,coords)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:coords});
   try{
     await send("touchStart",[{x,y}]);
     await send("touchMove",[{x:x+u*12,y:y+v*12}]);
     await send("touchMove",[{x:x+u*33,y:y+v*33}]);await send("touchEnd",[]);
   } finally {await cdp.detach();}
 };
 const press=async d=>cfg.gesture?gesture(d):cfg.arrow
   ?view('[data-hs="lt-dir-0"]').press(["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"][d])
   :tap("dir-"+d);
 if(cfg.recovery){
   const misroute=solve(chart,start,-1,ink,1-mouth);
   for(const d of misroute)await press(d);
   assert.equal(Number(await ball.getAttribute("data-level-at")),start);
   assert.equal(await ball.getAttribute("data-level-stamp"),"-1");
 }
 const route=solve(chart,start,-1,ink,mouth);assert.ok(route.length>=5&&route.length<=12);
 const skip=cfg.resave?Math.min(3,route.length-2):0;
 for(let i=0;i<route.length;i++){
   const before=Number(await ball.getAttribute("data-level-at"));
   const target=rollTo(chart,before,route[i]);await press(route[i]);
   if(cfg.gesture&&i<route.length-1){
     const after=await ball.getAttribute("data-level-at");
     assert.equal(Number(after),target,"touch roll "+i+" from "+before+" direction "+route[i]);
   }
   if(skip&&i===skip){
       const pos=await ball.getAttribute("data-level-at"),s=await ball.getAttribute("data-level-stamp");await p.reload();
       await (cfg.apply??(x=>x.click()))(p.locator("#btn-continue"));await wait("levelbench");
       assert.equal(await ball.getAttribute("data-level-at"),pos);assert.equal(await ball.getAttribute("data-level-stamp"),s);
   }
 }
 await shotAt("locked-stamp");await tap("keep");
 await p.locator("#room-feedback").filter({hasText:"Mara’s mark"}).waitFor();
 assert.ok(await p.evaluate(()=>LevelTableRoom.receipt()));
 if(cfg.pocket)await require("./pin-pocket").visitPinPocket(p,hit,shot,cfg.pocket);
 await go("levelvest");await go("shadowbench");
}
module.exports={visitLevelTable,solve,rollTo,unpack};
