/* Presentation only; the existing drain routes own movement and outcomes. */
"use strict";
const SiltRatRig=(()=>{
 const feet=[[-15,0],[-12,1],[11,1],[13,0]],period=17;
 const paw=(root,second,p)=>`M${root} -6Q${root-3} -1 ${(p.x-3).toFixed(2)} ${p.y.toFixed(2)}l${second?5:6} 0`;
 const phase=(distance,i=0)=>((distance/period+i*.5)%1+1)%1;
 function gait(moved=0,drive=false){
   const d=Number.isFinite(moved)?moved:0,m=phase(d),stride=drive?8.5:0;
   return {sway:drive?Math.sin(m*Math.PI*2):0,
     rise:drive?Math.sin(m*Math.PI)**2*.98:0,
     feet:feet.map(([x,alt],i)=>{
      const t=phase(d,alt),walking=drive&&t<.5,u=walking?t*2:(t-.5)*2;
      const dx=walking?(-.5+u)*stride:(.5-u)*stride,lift=walking?Math.sin(Math.PI*u)*2.95:0;
      return {x:x+dx,ground:2.2-(i===0||i===3?.7:0),y:2.2-(i===0||i===3?.7:0)-lift,root:x,
        path:paw(x,i===0||i===3,{x:x+dx,y:2.2-(i===0||i===3?.7:0)-lift})};
     })};
 }
 function paint(node,d,drive){
   if(!node)return;
   const g=gait(d,drive);
   node.querySelector("[data-sn-tail]")?.setAttribute("d",`M-19 -7Q-29 ${-7+g.sway} -37 -2T-53 ${(2+g.sway*2.4).toFixed(2)}`);
   node.querySelector("[data-sn-shoulder]")?.setAttribute("transform",`translate(0 ${-g.rise})`);
   const drip=node.querySelector("[data-sn-drip]");
   if(drip){
     const t=drive?phase(d*.15):0;
     drip.setAttribute("cy",String(-5+t*t*7));
     drip.setAttribute("opacity",String(drive&&t>.22?Math.sin(Math.PI*t):0));
   }
   g.feet.forEach((f,i)=>{
     node.querySelector(`[data-sn-foot="${i}"]`)?.setAttribute("d",f.path);
     const at=node.querySelector(`[data-sn-shadow="${i}"]`);
     if(at){at.setAttribute("cx",f.x.toFixed(2));at.setAttribute("opacity",String(Math.max(0,.78-(f.ground-f.y)*.27)));}
   });
 }
 return {gait,paint,period};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SiltRatRig;
