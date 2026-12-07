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
 const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
 function follow(dx,dy,side=1,slope=0,moving=true){
   if(!moving)return {side,slope:0};
   if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)<.04)return {side,slope};
   const next=dx<0?-1:1;
   const goal=cap(Math.atan2(dy*next,Math.abs(dx))*180/Math.PI,-24,24);
   return {side:next,slope:next===side?slope+(goal-slope)*.40:goal*.46};
 }
 function release(x,y,side,angle){
   const a=angle*Math.PI/180,u=side*26,v=-2;
   return {x:x+u*Math.cos(a)-v*Math.sin(a),y:Math.min(y+3.4,y+u*Math.sin(a)+v*Math.cos(a)),
      dx:side*17,ground:y+4,age:0};
 }
 function bead(drop,seconds){
   const t=cap(drop.age+Math.max(0,Number.isFinite(seconds)?seconds:0),0,.55);
   const fall=drop.y+t*8+t*t*148;
   const land=(-8+Math.sqrt(64+592*Math.max(0,drop.ground-drop.y)))/296;
   return {age:t,x:drop.x+drop.dx*Math.min(land,t),y:Math.min(drop.ground,fall),
     alpha:t>.35?Math.max(0,1-(t-.35)/.20):1,landed:fall>=drop.ground};
 }
 function paint(node,d,drive){
   if(!node)return;
   const g=gait(d,drive);
   const tail=`M-20 -7Q-29 ${-7+g.sway} -38 -2T-55 ${(1+g.sway*2.0).toFixed(2)}`;
   node.querySelector("[data-sn-tail]")?.setAttribute("d",tail);
   node.querySelector("[data-sn-tail-light]")?.setAttribute("d",tail);
   node.querySelector("[data-sn-shoulder]")?.setAttribute("transform",`translate(0 ${-g.rise})`);
   g.feet.forEach((f,i)=>{
     node.querySelector(`[data-sn-foot="${i}"]`)?.setAttribute("d",f.path);
     const at=node.querySelector(`[data-sn-shadow="${i}"]`);
     if(at){at.setAttribute("cx",f.x.toFixed(2));at.setAttribute("opacity",String(Math.max(0,.78-(f.ground-f.y)*.27)));}
   });
 }
 return {gait,paint,period,follow,release,bead};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SiltRatRig;
