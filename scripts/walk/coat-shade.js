"use strict";
const a=require("node:assert/strict");
const selector=id=>`#hotspots [data-hs="coat-${id}"]`;
const el=n=>n.split(",").map(Number);
function covers(pts,x,y){
 let crossing=0;
 for(let i=0;i<pts.length;i++){
  const [a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];
  if((b>y)===(d>y))continue;
  if(a+(y-b)*(c-a)/(d-b)>x)crossing++;
 }
 return crossing%2!==0;
}
function clinical(layout,forms){
 const [slits,catchAt]=layout;
 const alternatives=[];
 for(const [label,d] of forms)for(const [hook,u] of [[0,-2],[1,0],[2,2]])for(const flip of [false,true]){
  const mask=d.map(([x,y])=>[u+(flip?-x:x),y]),holeFit=([x,y])=>
   [[x,y],[x+.135,y],[x-.135,y],[x,y+.135],[x,y-.135]].filter(([a,b])=>covers(mask,a,b)).length;
  alternatives.push({label,hook,flip,clear:holeFit(catchAt)===0,blocked:slits.every(p=>holeFit(p)===5)});
 }
 const answer=alternatives.filter(x=>x.clear&&x.blocked);
 a.equal(answer.length,1,"there is one fitting from the visible silhouettes and slits");
 return {best:answer[0],wrong:alternatives.find(x=>x.clear&&!x.blocked)};
}
async function visitCoatShade(p,hit,shot=async()=>{},options={}){
 const wait=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const tap=id=>hit(p,"coat-"+id),go=async room=>{await tap("to-"+room);await wait(room);};
 const mounted=p.locator("#scene-holder [data-coat-current]");
 const wards=p.locator("#scene-holder [data-coat-instrument=rail]");
 await tap("entry");await wait("coatrack");
 const forms=await p.locator("[data-coat-profile]").evaluateAll(nodes=>nodes.filter(n=>n.ownerSVGElement===document.querySelector("#scene-holder>svg"))
   .map(n=>[Number(n.dataset.coatProfile),n.dataset.coatCut.split(" ").map(k=>k.split(",").map(Number))]));
 a.equal(forms.length,3);
 await shot(p,"walk-coat-rack");
 await go("coatglass");
 const slits=(await p.locator("[data-coat-instrument=glass] [data-coat-beam]").evaluateAll(a=>a.map(n=>n.dataset.coatBeam))).map(el);
 const cable=el(await p.locator("[data-coat-instrument=glass] [data-coat-catch]").getAttribute("data-coat-catch"));
 const {best,wrong}=clinical([slits,cable],forms);
 await shot(p,"walk-coat-sight");
 await go("coatrack");
 let state={label:-1,hook:-1,flip:false};
 async function mount(next){
   if(state.label!==next.label){
     if(await p.evaluate(()=>State.get().room)==="coatrail")await go("coatrack");
     await tap("take-"+next.label);await go("coatrail");state={label:next.label,hook:-1,flip:false};
   }
   if(state.hook!==next.hook){await tap("hang-"+next.hook);state.hook=next.hook;}
   if(state.flip!==next.flip){await tap("flip");state.flip=next.flip;}
   a.equal(await mounted.getAttribute("data-coat-current"),[state.label,state.hook,Number(state.flip)].join(","));
 }
 if(options.recover){
   await mount(wrong);await tap("release");
   a.equal(await p.locator("#scene-holder [data-coat-retreat]").count(),1,"the watcher approaches on an exposed release");
   a.equal(await p.locator(selector("collect")).count(),0);
   await go("coatrack");await go("coatrail");
   if(options.reload){
     await p.reload();await options.apply(p.locator("#btn-continue"));await wait("coatrail");
     a.equal(await mounted.getAttribute("data-coat-current"),[state.label,state.hook,Number(state.flip)].join(","));
   }
 }
 await mount(best);
 a.equal(await wards.locator("[data-coat-beam][data-shaded=\"1\"]").count(),3);
 await shot(p,"walk-coat-screen");
 await tap("release");await shot(p,"walk-coat-affidavit");await tap("collect");
 a.ok(await p.evaluate(()=>CoatShadeRoom.receipt()));
 a.ok(await p.evaluate(()=>State.get().chapterMs["The Room That Kept Its Coat"]>0));
 await go("coatrack");await go("pinwall");
 return best;
}
module.exports={visitCoatShade,clinical};
